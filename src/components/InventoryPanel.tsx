import { useState } from 'react';
import { ItemCard } from './ItemCard';
import { GameIcon } from './GameIcon';
import { RARITY_COLOR, SLOT_LABEL, type Item } from '../lib/types';

interface InventoryPanelProps {
  inventory: { id: string; quantity: number; item: Item }[];
  onSell: (item: Item, qty: number) => void;
  onEquip: (item: Item) => void;
  onUse: (item: Item) => void;
}

function ItemStats({ item }: { item: Item }) {
  const stats: string[] = [];
  if (item.attack) stats.push(`+${item.attack} ATK`);
  if (item.defense) stats.push(`+${item.defense} DEF`);
  if (item.max_hp) stats.push(`+${item.max_hp} HP`);
  if (item.max_mp) stats.push(`+${item.max_mp} MP`);
  if (item.crit_chance) stats.push(`+${item.crit_chance}% Crit`);
  if (item.luck) stats.push(`+${item.luck} Luck`);
  if (item.heal_hp) stats.push(`Heals ${item.heal_hp} HP`);
  if (item.heal_mp) stats.push(`+${item.heal_mp} MP`);
  if (item.cures_poison) stats.push('Cures Poison');
  if (item.revives) stats.push('Revives');
  if (!stats.length) return null;
  return (
    <div className="flex flex-wrap gap-1">
      {stats.map((s) => (
        <span key={s} className="text-[10px] px-1.5 py-0.5 rounded bg-stone-800/80 text-stone-300">{s}</span>
      ))}
    </div>
  );
}

const CATEGORY_LABEL: Record<string, string> = {
  consumable: 'Consumables',
  weapon: 'Weapons',
  armor: 'Armor',
  accessory: 'Accessories',
  material: 'Materials',
  fragment: 'Fragments',
  gem: 'Gems',
  skill_book: 'Skill Books',
  pet: 'Pets',
  mount: 'Mounts',
};

const CATEGORY_ORDER = ['consumable', 'weapon', 'armor', 'accessory', 'material', 'fragment', 'gem', 'skill_book', 'pet', 'mount'];

export function InventoryPanel({ inventory, onSell, onEquip, onUse }: InventoryPanelProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const flatten = inventory.filter((e) => e.item).map((e) => ({ ...e, item: e.item as Item }));
  const byCategory: Record<string, Item[]> = {};
  for (const e of flatten) {
    if (!byCategory[e.item.category]) byCategory[e.item.category] = [];
    byCategory[e.item.category].push(e.item);
  }
  const selected = flatten.find((e) => e.item.id === selectedId);
  const sellValue = selected ? Math.floor(selected.item.price / 2) : 0;
  const canEquip = selected?.item.slot;
  const canUse = selected?.item.category === 'consumable';
  const canSell = selected?.item.sellable && selected.item.price > 0;

  return (
    <div className="grid lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2 space-y-4">
        {CATEGORY_ORDER.filter((c) => byCategory[c]?.length).map((cat) => (
          <div key={cat}>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-stone-500 mb-2 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500/60" />
              {CATEGORY_LABEL[cat]}
            </h4>
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-2">
              {byCategory[cat].map((item) => {
                const entry = flatten.find((e) => e.item.id === item.id)!;
                return (
                  <ItemCard
                    key={item.id}
                    item={item}
                    quantity={entry.quantity}
                    compact
                    selected={selectedId === item.id}
                    onClick={() => setSelectedId(item.id)}
                  />
                );
              })}
            </div>
          </div>
        ))}
        {flatten.length === 0 && (
          <div className="text-center py-12 text-stone-500 text-sm">
            <GameIcon name="PackageOpen" size={32} className="mx-auto mb-3 opacity-50" />
            <p>Inventory is empty.</p>
          </div>
        )}
      </div>

      {/* Action panel */}
      <div className="lg:sticky lg:top-28 self-start">
        <div className="rounded-xl border border-stone-800 bg-stone-900/70 p-4">
          {selected ? (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-stone-950 border border-stone-700 flex items-center justify-center">
                  <GameIcon name={selected.item.icon} size={24} className={RARITY_COLOR[selected.item.rarity].text} />
                </div>
                <div>
                  <div className={`font-semibold ${RARITY_COLOR[selected.item.rarity].text}`}>{selected.item.name}</div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] uppercase tracking-wide ${RARITY_COLOR[selected.item.rarity].text}`}>{selected.item.rarity}</span>
                    {selected.item.slot && (
                      <span className="text-[10px] text-stone-500">· {SLOT_LABEL[selected.item.slot as keyof typeof SLOT_LABEL] ?? selected.item.slot}</span>
                    )}
                  </div>
                </div>
              </div>
              <p className="text-xs text-stone-300 leading-relaxed">{selected.item.description}</p>
              <ItemStats item={selected.item} />
              <div className="text-[11px] text-stone-500">Owned: {selected.quantity}</div>

              <div className="grid grid-cols-1 gap-2 pt-2 border-t border-stone-800">
                {canUse && (
                  <button onClick={() => onUse(selected.item)} className="w-full py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-emerald-50 text-sm font-semibold">Use</button>
                )}
                {canEquip && (
                  <button onClick={() => onEquip(selected.item)} className="w-full py-2 rounded-lg bg-sky-700 hover:bg-sky-600 text-sky-50 text-sm font-semibold">Equip</button>
                )}
                {canSell && (
                  <button onClick={() => onSell(selected.item, 1)} className="w-full py-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-sm font-semibold flex items-center justify-center gap-1.5">
                    <GameIcon name="Coins" size={14} className="text-amber-300" /> Sell ({sellValue}g)
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-10 text-stone-500 text-sm">
              <GameIcon name="Hand" size={32} className="mx-auto mb-3 opacity-50" />
              <p>Select an item.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
