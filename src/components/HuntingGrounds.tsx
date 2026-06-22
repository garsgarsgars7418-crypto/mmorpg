import { useState } from 'react';
import { GameIcon } from './GameIcon';
import {
  RARITY_COLOR,
  type Item,
  type LootLogEntry,
  type Monster,
  type Rarity,
} from '../lib/types';

interface CombatResult {
  monsterId: string;
  monsterName: string;
  goldGained: number;
  xpGained: number;
  levelUp?: boolean;
  loot: { item: Item; quantity: number; rarity: Rarity }[];
  slain: boolean;
  playerDied?: boolean;
}

interface HuntingGroundsProps {
  monsters: Monster[];
  dead: boolean;
  onFight: (monster: Monster) => void;
  lastResult: CombatResult | null;
  lootLog: LootLogEntry[];
  onClearResult: () => void;
}

export function HuntingGrounds({
  monsters, dead, onFight, lastResult, lootLog, onClearResult,
}: HuntingGroundsProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = monsters.find((m) => m.id === selectedId) ?? null;
  const regularMonsters = monsters.filter((m) => !m.is_boss);
  const bosses = monsters.filter((m) => m.is_boss);

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    const now = new Date();
    const diff = Math.floor((now.getTime() - d.getTime()) / 1000);
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    return `${Math.floor(diff / 3600)}h ago`;
  };

  return (
    <div className="space-y-4">
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Monster list */}
        <div className="lg:col-span-2 space-y-4">
          {regularMonsters.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-stone-500 mb-2 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-500/60" /> Wild Monsters
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {regularMonsters.map((m) => (
                  <MonsterCard
                    key={m.id}
                    monster={m}
                    selected={selectedId === m.id}
                    onClick={() => { setSelectedId(m.id); onClearResult(); }}
                  />
                ))}
              </div>
            </div>
          )}
          {bosses.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-rose-400/80 mb-2 flex items-center gap-1.5">
                <GameIcon name="Skull" size={13} /> Bosses
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {bosses.map((m) => (
                  <MonsterCard
                    key={m.id}
                    monster={m}
                    selected={selectedId === m.id}
                    onClick={() => { setSelectedId(m.id); onClearResult(); }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Selected / combat */}
        <div className="lg:sticky lg:top-28 self-start">
          <div className="rounded-xl border border-stone-800 bg-stone-900/70 p-4">
            {selected ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className={`h-14 w-14 rounded-lg border flex items-center justify-center ${
                    selected.is_boss ? 'bg-rose-950/60 border-rose-600/50' : 'bg-stone-950 border-stone-700'
                  }`}>
                    <GameIcon name={selected.icon} size={28} className={selected.is_boss ? 'text-rose-300' : 'text-stone-300'} />
                  </div>
                  <div>
                    <div className={`font-semibold ${selected.is_boss ? 'text-rose-200' : 'text-stone-100'}`}>{selected.name}</div>
                    <div className="text-[11px] text-stone-400">Level {selected.level} · {selected.max_hp} HP</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-stone-950/60 border border-stone-800 p-2">
                    <div className="text-[10px] text-stone-500">XP Reward</div>
                    <div className="text-amber-300 font-semibold flex items-center gap-1"><GameIcon name="Sparkles" size={12} />{selected.xp_reward}</div>
                  </div>
                  <div className="rounded-lg bg-stone-950/60 border border-stone-800 p-2">
                    <div className="text-[10px] text-stone-500">Gold Range</div>
                    <div className="text-amber-300 font-semibold flex items-center gap-1"><GameIcon name="Coins" size={12} />{selected.gold_min}-{selected.gold_max}</div>
                  </div>
                </div>

                {dead ? (
                  <div className="rounded-lg bg-rose-950/50 border border-rose-700/50 p-3 text-center">
                    <GameIcon name="Skull" size={20} className="mx-auto text-rose-300 mb-1" />
                    <p className="text-xs text-rose-200">You are dead. Use a Revive Scroll to continue hunting.</p>
                  </div>
                ) : (
                  <button
                    onClick={() => onFight(selected)}
                    className={`w-full py-2.5 rounded-lg font-semibold text-sm transition-all ${
                      selected.is_boss
                        ? 'bg-rose-700 hover:bg-rose-600 text-rose-50 shadow-lg shadow-rose-500/20'
                        : 'bg-amber-600 hover:bg-amber-500 text-stone-950 shadow-lg shadow-amber-500/20'
                    }`}
                  >
                    {selected.is_boss ? 'Challenge Boss' : 'Fight'}
                  </button>
                )}

                {/* Combat result */}
                {lastResult && lastResult.monsterId === selected.id && (
                  <div className="mt-1 rounded-lg border border-stone-700 bg-stone-950/70 p-3 space-y-2 animate-in fade-in">
                    {lastResult.playerDied ? (
                      <div className="text-center">
                        <GameIcon name="Skull" size={28} className="mx-auto text-rose-400 mb-1" />
                        <p className="text-sm text-rose-300 font-semibold">You were slain!</p>
                        <p className="text-[11px] text-stone-400 mt-1">Use a Revive Scroll to recover.</p>
                      </div>
                    ) : lastResult.slain ? (
                      <>
                        <div className="text-center">
                          <GameIcon name="Trophy" size={24} className="mx-auto text-amber-400 mb-0.5" />
                          <p className="text-sm font-semibold text-emerald-300">Victory!</p>
                          {lastResult.levelUp && (
                            <span className="inline-block mt-1 text-[11px] px-2 py-0.5 rounded bg-amber-900/60 border border-amber-600/50 text-amber-200 font-bold animate-pulse">LEVEL UP!</span>
                          )}
                        </div>
                        <div className="flex items-center justify-center gap-4 text-xs">
                          <span className="flex items-center gap-1 text-amber-300"><GameIcon name="Coins" size={13} />+{lastResult.goldGained}</span>
                          <span className="flex items-center gap-1 text-sky-300"><GameIcon name="Sparkles" size={13} />+{lastResult.xpGained} XP</span>
                        </div>
                        {lastResult.loot.length > 0 ? (
                          <div className="space-y-1 pt-1 border-t border-stone-800">
                            <div className="text-[10px] uppercase tracking-wide text-stone-500">Loot Obtained</div>
                            {lastResult.loot.map((l: { item: Item; quantity: number; rarity: Rarity }, idx: number) => {
                              const c = RARITY_COLOR[l.rarity];
                              return (
                                <div key={idx} className={`flex items-center justify-between text-xs ${c.text}`}>
                                  <span className="flex items-center gap-1.5">
                                    <GameIcon name={l.item.icon} size={12} />
                                    {l.item.name}
                                  </span>
                                  <span className="font-semibold">×{l.quantity}</span>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="text-[11px] text-stone-500 text-center">No additional drops.</div>
                        )}
                      </>
                    ) : (
                      <p className="text-sm text-stone-300 text-center">Combat ended.</p>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-10 text-stone-500 text-sm">
                <GameIcon name="Crosshair" size={32} className="mx-auto mb-3 opacity-50" />
                <p>Select a monster to hunt.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Loot log feed */}
      {lootLog.length > 0 && (
        <div className="rounded-xl border border-stone-800 bg-stone-900/70 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-stone-500 mb-3 flex items-center gap-1.5">
            <GameIcon name="History" size={13} /> Recent Loot
          </h3>
          <div className="flex flex-wrap gap-2">
            {lootLog.map((log) => {
              const c = RARITY_COLOR[log.rarity];
              return (
                <div key={log.id} className={`flex items-center gap-1.5 rounded-lg border ${c.border} ${c.bg} px-2.5 py-1`}>
                  <GameIcon name="Package" size={12} className={c.text} />
                  <span className={`text-xs font-medium ${c.text}`}>{log.item_name}</span>
                  <span className="text-[11px] text-stone-400">×{log.quantity}</span>
                  <span className="text-[10px] text-stone-500 ml-1">from {log.source} · {formatTime(log.created_at)}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function MonsterCard({
  monster, selected, onClick,
}: {
  monster: Monster; selected: boolean; onClick: () => void;
}) {
  const isBoss = monster.is_boss;
  return (
    <button
      onClick={onClick}
      className={`w-full text-left rounded-lg border p-3 transition-all hover:scale-[1.02] ${
        selected ? 'ring-2 ring-amber-400/70' : ''
      } ${
        isBoss
          ? 'bg-rose-950/30 border-rose-700/50 hover:border-rose-500/60'
          : 'bg-stone-950/40 border-stone-700 hover:border-stone-600'
      }`}
    >
      <div className="flex items-center gap-2">
        <div className={`h-9 w-9 rounded-md flex items-center justify-center ${
          isBoss ? 'bg-rose-900/40' : 'bg-stone-900/60'
        }`}>
          <GameIcon name={monster.icon} size={18} className={isBoss ? 'text-rose-300' : 'text-stone-300'} />
        </div>
        <div className="min-w-0 flex-1">
          <div className={`text-sm font-semibold truncate ${isBoss ? 'text-rose-200' : 'text-stone-200'}`}>
            {monster.name}
          </div>
          <div className="text-[10px] text-stone-500">Lv {monster.level} · {monster.max_hp} HP</div>
        </div>
      </div>
    </button>
  );
}
