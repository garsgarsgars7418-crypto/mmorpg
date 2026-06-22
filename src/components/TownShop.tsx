import { useState } from 'react';
import { ItemCard } from './ItemCard';
import { GameIcon } from './GameIcon';
import { RARITY_COLOR, type Item } from '../lib/types';

interface ShopProps {
  shopItems: Item[];
  gold: number;
  onBuy: (item: Item, qty: number) => void;
}

type Tab = 'consumables' | 'weapons' | 'armor' | 'accessories';

const TABS: { key: Tab; label: string; icon: string }[] = [
  { key: 'consumables', label: 'Consumables', icon: 'FlaskConical' },
  { key: 'weapons', label: 'Weapons', icon: 'Bow' },
  { key: 'armor', label: 'Armor', icon: 'Shield' },
  { key: 'accessories', label: 'Accessories', icon: 'Circle' },
];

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

export function TownShop({ shopItems, gold, onBuy }: ShopProps) {
  const [tab, setTab] = useState<Tab>('consumables');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [qty, setQty] = useState(1);

  const forTab = (t: Tab): Item[] => {
    if (t === 'consumables') return shopItems.filter((i) => i.category === 'consumable');
    if (t === 'weapons') return shopItems.filter((i) => i.category === 'weapon');
    if (t === 'armor') return shopItems.filter((i) => i.category === 'armor');
    return shopItems.filter((i) => i.category === 'accessory');
  };

  const list = forTab(tab).sort((a, b) => a.price - b.price);
  const selected = list.find((i) => i.id === selectedId) ?? null;
  const total = (selected?.price ?? 0) * qty;
  const canAfford = gold >= total;

  const buy = () => {
    if (!selected) return;
    onBuy(selected, qty);
    setQty(1);
  };

  const selectTab = (t: Tab) => {
    setTab(t);
    setSelectedId(null);
    setQty(1);
  };

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl bg-stone-900/70 border border-stone-800 w-full overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => selectTab(t.key)}
            className={`flex-1 min-w-[110px] flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm transition-all ${
              tab === t.key
                ? 'bg-amber-900/40 text-amber-200 border border-amber-600/50 shadow-amber-500/10 shadow-lg'
                : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800/60'
            }`}
          >
            <GameIcon name={t.icon} size={15} />
            <span className="font-medium whitespace-nowrap">{t.label}</span>
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Item grid */}
        <div className="lg:col-span-2">
          {list.length === 0 ? (
            <div className="text-stone-500 text-sm py-8 text-center">No items here.</div>
          ) : (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
              {list.map((item) => (
                <ItemCard
                  key={item.id}
                  item={item}
                  selected={selectedId === item.id}
                  onClick={() => { setSelectedId(item.id); setQty(1); }}
                  footer={
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-amber-300">
                        <GameIcon name="Coins" size={13} />
                        <span className="text-xs font-semibold">{item.price}</span>
                      </div>
                      <span className={`text-[10px] uppercase ${RARITY_COLOR[item.rarity].text}`}>{item.rarity}</span>
                    </div>
                  }
                />
              ))}
            </div>
          )}
        </div>

        {/* Buy panel */}
        <div className="lg:sticky lg:top-28 self-start">
          <div className="rounded-xl border border-stone-800 bg-stone-900/70 p-4">
            {selected ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-lg bg-stone-950 border border-stone-700 flex items-center justify-center">
                    <GameIcon name={selected.icon} size={24} className={RARITY_COLOR[selected.rarity].text} />
                  </div>
                  <div className="min-w-0">
                    <div className={`font-semibold ${RARITY_COLOR[selected.rarity].text}`}>{selected.name}</div>
                    <div className={`text-[10px] uppercase tracking-wide ${RARITY_COLOR[selected.rarity].text}`}>{selected.rarity}</div>
                  </div>
                </div>
                <p className="text-xs text-stone-300 leading-relaxed">{selected.description}</p>
                <ItemStats item={selected} />

                <div className="flex items-center justify-between pt-2 border-t border-stone-800">
                  <div className="text-xs text-stone-400">Quantity</div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-6 w-6 rounded border border-stone-700 hover:bg-stone-800 text-stone-300">−</button>
                    <span className="w-6 text-center text-sm text-stone-100 tabular-nums">{qty}</span>
                    <button onClick={() => setQty((q) => Math.min(99, q + 1))} className="h-6 w-6 rounded border border-stone-700 hover:bg-stone-800 text-stone-300">+</button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-stone-400">Total</span>
                  <span className={`font-bold ${canAfford ? 'text-amber-300' : 'text-rose-400'}`}>
                    {total.toLocaleString()} gold
                  </span>
                </div>

                <button
                  onClick={buy}
                  disabled={!canAfford}
                  className={`w-full py-2 rounded-lg font-semibold text-sm transition-all ${
                    canAfford
                      ? 'bg-amber-600 hover:bg-amber-500 text-stone-950 shadow-lg shadow-amber-500/20'
                      : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                  }`}
                >
                  Buy
                </button>
              </div>
            ) : (
              <div className="text-center py-10 text-stone-500 text-sm">
                <GameIcon name="ShoppingBag" size={32} className="mx-auto mb-3 opacity-50" />
                <p>Select an item to view details.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
