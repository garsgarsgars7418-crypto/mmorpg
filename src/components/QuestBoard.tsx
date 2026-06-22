import { GameIcon } from './GameIcon';
import {
  RARITY_COLOR,
  type Quest,
  type QuestProgress,
} from '../lib/types';

interface QuestBoardProps {
  quests: Quest[];
  progress: QuestProgress[];
  onAccept: (quest: Quest) => void;
  onClaim: (qp: QuestProgress) => void;
}

const QUEST_ICON: Record<string, string> = {
  kill: 'Skull',
  collection: 'PackageSearch',
  boss: 'Crown',
};

export function QuestBoard({ quests, progress, onAccept, onClaim }: QuestBoardProps) {
  const findProgress = (questId: string) => progress.find((p) => p.quest_id === questId);

  const npcGroups: Record<string, Quest[]> = {};
  for (const q of quests) {
    if (!npcGroups[q.npc_name]) npcGroups[q.npc_name] = [];
    npcGroups[q.npc_name].push(q);
  }

  const npcColors: Record<string, string> = {
    'Elder Rowan': 'from-emerald-900/40 to-stone-900 border-emerald-600/40',
    'Merchant Sera': 'from-amber-900/40 to-stone-900 border-amber-600/40',
    'Captain Roric': 'from-sky-900/40 to-stone-900 border-sky-600/40',
    'Lieutenant Vane': 'from-fuchsia-900/40 to-stone-900 border-fuchsia-600/40',
  };

  return (
    <div className="space-y-4">
      <div className="space-y-5">
        {Object.entries(npcGroups).map(([npc, npcQuests]) => (
          <div key={npc} className={`rounded-xl border bg-gradient-to-r ${npcColors[npc] ?? 'from-stone-900 to-stone-900 border-stone-700'} p-4`}>
            <div className="flex items-center gap-3 mb-3">
              <div className="h-11 w-11 rounded-lg bg-stone-950/60 border border-stone-700 flex items-center justify-center">
                <GameIcon name="MessageCircle" size={20} className="text-stone-300" />
              </div>
              <div>
                <h3 className="font-semibold text-stone-100">{npc}</h3>
                <p className="text-[11px] text-stone-400">Quest Giver</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-3">
              {npcQuests.map((q) => {
                const qp = findProgress(q.id);
                const isActive = !!qp;
                const isCompleted = qp?.status === 'completed';
                const isClaimed = qp?.status === 'claimed';
                const targetName = q.target_monster?.name ?? q.target_item?.name ?? 'target';
                const progressPct = qp ? Math.min(100, (qp.current_count / q.required_count) * 100) : 0;

                return (
                  <div
                    key={q.id}
                    className={`rounded-lg border p-3 ${
                      isClaimed
                        ? 'bg-stone-950/40 border-stone-800 opacity-60'
                        : isCompleted
                        ? 'bg-emerald-950/30 border-emerald-600/50'
                        : isActive
                        ? 'bg-stone-900/60 border-stone-700'
                        : 'bg-stone-900/60 border-stone-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2">
                        <GameIcon
                          name={QUEST_ICON[q.quest_type] ?? 'Scroll'}
                          size={15}
                          className={q.is_boss_quest ? 'text-rose-300' : 'text-amber-300'}
                        />
                        <h4 className="text-sm font-semibold text-stone-100">{q.title}</h4>
                      </div>
                      {q.is_boss_quest && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-rose-900/60 text-rose-300 border border-rose-700/50 font-bold uppercase">Boss</span>
                      )}
                    </div>

                    <p className="text-[11px] text-stone-400 leading-relaxed mb-2">{q.description}</p>

                    <div className="flex items-center gap-1.5 text-[11px] text-stone-300 mb-2">
                      <GameIcon name="Target" size={11} className="text-stone-500" />
                      {q.quest_type === 'kill' && `Defeat ${q.required_count}× ${targetName}`}
                      {q.quest_type === 'boss' && `Defeat ${targetName}`}
                      {q.quest_type === 'collection' && `Gather ${q.required_count}× ${targetName}`}
                    </div>

                    {/* Progress bar */}
                    {isActive && !isClaimed && (
                      <div className="mb-2">
                        <div className="flex justify-between text-[10px] text-stone-500 mb-0.5">
                          <span>Progress</span>
                          <span>{qp!.current_count}/{q.required_count}</span>
                        </div>
                        <div className="h-1.5 bg-stone-800 rounded overflow-hidden">
                          <div
                            className={`h-full transition-all duration-500 ${isCompleted ? 'bg-emerald-400' : 'bg-amber-500'}`}
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Rewards */}
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {q.reward_gold > 0 && (
                        <span className="text-[10px] flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-950/60 border border-amber-700/40 text-amber-300">
                          <GameIcon name="Coins" size={10} />{q.reward_gold}
                        </span>
                      )}
                      {q.reward_xp > 0 && (
                        <span className="text-[10px] flex items-center gap-1 px-1.5 py-0.5 rounded bg-sky-950/60 border border-sky-700/40 text-sky-300">
                          <GameIcon name="Sparkles" size={10} />{q.reward_xp} XP
                        </span>
                      )}
                      {q.reward_item && (
                        <span className={`text-[10px] flex items-center gap-1 px-1.5 py-0.5 rounded border ${RARITY_COLOR[q.reward_item.rarity].border} ${RARITY_COLOR[q.reward_item.rarity].bg} ${RARITY_COLOR[q.reward_item.rarity].text}`}>
                          <GameIcon name={q.reward_item.icon} size={10} />{q.reward_item.name}
                        </span>
                      )}
                    </div>

                    {/* Action */}
                    {isClaimed ? (
                      <div className="text-[11px] text-stone-500 flex items-center gap-1">
                        <GameIcon name="Check" size={12} className="text-stone-500" /> Claimed
                      </div>
                    ) : isCompleted ? (
                      <button
                        onClick={() => onClaim(qp!)}
                        className="w-full py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-emerald-50 text-xs font-semibold"
                      >
                        Claim Reward
                      </button>
                    ) : !isActive ? (
                      <button
                        onClick={() => onAccept(q)}
                        className="w-full py-1.5 rounded-lg bg-stone-700 hover:bg-stone-600 text-stone-100 text-xs font-semibold"
                      >
                        Accept Quest
                      </button>
                    ) : (
                      <div className="text-[11px] text-amber-300/80 flex items-center gap-1">
                        <GameIcon name="Hourglass" size={11} /> In Progress
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
