import { GameIcon } from './GameIcon';
import { RARITY_COLOR, type Recipe } from '../lib/types';

interface BlacksmithProps {
  recipes: Recipe[];
  gold: number;
  inventory: Record<string, number>;
  onCraft: (recipe: Recipe) => void;
}

function RecipeStats({ recipe }: { recipe: Recipe }) {
  const item = recipe.result_item;
  if (!item) return null;
  const stats: string[] = [];
  if (item.attack) stats.push(`+${item.attack} ATK`);
  if (item.defense) stats.push(`+${item.defense} DEF`);
  if (item.max_hp) stats.push(`+${item.max_hp} HP`);
  if (item.max_mp) stats.push(`+${item.max_mp} MP`);
  if (item.crit_chance) stats.push(`+${item.crit_chance}% Crit`);
  if (item.luck) stats.push(`+${item.luck} Luck`);
  if (!stats.length) return null;
  return (
    <div className="flex flex-wrap gap-1">
      {stats.map((s) => (
        <span key={s} className="text-[10px] px-1.5 py-0.5 rounded bg-stone-800/80 text-stone-300">{s}</span>
      ))}
    </div>
  );
}

export function Blacksmith({ recipes, gold, inventory, onCraft }: BlacksmithProps) {
  return (
    <div className="space-y-4">
      {/* NPC banner */}
      <div className="flex items-center gap-3 rounded-xl border border-stone-700 bg-gradient-to-r from-stone-900 to-stone-800/50 p-4">
        <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-orange-700/40 to-stone-700/40 border border-orange-500/40 flex items-center justify-center">
          <GameIcon name="Hammer" size={26} className="text-orange-300" />
        </div>
        <div>
          <h3 className="font-semibold text-stone-100">Blacksmith</h3>
          <p className="text-xs text-stone-400">Forge weapons and armor from your gathered materials.</p>
        </div>
      </div>

      {recipes.length === 0 ? (
        <div className="text-center py-12 text-stone-500 text-sm">No recipes available.</div>
      ) : (
        <div className="grid md:grid-cols-2 gap-3">
          {recipes.map((recipe) => {
            const item = recipe.result_item;
            if (!item) return null;
            const c = RARITY_COLOR[item.rarity];
            const materials = recipe.materials ?? [];
            const hasAllMaterials = materials.every((m) => (inventory[m.material_item_id] ?? 0) >= m.quantity);
            const hasGold = gold >= recipe.gold_cost;
            const canCraft = hasAllMaterials && hasGold;

            return (
              <div key={recipe.id} className={`rounded-xl border ${c.border} ${c.bg} overflow-hidden`}>
                <div className="flex items-center gap-3 p-3 border-b border-stone-800/60">
                  <div className="h-11 w-11 rounded-lg bg-stone-950 border border-stone-700 flex items-center justify-center">
                    <GameIcon name={item.icon} size={22} className={c.text} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className={`font-semibold ${c.text} truncate`}>{item.name}</div>
                    <div className={`text-[10px] uppercase ${c.text}`}>{item.rarity}</div>
                  </div>
                </div>

                <div className="p-3 space-y-2">
                  <RecipeStats recipe={recipe} />

                  <div className="space-y-1">
                    <div className="text-[10px] uppercase tracking-wide text-stone-500 font-semibold">Materials</div>
                    {materials.map((m) => {
                      const have = inventory[m.material_item_id] ?? 0;
                      const enough = have >= m.quantity;
                      const mat = m.material_item;
                      return (
                        <div key={m.id} className="flex items-center justify-between text-xs">
                          <span className="flex items-center gap-1.5 text-stone-300">
                            <GameIcon name={mat?.icon ?? 'Package'} size={12} className="text-stone-500" />
                            {mat?.name ?? 'Unknown'}
                          </span>
                          <span className={`tabular-nums ${enough ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {have}/{m.quantity}
                          </span>
                        </div>
                      );
                    })}
                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="flex items-center gap-1.5 text-stone-300">
                        <GameIcon name="Coins" size={12} className="text-amber-400" /> Gold
                      </span>
                      <span className={`tabular-nums ${hasGold ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {gold.toLocaleString()}/{recipe.gold_cost.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => onCraft(recipe)}
                    disabled={!canCraft}
                    className={`w-full py-2 rounded-lg font-semibold text-sm transition-all ${
                      canCraft
                        ? 'bg-orange-700 hover:bg-orange-600 text-orange-50 shadow-lg shadow-orange-500/20'
                        : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                    }`}
                  >
                    Forge
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
