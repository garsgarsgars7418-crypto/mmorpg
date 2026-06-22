import type { Character } from '../lib/types';

interface GameHUDProps {
  character: Character;
  stats: { attack: number; defense: number; maxHp: number; maxMp: number; critChance: number; luck: number };
  activeQuestCount: number;
}

export function GameHUD({ character, stats, activeQuestCount }: GameHUDProps) {
  const hpPct = Math.max(0, Math.min(100, (character.current_hp / stats.maxHp) * 100));
  const mpPct = Math.max(0, Math.min(100, (character.current_mp / stats.maxMp) * 100));
  const xpPct = Math.max(0, Math.min(100, (character.xp / character.xp_to_next) * 100));
  const isDead = character.is_dead;

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 400, background: 'linear-gradient(to bottom, rgba(0,0,0,0.85), rgba(0,0,0,0))', padding: '10px 16px 28px', pointerEvents: 'none' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
        {/* Avatar */}
        <div style={{ width: 52, height: 52, flexShrink: 0, background: 'linear-gradient(135deg,#451a03,#1c1917)', border: '3px solid #78350f', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, boxShadow: '3px 3px 0 rgba(0,0,0,0.5)', position: 'relative' }}>
          {isDead ? '💀' : '🧝'}
          <div style={{ position: 'absolute', bottom: -8, left: '50%', transform: 'translateX(-50%)', background: '#92400e', border: '2px solid #fbbf24', borderRadius: 2, padding: '1px 5px', color: '#fcd34d', fontSize: 9, fontFamily: 'monospace', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
            Lv {character.level}
          </div>
        </div>

        {/* Bars */}
        <div style={{ flex: 1, minWidth: 150, maxWidth: 210, display: 'flex', flexDirection: 'column', gap: 5, paddingTop: 2 }}>
          <Bar label="HP" pct={hpPct} color={hpPct > 50 ? 'linear-gradient(90deg,#16a34a,#4ade80)' : hpPct > 25 ? 'linear-gradient(90deg,#ca8a04,#fbbf24)' : 'linear-gradient(90deg,#dc2626,#f87171)'} current={character.current_hp} max={stats.maxHp} labelColor="#86efac" />
          <Bar label="MP" pct={mpPct} color="linear-gradient(90deg,#1d4ed8,#60a5fa)" current={character.current_mp} max={stats.maxMp} labelColor="#93c5fd" />
          <Bar label="XP" pct={xpPct} color="linear-gradient(90deg,#92400e,#fbbf24)" current={character.xp} max={character.xp_to_next} labelColor="#fcd34d" height={6} />
        </div>

        {/* Gold + stats */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5, alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(0,0,0,0.65)', border: '2px solid #78350f', borderRadius: 4, padding: '4px 10px', boxShadow: '2px 2px 0 rgba(0,0,0,0.5)' }}>
            <span style={{ fontSize: 16 }}>🪙</span>
            <span style={{ color: '#fcd34d', fontFamily: 'monospace', fontWeight: 'bold', fontSize: 14 }}>{character.gold.toLocaleString()}</span>
          </div>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {[
              { icon: '⚔️', v: stats.attack,      label: 'ATK' },
              { icon: '🛡️', v: stats.defense,     label: 'DEF' },
              { icon: '✨', v: `${stats.critChance}%`, label: 'CRIT' },
              { icon: '🍀', v: stats.luck,         label: 'LCK' },
            ].map((s) => (
              <div key={s.label} style={{ background: 'rgba(0,0,0,0.55)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 3, padding: '2px 5px', fontFamily: 'monospace', fontSize: 9, color: '#a8a29e', display: 'flex', gap: 3, alignItems: 'center' }}>
                <span>{s.icon}</span>
                <span style={{ color: '#e7e5e4', fontWeight: 'bold' }}>{s.v}</span>
              </div>
            ))}
            {activeQuestCount > 0 && (
              <div style={{ background: 'rgba(180,83,9,0.4)', border: '1px solid #d97706', borderRadius: 3, padding: '2px 5px', fontFamily: 'monospace', fontSize: 9, color: '#fcd34d' }}>
                📋 {activeQuestCount}
              </div>
            )}
          </div>
        </div>

        {isDead && (
          <div style={{ background: 'rgba(127,29,29,0.85)', border: '2px solid #ef4444', borderRadius: 4, padding: '4px 10px', color: '#fca5a5', fontFamily: 'monospace', fontSize: 10, fontWeight: 'bold', animation: 'pulse 1s ease-in-out infinite', alignSelf: 'center' }}>
            💀 DEAD — Use Revive Scroll from Backpack
          </div>
        )}
      </div>
    </div>
  );
}

function Bar({ label, pct, color, current, max, labelColor, height = 8 }: {
  label: string; pct: number; color: string; current: number; max: number; labelColor: string; height?: number;
}) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', color: '#a8a29e', fontSize: 9, fontFamily: 'monospace', marginBottom: 2 }}>
        <span style={{ color: labelColor }}>{label}</span>
        <span style={{ color: '#d6d3d1' }}>{current}/{max}</span>
      </div>
      <div style={{ height, background: 'rgba(0,0,0,0.5)', borderRadius: 2, border: '1px solid rgba(0,0,0,0.5)', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color, transition: 'width 0.3s ease' }} />
      </div>
    </div>
  );
}
