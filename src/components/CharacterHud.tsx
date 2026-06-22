import { GameIcon } from './GameIcon';
import type { Character } from '../lib/types';

interface CharacterHudProps {
  character: Character;
  stats: {
    attack: number;
    defense: number;
    maxHp: number;
    maxMp: number;
    critChance: number;
    luck: number;
  };
  dead: boolean;
  onHeal?: () => void;
}

export function CharacterHud({ character, stats, dead, onHeal }: CharacterHudProps) {
  const hpPct = Math.max(0, Math.min(100, (character.current_hp / stats.maxHp) * 100));
  const mpPct = Math.max(0, Math.min(100, (character.current_mp / stats.maxMp) * 100));
  const xpPct = Math.max(0, Math.min(100, (character.xp / character.xp_to_next) * 100));

  return (
    <div className="w-full bg-stone-950/80 backdrop-blur border-b border-stone-800 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center gap-4">
        {/* Identity */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-11 w-11 rounded-lg bg-gradient-to-br from-amber-600/30 to-stone-700/40 border border-amber-500/40 flex items-center justify-center shadow-inner">
            <GameIcon name="UserRound" size={22} className="text-amber-300" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-stone-100 truncate">{character.name}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-900/50 text-amber-300 border border-amber-700/50 font-bold uppercase tracking-wide">Lv {character.level}</span>
              {dead && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-900/60 text-rose-300 border border-rose-700/60 font-bold uppercase tracking-wide animate-pulse">Dead</span>
              )}
            </div>
            <div className="text-[11px] text-stone-400 flex items-center gap-3">
              <span className="flex items-center gap-1"><GameIcon name="Swords" size={12} className="text-stone-500" />{stats.attack}</span>
              <span className="flex items-center gap-1"><GameIcon name="Shield" size={12} className="text-stone-500" />{stats.defense}</span>
              <span className="flex items-center gap-1"><GameIcon name="Sparkles" size={12} className="text-stone-500" />{stats.critChance}%</span>
              <span className="flex items-center gap-1"><GameIcon name="Clover" size={12} className="text-stone-500" />{stats.luck}</span>
            </div>
          </div>
        </div>

        {/* HP / MP */}
        <div className="flex-1 min-w-[180px] grid gap-1">
          <div>
            <div className="flex justify-between text-[10px] text-stone-400 mb-0.5"><span>HP</span><span>{character.current_hp}/{stats.maxHp}</span></div>
            <div className="h-2 bg-stone-800 rounded overflow-hidden">
              <div className="h-full bg-gradient-to-r from-emerald-700 to-emerald-400 transition-all duration-500" style={{ width: `${hpPct}%` }} />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-[10px] text-stone-400 mb-0.5"><span>MP</span><span>{character.current_mp}/{stats.maxMp}</span></div>
            <div className="h-2 bg-stone-800 rounded overflow-hidden">
              <div className="h-full bg-gradient-to-r from-sky-700 to-sky-400 transition-all duration-500" style={{ width: `${mpPct}%` }} />
            </div>
          </div>
        </div>

        {/* XP + Gold */}
        <div className="flex flex-col items-end gap-2 ml-auto">
          <div className="flex items-center gap-2">
            <div className="w-24">
              <div className="flex justify-between text-[10px] text-stone-400 mb-0.5"><span>XP</span><span>{character.xp}/{character.xp_to_next}</span></div>
              <div className="h-1.5 bg-stone-800 rounded overflow-hidden">
                <div className="h-full bg-gradient-to-r from-amber-600 to-amber-300 transition-all duration-500" style={{ width: `${xpPct}%` }} />
              </div>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-950/60 border border-amber-700/50">
              <GameIcon name="Coins" size={15} className="text-amber-300" />
              <span className="text-sm font-bold text-amber-200 tabular-nums">{character.gold.toLocaleString()}</span>
            </div>
          </div>
          {dead && onHeal && (
            <button
              onClick={onHeal}
              className="text-[11px] px-2 py-0.5 rounded bg-rose-900/60 hover:bg-rose-800/70 border border-rose-600/60 text-rose-200"
            >
              Use Revive
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
