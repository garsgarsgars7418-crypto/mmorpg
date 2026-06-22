// Pixel art drawing primitives for the game canvas
// All coordinates are in pixels on the canvas context

export type Ctx = CanvasRenderingContext2D;

export function px(ctx: Ctx, x: number, y: number, s: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), s, s);
}

// Draw a rect with pixel size s per logical pixel
export function rect(ctx: Ctx, x: number, y: number, w: number, h: number, color: string, s = 1) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x * s), Math.round(y * s), w * s, h * s);
}

// Pixel font — tiny 3x5 numbers/letters (used for damage floats)
const FONT_CHARS: Record<string, number[][]> = {
  '0': [[1,1,1],[1,0,1],[1,0,1],[1,0,1],[1,1,1]],
  '1': [[0,1,0],[1,1,0],[0,1,0],[0,1,0],[1,1,1]],
  '2': [[1,1,1],[0,0,1],[1,1,1],[1,0,0],[1,1,1]],
  '3': [[1,1,1],[0,0,1],[0,1,1],[0,0,1],[1,1,1]],
  '4': [[1,0,1],[1,0,1],[1,1,1],[0,0,1],[0,0,1]],
  '5': [[1,1,1],[1,0,0],[1,1,1],[0,0,1],[1,1,1]],
  '6': [[1,1,1],[1,0,0],[1,1,1],[1,0,1],[1,1,1]],
  '7': [[1,1,1],[0,0,1],[0,1,0],[0,1,0],[0,1,0]],
  '8': [[1,1,1],[1,0,1],[1,1,1],[1,0,1],[1,1,1]],
  '9': [[1,1,1],[1,0,1],[1,1,1],[0,0,1],[1,1,1]],
  '!': [[0,1,0],[0,1,0],[0,1,0],[0,0,0],[0,1,0]],
  '+': [[0,0,0],[0,1,0],[1,1,1],[0,1,0],[0,0,0]],
  '-': [[0,0,0],[0,0,0],[1,1,1],[0,0,0],[0,0,0]],
};

export function pixelText(ctx: Ctx, text: string, x: number, y: number, color: string, scale = 2) {
  let cx = x;
  for (const ch of text.toUpperCase()) {
    const glyph = FONT_CHARS[ch];
    if (!glyph) { cx += 4 * scale; continue; }
    for (let row = 0; row < glyph.length; row++) {
      for (let col = 0; col < glyph[row].length; col++) {
        if (glyph[row][col]) {
          ctx.fillStyle = color;
          ctx.fillRect(cx + col * scale, y + row * scale, scale, scale);
        }
      }
    }
    cx += 4 * scale;
  }
}

// ──────────────────────────────────────────────────
// TILE DRAWERS (each draws a 32×32 tile at px x,y)
// ──────────────────────────────────────────────────
export const TILE_PX = 32;

function checkerGrass(ctx: Ctx, x: number, y: number, seed: number) {
  const base  = seed % 3 === 0 ? '#5a8a3c' : seed % 3 === 1 ? '#4e7d34' : '#56853a';
  const dark  = seed % 5 === 0 ? '#3d6b28' : '#426e2c';
  ctx.fillStyle = base;
  ctx.fillRect(x, y, TILE_PX, TILE_PX);
  // scattered darker patches
  for (let i = 0; i < 4; i++) {
    const px2 = (seed * 7 + i * 13) % 28;
    const py2 = (seed * 11 + i * 17) % 28;
    ctx.fillStyle = dark;
    ctx.fillRect(x + px2, y + py2, 4, 4);
  }
  // tiny highlight dots
  ctx.fillStyle = '#6fa846';
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(x + (seed * 5 + i * 9) % 30, y + (seed * 3 + i * 11) % 30, 2, 2);
  }
}

export function drawGrass(ctx: Ctx, x: number, y: number, seed: number) {
  checkerGrass(ctx, x, y, seed);
}

export function drawDirt(ctx: Ctx, x: number, y: number, seed: number) {
  const base = '#a07850';
  ctx.fillStyle = base;
  ctx.fillRect(x, y, TILE_PX, TILE_PX);
  // dark patches
  ctx.fillStyle = '#8a6540';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(x + (seed * 7 + i * 11) % 28, y + (seed * 5 + i * 13) % 28, 4, 3);
  }
  ctx.fillStyle = '#b89060';
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(x + (seed * 9 + i * 7) % 30, y + (seed * 3 + i * 5) % 30, 2, 2);
  }
}

export function drawStonePath(ctx: Ctx, x: number, y: number) {
  ctx.fillStyle = '#8a9090';
  ctx.fillRect(x, y, TILE_PX, TILE_PX);
  // stone segments
  const stones = [
    [2,2,12,10], [16,2,14,10], [2,14,10,14], [14,14,16,14],
  ];
  for (const [sx, sy, sw, sh] of stones) {
    ctx.fillStyle = '#9eaaaa';
    ctx.fillRect(x + sx, y + sy, sw, sh);
    ctx.fillStyle = '#b0bcbc';
    ctx.fillRect(x + sx + 1, y + sy + 1, sw - 2, 2);
    ctx.fillStyle = '#707878';
    ctx.fillRect(x + sx + sw - 2, y + sy + sh - 2, 2, 2);
  }
  // grout lines
  ctx.fillStyle = '#707878';
  ctx.fillRect(x + 14, y, 4, TILE_PX);
  ctx.fillRect(x, y + 12, TILE_PX, 2);
}

export function drawPath(ctx: Ctx, x: number, y: number, seed: number) {
  ctx.fillStyle = '#c4935a';
  ctx.fillRect(x, y, TILE_PX, TILE_PX);
  ctx.fillStyle = '#b07e48';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(x + (seed * 5 + i * 7) % 28, y + (seed * 3 + i * 9) % 28, 3, 2);
  }
  ctx.fillStyle = '#d4a870';
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(x + (seed * 11 + i * 5) % 30, y + (seed * 7 + i * 3) % 30, 2, 2);
  }
}

export function drawWater(ctx: Ctx, x: number, y: number, t: number) {
  ctx.fillStyle = '#2a6cb0';
  ctx.fillRect(x, y, TILE_PX, TILE_PX);
  // animated ripple
  const off = Math.sin(t * 0.002 + x * 0.1) * 2;
  ctx.fillStyle = '#3a80c8';
  ctx.fillRect(x + 4, y + 6 + off, 8, 2);
  ctx.fillRect(x + 18, y + 14 - off, 10, 2);
  ctx.fillRect(x + 8, y + 22 + off, 12, 2);
  ctx.fillStyle = '#1a5898';
  ctx.fillRect(x + 2, y + 14, 4, 2);
  ctx.fillRect(x + 20, y + 22, 6, 2);
}

// ──────────────────────────────────────────────────
// OBJECTS / DECORATIONS
// ──────────────────────────────────────────────────

export function drawTree(ctx: Ctx, x: number, y: number, variant: number) {
  // Trunk
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(x + 13, y + 22, 6, 10);
  ctx.fillStyle = '#4e2e18';
  ctx.fillRect(x + 13, y + 28, 2, 4);
  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(x + 16, y + 31, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  if (variant === 0) {
    // Pine / dark green
    ctx.fillStyle = '#2d5a1e';
    ctx.fillRect(x + 8, y + 12, 16, 12);
    ctx.fillStyle = '#3a7228';
    ctx.fillRect(x + 10, y + 6, 12, 10);
    ctx.fillStyle = '#4a8a34';
    ctx.fillRect(x + 12, y + 2, 8, 8);
    ctx.fillStyle = '#2a5018';
    ctx.fillRect(x + 8, y + 20, 2, 4);
    ctx.fillRect(x + 22, y + 18, 2, 6);
  } else if (variant === 1) {
    // Broad oak
    ctx.fillStyle = '#2a6020';
    ctx.fillRect(x + 4, y + 10, 24, 14);
    ctx.fillStyle = '#358228';
    ctx.fillRect(x + 6, y + 6, 20, 10);
    ctx.fillStyle = '#3e9030';
    ctx.fillRect(x + 10, y + 4, 12, 8);
    // dark accents
    ctx.fillStyle = '#1e4a18';
    ctx.fillRect(x + 4, y + 20, 4, 4);
    ctx.fillRect(x + 24, y + 18, 4, 6);
  } else {
    // Cherry blossom
    ctx.fillStyle = '#6b4226';
    ctx.fillRect(x + 13, y + 14, 6, 10);
    // Blossoms
    ctx.fillStyle = '#f0a0b8';
    ctx.fillRect(x + 6, y + 2, 20, 14);
    ctx.fillRect(x + 4, y + 6, 24, 10);
    ctx.fillStyle = '#f8c0d0';
    ctx.fillRect(x + 8, y + 4, 16, 10);
    ctx.fillRect(x + 10, y + 2, 12, 6);
    ctx.fillStyle = '#e8809a';
    ctx.fillRect(x + 6, y + 12, 6, 4);
    ctx.fillRect(x + 20, y + 10, 6, 6);
    // Falling petals
    ctx.fillStyle = '#f8c0d0';
    ctx.fillRect(x + 4, y + 18, 2, 2);
    ctx.fillRect(x + 26, y + 16, 2, 2);
    ctx.fillRect(x + 2, y + 22, 2, 2);
  }
}

export function drawBush(ctx: Ctx, x: number, y: number, variant: number) {
  if (variant === 0) {
    ctx.fillStyle = '#2d7020';
    ctx.fillRect(x + 4, y + 18, 24, 12);
    ctx.fillStyle = '#3a8a2c';
    ctx.fillRect(x + 6, y + 14, 20, 8);
    ctx.fillStyle = '#4aaa3a';
    ctx.fillRect(x + 10, y + 16, 12, 6);
    ctx.fillStyle = '#1e5018';
    ctx.fillRect(x + 4, y + 26, 4, 4);
  } else if (variant === 1) {
    // Flower bush
    ctx.fillStyle = '#2d7020';
    ctx.fillRect(x + 4, y + 18, 24, 10);
    ctx.fillStyle = '#e84040'; ctx.fillRect(x + 6, y + 14, 4, 4);
    ctx.fillStyle = '#f06060'; ctx.fillRect(x + 12, y + 12, 4, 4);
    ctx.fillStyle = '#e84040'; ctx.fillRect(x + 20, y + 14, 4, 4);
    ctx.fillStyle = '#f0a020'; ctx.fillRect(x + 8, y + 16, 4, 4);
  } else {
    // Dark berry bush
    ctx.fillStyle = '#1a4a10';
    ctx.fillRect(x + 6, y + 16, 20, 12);
    ctx.fillStyle = '#5020a0'; ctx.fillRect(x + 8, y + 14, 4, 4);
    ctx.fillStyle = '#6030b0'; ctx.fillRect(x + 16, y + 12, 4, 4);
    ctx.fillStyle = '#4010a0'; ctx.fillRect(x + 22, y + 16, 4, 4);
  }
}

export function drawRock(ctx: Ctx, x: number, y: number, variant: number) {
  if (variant === 0) {
    ctx.fillStyle = '#606870';
    ctx.fillRect(x + 8, y + 16, 16, 12);
    ctx.fillRect(x + 12, y + 12, 10, 6);
    ctx.fillStyle = '#7a8490';
    ctx.fillRect(x + 8, y + 16, 8, 4);
    ctx.fillRect(x + 12, y + 12, 5, 3);
    ctx.fillStyle = '#505860';
    ctx.fillRect(x + 20, y + 22, 4, 6);
  } else {
    ctx.fillStyle = '#505860';
    ctx.fillRect(x + 10, y + 18, 12, 10);
    ctx.fillStyle = '#6a7480';
    ctx.fillRect(x + 10, y + 18, 6, 3);
    ctx.fillStyle = '#404850';
    ctx.fillRect(x + 18, y + 24, 4, 4);
  }
}

export function drawFlower(ctx: Ctx, x: number, y: number, variant: number) {
  // Stem
  ctx.fillStyle = '#4a8a30';
  ctx.fillRect(x + 15, y + 20, 2, 8);
  const colors = [['#f8d020','#ffec60'],['#f060a0','#ffa0c8'],['#80b8f0','#b0d8ff'],['#f08030','#f0b060']];
  const [c1, c2] = colors[variant % colors.length];
  ctx.fillStyle = c1;
  ctx.fillRect(x + 12, y + 14, 8, 8);
  ctx.fillStyle = c2;
  ctx.fillRect(x + 14, y + 15, 4, 4);
  // Petals
  ctx.fillStyle = c1;
  ctx.fillRect(x + 10, y + 16, 4, 4);
  ctx.fillRect(x + 18, y + 16, 4, 4);
  ctx.fillRect(x + 13, y + 12, 6, 4);
  ctx.fillRect(x + 13, y + 20, 6, 4);
  // Center
  ctx.fillStyle = '#f0f060';
  ctx.fillRect(x + 14, y + 16, 4, 4);
}

export function drawMushroom(ctx: Ctx, x: number, y: number) {
  ctx.fillStyle = '#e0e0d0';
  ctx.fillRect(x + 13, y + 20, 6, 8);
  ctx.fillStyle = '#c83020';
  ctx.fillRect(x + 8, y + 12, 16, 10);
  ctx.fillRect(x + 12, y + 8, 8, 6);
  ctx.fillStyle = '#f84040';
  ctx.fillRect(x + 10, y + 12, 8, 4);
  ctx.fillStyle = '#f0f0e0';
  ctx.fillRect(x + 10, y + 14, 4, 4);
  ctx.fillRect(x + 18, y + 16, 4, 4);
}

export function drawWell(ctx: Ctx, x: number, y: number) {
  // Base
  ctx.fillStyle = '#7a8490';
  ctx.fillRect(x + 6, y + 18, 20, 12);
  ctx.fillStyle = '#606870';
  ctx.fillRect(x + 6, y + 18, 20, 4);
  // Water inside
  ctx.fillStyle = '#2060c0';
  ctx.fillRect(x + 10, y + 22, 12, 8);
  ctx.fillStyle = '#4080d8';
  ctx.fillRect(x + 10, y + 22, 12, 2);
  // Roof posts
  ctx.fillStyle = '#5a3010';
  ctx.fillRect(x + 8, y + 8, 4, 12);
  ctx.fillRect(x + 20, y + 8, 4, 12);
  // Roof
  ctx.fillStyle = '#7a5020';
  ctx.fillRect(x + 4, y + 4, 24, 6);
  ctx.fillStyle = '#956030';
  ctx.fillRect(x + 6, y + 4, 20, 3);
  // Bucket rope
  ctx.fillStyle = '#c0b080';
  ctx.fillRect(x + 15, y + 10, 2, 10);
}

export function drawBarrel(ctx: Ctx, x: number, y: number) {
  ctx.fillStyle = '#7a5020';
  ctx.fillRect(x + 10, y + 14, 12, 14);
  ctx.fillStyle = '#956030';
  ctx.fillRect(x + 10, y + 14, 12, 4);
  ctx.fillRect(x + 10, y + 24, 12, 4);
  // Hoops
  ctx.fillStyle = '#404040';
  ctx.fillRect(x + 10, y + 18, 12, 2);
  ctx.fillRect(x + 10, y + 22, 12, 2);
  // Highlight
  ctx.fillStyle = '#b07840';
  ctx.fillRect(x + 12, y + 16, 3, 10);
}

export function drawChest(ctx: Ctx, x: number, y: number) {
  ctx.fillStyle = '#7a5020';
  ctx.fillRect(x + 6, y + 18, 20, 12);
  ctx.fillStyle = '#956030';
  ctx.fillRect(x + 6, y + 14, 20, 6);
  // Lid edge
  ctx.fillStyle = '#c09050';
  ctx.fillRect(x + 6, y + 19, 20, 2);
  // Lock
  ctx.fillStyle = '#c0a020';
  ctx.fillRect(x + 13, y + 22, 6, 4);
  ctx.fillStyle = '#a08010';
  ctx.fillRect(x + 15, y + 24, 2, 2);
  // Bands
  ctx.fillStyle = '#404040';
  ctx.fillRect(x + 6, y + 14, 2, 16);
  ctx.fillRect(x + 24, y + 14, 2, 16);
  ctx.fillRect(x + 6, y + 14, 20, 2);
}

export function drawCampfire(ctx: Ctx, x: number, y: number, t: number) {
  // Logs
  ctx.fillStyle = '#5a3010';
  ctx.fillRect(x + 8, y + 24, 16, 4);
  ctx.fillStyle = '#3a2008';
  ctx.fillRect(x + 10, y + 26, 12, 2);
  // Fire (animated)
  const flicker = Math.sin(t * 0.006) * 2;
  ctx.fillStyle = '#f04000';
  ctx.fillRect(x + 12, y + 16 + flicker, 8, 10);
  ctx.fillStyle = '#f87020';
  ctx.fillRect(x + 13, y + 12 + flicker, 6, 8);
  ctx.fillStyle = '#ffd020';
  ctx.fillRect(x + 14, y + 10 + flicker, 4, 6);
  ctx.fillStyle = '#fff060';
  ctx.fillRect(x + 15, y + 8 + flicker, 2, 4);
  // Embers
  ctx.fillStyle = '#f06020';
  ctx.fillRect(x + 10, y + 22, 2, 2);
  ctx.fillRect(x + 20, y + 22, 2, 2);
}

export function drawSign(ctx: Ctx, x: number, y: number) {
  ctx.fillStyle = '#7a5020';
  ctx.fillRect(x + 14, y + 20, 4, 10);
  ctx.fillStyle = '#956030';
  ctx.fillRect(x + 6, y + 12, 20, 10);
  ctx.fillStyle = '#7a5020';
  ctx.fillRect(x + 6, y + 12, 20, 2);
  ctx.fillRect(x + 6, y + 20, 20, 2);
  // Lines of text
  ctx.fillStyle = '#f0e0b0';
  ctx.fillRect(x + 9, y + 15, 14, 2);
  ctx.fillRect(x + 9, y + 18, 10, 2);
}

export function drawCrop(ctx: Ctx, x: number, y: number, variant: number) {
  ctx.fillStyle = '#3a6820';
  ctx.fillRect(x + 4, y + 18, 24, 8);
  const rowColors = [['#e84040','#f06060'],['#f08020','#f0b060'],['#60c030','#90e050']];
  const [c1, c2] = rowColors[variant % rowColors.length];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = '#3a8028';
    ctx.fillRect(x + 6 + i * 6, y + 12, 2, 8);
    ctx.fillStyle = c1;
    ctx.fillRect(x + 5 + i * 6, y + 10, 4, 4);
    ctx.fillStyle = c2;
    ctx.fillRect(x + 6 + i * 6, y + 10, 2, 2);
  }
}

export function drawPond(ctx: Ctx, x: number, y: number, t: number) {
  drawWater(ctx, x, y, t);
  // Lily pad
  ctx.fillStyle = '#3a8028';
  ctx.fillRect(x + 6, y + 12, 8, 6);
  ctx.fillRect(x + 18, y + 18, 8, 6);
  // Fish
  const fx = (Math.sin(t * 0.001) * 6 + 12) | 0;
  ctx.fillStyle = '#f06020';
  ctx.fillRect(x + fx, y + 20, 6, 4);
  ctx.fillRect(x + fx - 4, y + 21, 4, 2);
}

// ──────────────────────────────────────────────────
// BUILDINGS  (drawn at tile top-left, size in tiles)
// ──────────────────────────────────────────────────

export interface BuildingDef {
  id: string;
  label: string;
  panel: string;
  cols: number; // width in tiles
  rows: number; // height in tiles
  draw: (ctx: Ctx, x: number, y: number, w: number, h: number, t: number) => void;
}

function thatcedRoof(ctx: Ctx, x: number, y: number, w: number, roofH: number, colorA: string, colorB: string) {
  ctx.fillStyle = colorA;
  ctx.fillRect(x, y, w, roofH);
  // Horizontal thatch lines
  ctx.fillStyle = colorB;
  for (let i = 2; i < roofH; i += 6) {
    ctx.fillRect(x, y + i, w, 3);
  }
  // Top ridge
  ctx.fillStyle = '#3a2808';
  ctx.fillRect(x, y, w, 4);
  ctx.fillRect(x, y, 4, roofH); // left post
  ctx.fillRect(x + w - 4, y, 4, roofH); // right post
}

function woodWall(ctx: Ctx, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = '#8a6030';
  ctx.fillRect(x, y, w, h);
  // Planks
  ctx.fillStyle = '#7a5020';
  for (let i = 0; i < h; i += 6) ctx.fillRect(x, y + i, w, 1);
  ctx.fillStyle = '#a07840';
  for (let i = 3; i < h; i += 6) ctx.fillRect(x, y + i, w, 1);
}

function window2(ctx: Ctx, x: number, y: number) {
  ctx.fillStyle = '#a0d0f0';
  ctx.fillRect(x, y, 12, 10);
  ctx.fillStyle = '#c8e8ff';
  ctx.fillRect(x + 1, y + 1, 4, 4);
  ctx.fillStyle = '#505050';
  ctx.fillRect(x + 6, y, 1, 10); // cross
  ctx.fillRect(x, y + 5, 12, 1);
  ctx.fillStyle = '#3a2808';
  ctx.fillRect(x - 2, y - 2, 16, 2); // top frame
  ctx.fillRect(x - 2, y + 10, 16, 2);
  ctx.fillRect(x - 2, y - 2, 2, 14);
  ctx.fillRect(x + 12, y - 2, 2, 14);
}

function door(ctx: Ctx, x: number, y: number, h: number) {
  ctx.fillStyle = '#3a1a08';
  ctx.fillRect(x, y, 14, h);
  ctx.fillStyle = '#501808';
  ctx.fillRect(x + 1, y + 1, 5, h - 2);
  ctx.fillStyle = '#c0a020'; // knob
  ctx.fillRect(x + 11, y + Math.floor(h * 0.5), 2, 2);
  ctx.fillStyle = '#3a2808'; // frame
  ctx.fillRect(x - 2, y, 2, h);
  ctx.fillRect(x + 14, y, 2, h);
  ctx.fillRect(x - 2, y, 18, 2);
}

function drawMainHouse(ctx: Ctx, x: number, y: number, w: number, h: number) {
  const roofH = Math.floor(h * 0.38);
  const wallY = y + roofH;
  const wallH = h - roofH;
  woodWall(ctx, x, wallY, w, wallH);
  thatcedRoof(ctx, x, y, w, roofH, '#6a4820', '#503810');
  // Veranda platform
  ctx.fillStyle = '#9a7040';
  ctx.fillRect(x, wallY + wallH - 14, w, 14);
  ctx.fillStyle = '#7a5030';
  ctx.fillRect(x, wallY + wallH - 14, w, 2);
  // Windows
  window2(ctx, x + 14, wallY + 10);
  window2(ctx, x + w - 26, wallY + 10);
  // Door
  door(ctx, x + Math.floor(w / 2) - 7, wallY + wallH - 28, 26);
}

function drawShop(ctx: Ctx, x: number, y: number, w: number, h: number) {
  const roofH = Math.floor(h * 0.35);
  const wallY = y + roofH;
  const wallH = h - roofH;
  woodWall(ctx, x, wallY, w, wallH);
  // Roof - amber
  ctx.fillStyle = '#b06820';
  ctx.fillRect(x, y, w, roofH);
  ctx.fillStyle = '#904a10';
  for (let i = 2; i < roofH; i += 6) ctx.fillRect(x, y + i, w, 2);
  ctx.fillStyle = '#3a1a08';
  ctx.fillRect(x, y, w, 3);
  // Shop sign
  ctx.fillStyle = '#7a3a08';
  ctx.fillRect(x + Math.floor(w / 2) - 20, wallY - 4, 40, 18);
  ctx.fillStyle = '#f0d060';
  ctx.fillRect(x + Math.floor(w / 2) - 18, wallY - 2, 36, 14);
  ctx.fillStyle = '#3a1808';
  ctx.fillRect(x + Math.floor(w / 2) - 14, wallY + 2, 28, 2);
  ctx.fillRect(x + Math.floor(w / 2) - 14, wallY + 6, 20, 2);
  window2(ctx, x + 10, wallY + 16);
  window2(ctx, x + w - 22, wallY + 16);
  door(ctx, x + Math.floor(w / 2) - 7, wallY + wallH - 24, 22);
}

function drawBlacksmith(ctx: Ctx, x: number, y: number, w: number, h: number, t: number) {
  const roofH = Math.floor(h * 0.35);
  const wallY = y + roofH;
  const wallH = h - roofH;
  woodWall(ctx, x, wallY, w, wallH);
  // Dark roof
  ctx.fillStyle = '#402010';
  ctx.fillRect(x, y, w, roofH);
  ctx.fillStyle = '#301808';
  for (let i = 2; i < roofH; i += 5) ctx.fillRect(x, y + i, w, 2);
  ctx.fillStyle = '#201008';
  ctx.fillRect(x, y, w, 3);
  // Chimney
  ctx.fillStyle = '#505050';
  ctx.fillRect(x + w - 20, y - 14, 12, 18);
  ctx.fillStyle = '#404040';
  ctx.fillRect(x + w - 18, y - 14, 8, 4);
  // Smoke
  const sOff = Math.sin(t * 0.003) * 2;
  ctx.fillStyle = 'rgba(120,120,120,0.6)';
  ctx.fillRect(x + w - 17, y - 20 + sOff, 6, 6);
  ctx.fillStyle = 'rgba(140,140,140,0.4)';
  ctx.fillRect(x + w - 19, y - 28 + sOff, 8, 8);
  // Forge glow
  const glow = (Math.sin(t * 0.005) * 0.3 + 0.7);
  ctx.fillStyle = `rgba(255,${100 + glow * 60 | 0},0,${glow * 0.6})`;
  ctx.fillRect(x + 8, wallY + wallH - 20, 20, 16);
  window2(ctx, x + w - 24, wallY + 8);
  door(ctx, x + Math.floor(w / 2) - 7, wallY + wallH - 22, 20);
}

function drawQuestBoard(ctx: Ctx, x: number, y: number, w: number, h: number) {
  const roofH = Math.floor(h * 0.32);
  const wallY = y + roofH;
  const wallH = h - roofH;
  woodWall(ctx, x, wallY, w, wallH);
  // Blue roof
  ctx.fillStyle = '#1a3870';
  ctx.fillRect(x, y, w, roofH);
  ctx.fillStyle = '#142a58';
  for (let i = 2; i < roofH; i += 5) ctx.fillRect(x, y + i, w, 2);
  ctx.fillStyle = '#0a1a38';
  ctx.fillRect(x, y, w, 3);
  // Notice board
  ctx.fillStyle = '#6a4010';
  ctx.fillRect(x + 8, wallY + 8, w - 16, wallH - 20);
  ctx.fillStyle = '#f0e0b0';
  ctx.fillRect(x + 12, wallY + 12, w - 24, wallH - 28);
  // Papers
  ctx.fillStyle = '#f8f0d8';
  ctx.fillRect(x + 14, wallY + 14, 18, 12);
  ctx.fillRect(x + 36, wallY + 16, 16, 14);
  ctx.fillRect(x + 14, wallY + 28, 20, 10);
  ctx.fillStyle = '#e05050';
  ctx.fillRect(x + 14, wallY + 14, 2, 2);
  ctx.fillRect(x + 36, wallY + 16, 2, 2);
  ctx.fillStyle = '#204080';
  ctx.fillRect(x + 14, wallY + 28, 2, 2);
  door(ctx, x + Math.floor(w / 2) - 7, wallY + wallH - 20, 18);
}

function drawHuntingHut(ctx: Ctx, x: number, y: number, w: number, h: number) {
  const roofH = Math.floor(h * 0.36);
  const wallY = y + roofH;
  const wallH = h - roofH;
  woodWall(ctx, x, wallY, w, wallH);
  thatcedRoof(ctx, x, y, w, roofH, '#2a4a18', '#1e3810');
  // Weapon rack
  ctx.fillStyle = '#5a3010';
  ctx.fillRect(x + 4, wallY + 8, 4, wallH - 16);
  ctx.fillStyle = '#c0c0d0';
  ctx.fillRect(x + 2, wallY + 12, 3, 14);
  ctx.fillRect(x + 5, wallY + 10, 2, 18);
  window2(ctx, x + w - 24, wallY + 8);
  door(ctx, x + Math.floor(w / 2) - 7, wallY + wallH - 22, 20);
}

function drawInventoryShack(ctx: Ctx, x: number, y: number, w: number, h: number) {
  const roofH = Math.floor(h * 0.4);
  const wallY = y + roofH;
  const wallH = h - roofH;
  woodWall(ctx, x, wallY, w, wallH);
  // Purple roof
  ctx.fillStyle = '#4a1a70';
  ctx.fillRect(x, y, w, roofH);
  ctx.fillStyle = '#381258';
  for (let i = 2; i < roofH; i += 5) ctx.fillRect(x, y + i, w, 2);
  ctx.fillStyle = '#200a38';
  ctx.fillRect(x, y, w, 3);
  // Pack icon on door
  ctx.fillStyle = '#6a3a08';
  ctx.fillRect(x + Math.floor(w / 2) - 10, wallY + wallH - 30, 20, 20);
  ctx.fillStyle = '#8a5a18';
  ctx.fillRect(x + Math.floor(w / 2) - 8, wallY + wallH - 28, 16, 16);
  door(ctx, x + Math.floor(w / 2) - 7, wallY + wallH - 20, 18);
}

function drawEquipmentForge(ctx: Ctx, x: number, y: number, w: number, h: number) {
  const roofH = Math.floor(h * 0.35);
  const wallY = y + roofH;
  const wallH = h - roofH;
  woodWall(ctx, x, wallY, w, wallH);
  ctx.fillStyle = '#1a3050';
  ctx.fillRect(x, y, w, roofH);
  ctx.fillStyle = '#102040';
  for (let i = 2; i < roofH; i += 5) ctx.fillRect(x, y + i, w, 2);
  ctx.fillStyle = '#080f1e';
  ctx.fillRect(x, y, w, 3);
  // Shield on wall
  ctx.fillStyle = '#4060a0';
  ctx.fillRect(x + 8, wallY + 8, 14, 18);
  ctx.fillStyle = '#2040a0';
  ctx.fillRect(x + 10, wallY + 14, 10, 10);
  ctx.fillStyle = '#c0d0f0';
  ctx.fillRect(x + 14, wallY + 10, 6, 14);
  window2(ctx, x + w - 22, wallY + 8);
  door(ctx, x + Math.floor(w / 2) - 7, wallY + wallH - 22, 20);
}

export const BUILDING_DEFS: BuildingDef[] = [
  {
    id: 'shop', label: 'Town Shop', panel: 'shop', cols: 5, rows: 4,
    draw: (ctx, x, y, w, h) => drawShop(ctx, x, y, w, h),
  },
  {
    id: 'blacksmith', label: 'Blacksmith', panel: 'blacksmith', cols: 4, rows: 4,
    draw: (ctx, x, y, w, h, t) => drawBlacksmith(ctx, x, y, w, h, t),
  },
  {
    id: 'hunting', label: 'Hunting Grounds', panel: 'hunting', cols: 5, rows: 4,
    draw: (ctx, x, y, w, h) => drawHuntingHut(ctx, x, y, w, h),
  },
  {
    id: 'quests', label: 'Quest Board', panel: 'quests', cols: 4, rows: 4,
    draw: (ctx, x, y, w, h) => drawQuestBoard(ctx, x, y, w, h),
  },
  {
    id: 'inventory', label: 'Backpack', panel: 'inventory', cols: 3, rows: 3,
    draw: (ctx, x, y, w, h) => drawInventoryShack(ctx, x, y, w, h),
  },
  {
    id: 'equipment', label: 'Equipment', panel: 'equipment', cols: 4, rows: 4,
    draw: (ctx, x, y, w, h) => drawEquipmentForge(ctx, x, y, w, h),
  },
  {
    id: 'house', label: 'Village Hall', panel: '', cols: 7, rows: 5,
    draw: (ctx, x, y, w, h) => drawMainHouse(ctx, x, y, w, h),
  },
];

// ──────────────────────────────────────────────────
// PLAYER SPRITE (4 directions × 3 frames)
// ──────────────────────────────────────────────────
// We draw a 16×24 pixel character, scaled up 2× = 32×48 on canvas

type Dir = 'down' | 'up' | 'left' | 'right';

function mirrorX(ctx: Ctx, draw: () => void, x: number, y: number, w: number) {
  ctx.save();
  ctx.translate(x + w, y);
  ctx.scale(-1, 1);
  ctx.translate(-x, -y);
  draw();
  ctx.restore();
}

export function drawPlayer(ctx: Ctx, x: number, y: number, dir: Dir, frame: number, dead: boolean, scale = 2) {
  const S = scale;
  // Pixels are logical 1×1 drawn at S×S
  const p = (lx: number, ly: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x + lx * S, y + ly * S, w * S, h * S);
  };

  if (dead) {
    // Fallen sprite
    p(2, 16, 12, 6, '#3b82f6');
    p(2, 14, 6, 4, '#fcd34d');
    return;
  }

  const legOff = frame % 2 === 0 ? 0 : 1;
  const armOff = frame % 2 === 0 ? 0 : -1;
  const hairColor = '#5a2d0c';
  const skinColor = '#f5c87a';
  const shirtColor = '#3b82f6';
  const pantColor  = '#1e3a8a';
  const bootColor  = '#2a1a0a';

  if (dir === 'down') {
    // Feet
    p(3, 19 + legOff, 3, 3, bootColor);
    p(10, 19 - legOff, 3, 3, bootColor);
    // Legs
    p(3, 15 + legOff, 3, 5, pantColor);
    p(10, 15 - legOff, 3, 5, pantColor);
    // Body
    p(2, 10, 12, 6, shirtColor);
    // Arms
    p(0, 11 + armOff, 3, 5, shirtColor);
    p(13, 11 - armOff, 3, 5, shirtColor);
    // Head
    p(3, 2, 10, 9, skinColor);
    p(3, 1, 10, 3, hairColor);
    // Eyes
    p(5, 7, 2, 2, '#1e293b');
    p(9, 7, 2, 2, '#1e293b');
    // Mouth
    p(6, 10, 4, 1, '#c08060');
  } else if (dir === 'up') {
    p(3, 19 + legOff, 3, 3, bootColor);
    p(10, 19 - legOff, 3, 3, bootColor);
    p(3, 15 + legOff, 3, 5, pantColor);
    p(10, 15 - legOff, 3, 5, pantColor);
    p(2, 10, 12, 6, shirtColor);
    p(0, 11 + armOff, 3, 5, shirtColor);
    p(13, 11 - armOff, 3, 5, shirtColor);
    p(3, 2, 10, 9, skinColor);
    p(2, 1, 12, 4, hairColor);
    p(2, 4, 12, 2, hairColor);
  } else {
    // Left/right (mirror for right)
    const drawSide = () => {
      p(3, 19 + legOff, 3, 3, bootColor);
      p(9, 19 - legOff, 3, 3, bootColor);
      p(3, 15 + legOff, 3, 5, pantColor);
      p(9, 15 - legOff, 3, 5, pantColor);
      p(2, 10, 12, 6, shirtColor);
      // Front arm swings
      p(12, 11 + armOff, 3, 5, skinColor);
      // Back arm
      p(1, 11 - armOff, 3, 4, '#2a5faf');
      p(3, 2, 9, 9, skinColor);
      p(2, 1, 11, 4, hairColor);
      p(2, 4, 2, 5, hairColor);
      // Eye (single)
      p(10, 7, 2, 2, '#1e293b');
    };
    if (dir === 'left') {
      drawSide();
    } else {
      mirrorX(ctx, drawSide, x, y, 16 * S);
    }
  }
}

// Shadow under player
export function drawPlayerShadow(ctx: Ctx, x: number, y: number, scale = 2) {
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(x + 8 * scale, y + 22 * scale, 8 * scale, 3 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
}
