import { useState } from 'react';
import { GameIcon } from './GameIcon';
import { InventoryPanel } from './InventoryPanel';
import {
  RARITY_COLOR,
  SLOT_ICON,
  SLOT_LABEL,
  type EquipmentEntry,
  type EquipmentSlot,
  type Item,
} from '../lib/types';

interface EquipmentPanelProps {
  equipment: EquipmentEntry[];
  inventory: { id: string; quantity: number; item: Item }[];
  gold: number;
  stats: { attack: number; defense: number; maxHp: number; maxMp: number; critChance: number; luck: number };
  baseStats: { attack: number; defense: number; maxHp: number; maxMp: number; critChance: number; luck: number };
  onEquip: (item: Item) => void;
  onUnequip: (slot: EquipmentSlot) => void;
  onSell: (item: Item, qty: number) => void;
  onUse: (item: Item) => void;
}

function StatRow({ label, value, bonus, icon }: { label: string; value: number; bonus: number; icon: string }) {
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-stone-800/60 last:border-0">
      <span className="text-xs text-stone-400 flex items-center gap-1.5">
        <GameIcon name={icon} size={13} className="text-stone-500" />{label}
      </span>
      <span className="text-sm text-stone-200 tabular-nums">
        {value}
        {bonus > 0 && <span className="text-emerald-400 text-xs ml-1.5">+{bonus}</span>}
      </span>
    </div>
  );
}

export function EquipmentPanel({
  equipment, inventory, gold: _gold, stats, baseStats, onEquip, onUnequip, onSell, onUse,
}: EquipmentPanelProps) {
  const [selectedSlot, setSelectedSlot] = useState<EquipmentSlot | null>(null);
  void _gold;
  const getEntry = (slot: EquipmentSlot) => equipment.find((e) => e.slot === slot);

  return (
    <div className="grid lg:grid-cols-2 gap-4">
      {/* Equipment layout */}
      <div className="rounded-xl border border-stone-800 bg-stone-900/70 p-4">
        <h3 className="text-sm font-semibold text-stone-200 mb-3 flex items-center gap-2">
          <GameIcon name="ShieldHalf" size={16} className="text-amber-400" /> Equipped Gear
        </h3>

        {/* Character silhouette layout */}
        <div className="grid grid-cols-3 gap-2 max-w-sm mx-auto">
          <div />
          <SlotButton entry={getEntry('helmet')} slot="helmet" selected={selectedSlot === 'helmet'} onClick={() => setSelectedSlot('helmet')} onUnequip={onUnequip} />
          <div />
          <SlotButton entry={getEntry('weapon')} slot="weapon" selected={selectedSlot === 'weapon'} onClick={() => setSelectedSlot('weapon')} onUnequip={onUnequip} />
          <SlotButton entry={getEntry('armor')} slot="armor" selected={selectedSlot === 'armor'} onClick={() => setSelectedSlot('armor')} onUnequip={onUnequip} />
          <SlotButton entry={getEntry('necklace')} slot="necklace" selected={selectedSlot === 'necklace'} onClick={() => setSelectedSlot('necklace')} onUnequip={onUnequip} />
          <SlotButton entry={getEntry('gloves')} slot="gloves" selected={selectedSlot === 'gloves'} onClick={() => setSelectedSlot('gloves')} onUnequip={onUnequip} />
          <SlotButton entry={getEntry('ring1')} slot="ring1" selected={selectedSlot === 'ring1'} onClick={() => setSelectedSlot('ring1')} onUnequip={onUnequip} />
          <SlotButton entry={getEntry('ring2')} slot="ring2" selected={selectedSlot === 'ring2'} onClick={() => setSelectedSlot('ring2')} onUnequip={onUnequip} />
          <div />
          <SlotButton entry={getEntry('boots')} slot="boots" selected={selectedSlot === 'boots'} onClick={() => setSelectedSlot('boots')} onUnequip={onUnequip} />
          <div />
        </div>

        {/* Stats summary */}
        <div className="mt-5 pt-4 border-t border-stone-800">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-stone-500 mb-2">Combat Stats</h4>
          <StatRow label="Attack" value={stats.attack} bonus={stats.attack - baseStats.attack} icon="Swords" />
          <StatRow label="Defense" value={stats.defense} bonus={stats.defense - baseStats.defense} icon="Shield" />
          <StatRow label="Max HP" value={stats.maxHp} bonus={stats.maxHp - baseStats.maxHp} icon="Heart" />
          <StatRow label="Max MP" value={stats.maxMp} bonus={stats.maxMp - baseStats.maxMp} icon="Droplet" />
          <StatRow label="Crit Chance" value={stats.critChance} bonus={stats.critChance - baseStats.critChance} icon="Sparkles" />
          <StatRow label="Luck" value={stats.luck} bonus={stats.luck - baseStats.luck} icon="Clover" />
        </div>
      </div>

      {/* Inventory picker */}
      <div>
        <h3 className="text-sm font-semibold text-stone-200 mb-3 flex items-center gap-2">
          <GameIcon name="Backpack" size={16} className="text-amber-400" /> Inventory
        </h3>
        <InventoryPanel
          inventory={inventory}
          onEquip={(item) => { onEquip(item); if (item.slot) setSelectedSlot(item.slot as EquipmentSlot); }}
          onSell={onSell}
          onUse={onUse}
        />
      </div>
    </div>
  );
}

function SlotButton({
  entry,
  slot,
  selected,
  onClick,
  onUnequip,
}: {
  entry?: EquipmentEntry;
  slot: EquipmentSlot;
  selected: boolean;
  onClick: () => void;
  onUnequip: (slot: EquipmentSlot) => void;
}) {
  const item = entry?.item;
  const c = item ? RARITY_COLOR[item.rarity] : null;
  return (
    <div className="relative">
      <button
        onClick={onClick}
        className={`w-full aspect-square rounded-lg border ${
          item ? `${c!.border} ${c!.bg}` : 'border-stone-700 bg-stone-950/50 hover:border-stone-600'
        } ${selected ? 'ring-2 ring-amber-400/70' : ''} flex flex-col items-center justify-center transition-all hover:scale-105`}
      >
        {item ? (
          <GameIcon name={item.icon} size={24} className={c!.text} />
        ) : (
          <GameIcon name={SLOT_ICON[slot]} size={20} className="text-stone-600" />
        )}
      </button>
      <div className="text-[9px] text-center text-stone-500 mt-1 uppercase tracking-wide">{SLOT_LABEL[slot]}</div>
      {item && (
        <button
          onClick={(e) => { e.stopPropagation(); onUnequip(slot); }}
          className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-stone-900 border border-stone-700 hover:bg-rose-900 hover:border-rose-600 flex items-center justify-center"
          title="Unequip"
        >
          <GameIcon name="X" size={11} className="text-stone-400" />
        </button>
      )}
    </div>
  );
}
