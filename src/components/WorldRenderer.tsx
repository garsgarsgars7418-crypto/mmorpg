import { useEffect, useRef, useCallback, useState } from 'react';
import {
  WORLD_MAP, PLACED_BUILDINGS, DECORATIONS, TILE_PX, MAP_COLS, MAP_ROWS,
  isSolid, getNearbyBuilding, PLAYER_START,
  type PlacedBuilding,
} from '../lib/worldMap';
import {
  drawGrass, drawDirt, drawPath, drawStonePath, drawWater,
  drawTree, drawBush, drawRock, drawFlower, drawMushroom,
  drawWell, drawBarrel, drawChest, drawCampfire, drawSign,
  drawCrop, drawPond, drawPlayer, drawPlayerShadow,
} from '../lib/pixelArt';

interface WorldRendererProps {
  onEnterBuilding: (b: PlacedBuilding) => void;
  characterName: string;
  isDead: boolean;
}

type Dir = 'up' | 'down' | 'left' | 'right';

interface Player {
  col: number; row: number;
  px: number;  py: number; // sub-tile pixel position (lerped)
  dir: Dir;
  frame: number;
  moving: boolean;
}

const MOVE_SPEED = 3; // px per frame at 60fps (each tile = 32px, so ~10 frames per tile)
const SCALE = 2;
const SPX = TILE_PX; // scaled tile size

export function WorldRenderer({ onEnterBuilding, characterName, isDead }: WorldRendererProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playerRef = useRef<Player>({
    col: PLAYER_START.col, row: PLAYER_START.row,
    px: PLAYER_START.col * SPX, py: PLAYER_START.row * SPX,
    dir: 'down', frame: 0, moving: false,
  });
  const keysRef = useRef<Set<string>>(new Set());
  const tRef = useRef(0);
  const frameCountRef = useRef(0);
  const rafRef = useRef<number>(0);
  const nearbyRef = useRef<PlacedBuilding | null>(null);
  const [nearby, setNearby] = useState<PlacedBuilding | null>(null);

  // Precompute sorted decorations by draw-order (row asc for painter's algo)
  const sortedDecs = [...DECORATIONS].sort((a, b) => (a.row * SPX + a.zOffset) - (b.row * SPX + b.zOffset));

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    const W = canvas.width;
    const H = canvas.height;
    const p = playerRef.current;
    const t = tRef.current;

    // Camera: center on player pixel position
    const camX = Math.max(0, Math.min(MAP_COLS * SPX - W, p.px + SPX / 2 - W / 2));
    const camY = Math.max(0, Math.min(MAP_ROWS * SPX - H, p.py + SPX / 2 - H / 2));

    ctx.save();
    ctx.translate(-camX, -camY);

    // ── 1. Base tiles ──
    const c0 = Math.max(0, Math.floor(camX / SPX));
    const r0 = Math.max(0, Math.floor(camY / SPX));
    const c1 = Math.min(MAP_COLS - 1, Math.ceil((camX + W) / SPX));
    const r1 = Math.min(MAP_ROWS - 1, Math.ceil((camY + H) / SPX));

    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const tile = WORLD_MAP[r]?.[c];
        if (!tile) continue;
        const tx = c * SPX;
        const ty = r * SPX;
        if (tile.kind === 'grass') drawGrass(ctx, tx, ty, tile.seed);
        else if (tile.kind === 'dirt') drawDirt(ctx, tx, ty, tile.seed);
        else if (tile.kind === 'path') drawPath(ctx, tx, ty, tile.seed);
        else if (tile.kind === 'stone_path') drawStonePath(ctx, tx, ty);
        else if (tile.kind === 'water') drawWater(ctx, tx, ty, t);
        else drawGrass(ctx, tx, ty, tile.seed); // fallback
      }
    }

    // ── 2. Decorations + buildings (painter's algorithm: top→bottom) ──
    // We interleave buildings and decorations by their "draw row"
    const playerDrawY = p.py + SPX;

    // Collect all drawable objects with their Y position
    type DrawItem =
      | { kind: 'building'; pb: PlacedBuilding; y: number }
      | { kind: 'dec'; d: (typeof DECORATIONS)[0]; y: number }
      | { kind: 'player'; y: number };

    const items: DrawItem[] = [];

    for (const pb of PLACED_BUILDINGS) {
      items.push({ kind: 'building', pb, y: (pb.row + pb.def.rows) * SPX });
    }
    for (const d of sortedDecs) {
      items.push({ kind: 'dec', d, y: d.row * SPX + d.zOffset });
    }
    items.push({ kind: 'player', y: playerDrawY });

    items.sort((a, b) => a.y - b.y);

    for (const item of items) {
      if (item.kind === 'building') {
        const { pb } = item;
        const bx = pb.col * SPX;
        const by = pb.row * SPX;
        const bw = pb.def.cols * SPX;
        const bh = pb.def.rows * SPX;
        // Only draw if in view
        if (bx + bw < camX || bx > camX + W || by + bh < camY || by > camY + H) continue;
        pb.def.draw(ctx, bx, by, bw, bh, t);
        // Label
        const nearPB = nearbyRef.current;
        if (nearPB?.def.id === pb.def.id && pb.def.panel) {
          // Glow border
          ctx.save();
          ctx.strokeStyle = 'rgba(251,191,36,0.85)';
          ctx.lineWidth = 3;
          ctx.shadowColor = 'rgba(251,191,36,0.5)';
          ctx.shadowBlur = 12;
          ctx.strokeRect(bx + 1, by + 1, bw - 2, bh - 2);
          ctx.restore();
          // Prompt
          const label = `[E] ${pb.def.label}`;
          const fw = label.length * 7 + 14;
          const fx = bx + bw / 2 - fw / 2;
          const fy = by - 22;
          ctx.fillStyle = 'rgba(0,0,0,0.88)';
          ctx.fillRect(fx, fy, fw, 20);
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 2;
          ctx.strokeRect(fx, fy, fw, 20);
          ctx.fillStyle = '#fcd34d';
          ctx.font = 'bold 11px monospace';
          ctx.fillText(label, fx + 7, fy + 14);
        }
      } else if (item.kind === 'dec') {
        const { d } = item;
        const dx = d.col * SPX;
        const dy = d.row * SPX;
        if (dx + SPX < camX || dx > camX + W || dy + SPX < camY || dy > camY + H) continue;
        if (d.type === 'tree')     drawTree(ctx, dx, dy, d.variant);
        else if (d.type === 'bush')   drawBush(ctx, dx, dy, d.variant);
        else if (d.type === 'rock')   drawRock(ctx, dx, dy, d.variant);
        else if (d.type === 'flower') drawFlower(ctx, dx, dy, d.variant);
        else if (d.type === 'mushroom') drawMushroom(ctx, dx, dy);
        else if (d.type === 'well')   drawWell(ctx, dx, dy);
        else if (d.type === 'barrel') drawBarrel(ctx, dx, dy);
        else if (d.type === 'chest')  drawChest(ctx, dx, dy);
        else if (d.type === 'campfire') drawCampfire(ctx, dx, dy, t);
        else if (d.type === 'sign')   drawSign(ctx, dx, dy);
        else if (d.type === 'crop')   drawCrop(ctx, dx, dy, d.variant);
        else if (d.type === 'pond')   drawPond(ctx, dx, dy, t);
      } else if (item.kind === 'player') {
        drawPlayerShadow(ctx, p.px + 8, p.py, SCALE);
        drawPlayer(ctx, p.px + 4, p.py - 8, p.dir, p.frame, isDead, SCALE);
        // Name tag
        const name = characterName;
        const nw = name.length * 7 + 10;
        const nx = p.px + SPX / 2 - nw / 2;
        const ny = p.py - 24;
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect(nx, ny, nw, 14);
        ctx.strokeStyle = 'rgba(251,191,36,0.5)';
        ctx.lineWidth = 1;
        ctx.strokeRect(nx, ny, nw, 14);
        ctx.fillStyle = '#fcd34d';
        ctx.font = '9px monospace';
        ctx.fillText(name, nx + 5, ny + 10);
      }
    }

    ctx.restore();
  }, [characterName, isDead, sortedDecs]);

  const update = useCallback(() => {
    const keys = keysRef.current;
    const p = playerRef.current;
    let dx = 0, dy = 0;
    let dir: Dir = p.dir;

    if (keys.has('ArrowUp') || keys.has('w') || keys.has('W'))         { dy = -1; dir = 'up'; }
    else if (keys.has('ArrowDown') || keys.has('s') || keys.has('S'))  { dy = 1; dir = 'down'; }
    else if (keys.has('ArrowLeft') || keys.has('a') || keys.has('A'))  { dx = -1; dir = 'left'; }
    else if (keys.has('ArrowRight') || keys.has('d') || keys.has('D')) { dx = 1; dir = 'right'; }

    const moving = dx !== 0 || dy !== 0;

    if (moving) {
      const targetCol = p.col + dx;
      const targetRow = p.row + dy;
      if (!isSolid(targetCol, targetRow)) {
        const targetPx = targetCol * SPX;
        const targetPy = targetRow * SPX;
        // Snap-move by MOVE_SPEED pixels per frame toward target
        const distX = targetPx - p.px;
        const distY = targetPy - p.py;
        const dist = Math.sqrt(distX * distX + distY * distY);
        if (dist <= MOVE_SPEED) {
          p.px = targetPx;
          p.py = targetPy;
          p.col = targetCol;
          p.row = targetRow;
        } else {
          p.px += (distX / dist) * MOVE_SPEED;
          p.py += (distY / dist) * MOVE_SPEED;
        }
      }
    }

    p.dir = dir;
    p.moving = moving;
    frameCountRef.current++;
    if (moving && frameCountRef.current % 10 === 0) {
      p.frame = (p.frame + 1) % 3;
    } else if (!moving) {
      p.frame = 0;
    }

    tRef.current += 16;

    // Nearby building
    const nb = getNearbyBuilding(p.col, p.row);
    if (nb !== nearbyRef.current) {
      nearbyRef.current = nb;
      setNearby(nb);
    }
  }, []);

  // Game loop
  useEffect(() => {
    const loop = () => {
      update();
      draw();
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [update, draw]);

  // Canvas resize
  useEffect(() => {
    const resize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  // Key handlers
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const moveKeys = ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d','W','A','S','D'];
      if (moveKeys.includes(e.key)) e.preventDefault();
      keysRef.current.add(e.key);
      if ((e.key === 'e' || e.key === 'E' || e.key === 'Enter') && nearbyRef.current) {
        onEnterBuilding(nearbyRef.current);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => { keysRef.current.delete(e.key); };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [onEnterBuilding]);

  const handleDpad = (dx: number, dy: number, dir: Dir) => {
    const p = playerRef.current;
    const nc = p.col + dx;
    const nr = p.row + dy;
    if (!isSolid(nc, nr)) {
      p.col = nc; p.row = nr;
      p.px = nc * SPX; p.py = nr * SPX;
      p.dir = dir;
    }
  };

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden', background: '#1a2a10' }}>
      <canvas
        ref={canvasRef}
        style={{ display: 'block', imageRendering: 'pixelated' }}
      />

      {/* Mobile D-Pad */}
      <div style={{ position: 'fixed', bottom: 20, right: 20, zIndex: 500, display: 'grid', gridTemplateColumns: '48px 48px 48px', gridTemplateRows: '48px 48px 48px', gap: 3, userSelect: 'none' }}>
        {([
          { dx: 0, dy: -1, dir: 'up' as Dir,    icon: '▲', gc: 2, gr: 1 },
          { dx: -1, dy: 0, dir: 'left' as Dir,  icon: '◀', gc: 1, gr: 2 },
          { dx: 1, dy: 0,  dir: 'right' as Dir, icon: '▶', gc: 3, gr: 2 },
          { dx: 0, dy: 1,  dir: 'down' as Dir,  icon: '▼', gc: 2, gr: 3 },
        ] as const).map(({ dx, dy, dir, icon, gc, gr }) => (
          <button key={dir}
            onPointerDown={(e) => { e.preventDefault(); handleDpad(dx, dy, dir); }}
            style={{ gridColumn: gc, gridRow: gr, width: 48, height: 48, background: 'rgba(0,0,0,0.6)', border: '2px solid rgba(255,255,255,0.25)', borderRadius: 8, color: '#e7e5e4', fontSize: 16, cursor: 'pointer', touchAction: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {icon}
          </button>
        ))}
        {nearby && (
          <button
            onPointerDown={() => { if (nearbyRef.current) onEnterBuilding(nearbyRef.current); }}
            style={{ gridColumn: 2, gridRow: 2, width: 48, height: 48, background: 'rgba(251,191,36,0.25)', border: '2px solid #fbbf24', borderRadius: 8, color: '#fcd34d', fontSize: 11, fontFamily: 'monospace', fontWeight: 'bold', cursor: 'pointer', touchAction: 'none' }}>
            E
          </button>
        )}
      </div>

      {/* Controls hint */}
      <div style={{ position: 'fixed', bottom: 12, left: '50%', transform: 'translateX(-50%)', zIndex: 400, background: 'rgba(0,0,0,0.55)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 4, padding: '4px 12px', color: '#78716c', fontSize: 10, fontFamily: 'monospace', whiteSpace: 'nowrap' }}>
        WASD / Arrow keys to move · E to enter building
      </div>
    </div>
  );
}
