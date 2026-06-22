export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export type ItemCategory =
  | 'consumable'
  | 'weapon'
  | 'armor'
  | 'accessory'
  | 'material'
  | 'fragment'
  | 'gem'
  | 'skill_book'
  | 'pet'
  | 'mount';

export type EquipmentSlot =
  | 'weapon'
  | 'helmet'
  | 'armor'
  | 'gloves'
  | 'boots'
  | 'ring1'
  | 'ring2'
  | 'necklace';

export interface Item {
  id: string;
  name: string;
  description: string;
  category: ItemCategory;
  rarity: Rarity;
  slot?: string | null;
  price: number;
  sellable: boolean;
  attack?: number;
  defense?: number;
  max_hp?: number;
  max_mp?: number;
  crit_chance?: number;
  luck?: number;
  heal_hp?: number;
  heal_mp?: number;
  cures_poison?: boolean;
  revives?: boolean;
  icon: string;
}

export interface Monster {
  id: string;
  name: string;
  level: number;
  max_hp: number;
  xp_reward: number;
  gold_min: number;
  gold_max: number;
  icon: string;
  is_boss: boolean;
}

export interface MonsterDrop {
  id: string;
  monster_id: string;
  item_id: string;
  drop_chance: number;
  quantity_min: number;
  quantity_max: number;
  rarity: Rarity;
  item?: Item;
}

export interface Recipe {
  id: string;
  result_item_id: string;
  gold_cost: number;
  npc_name: string;
  result_item?: Item;
  materials?: RecipeMaterial[];
}

export interface RecipeMaterial {
  id: string;
  recipe_id: string;
  material_item_id: string;
  quantity: number;
  material_item?: Item;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  npc_name: string;
  quest_type: 'kill' | 'collection' | 'boss';
  target_monster_id?: string | null;
  target_item_id?: string | null;
  required_count: number;
  reward_gold: number;
  reward_xp: number;
  reward_item_id?: string | null;
  reward_item_qty: number;
  is_boss_quest: boolean;
  target_monster?: Monster;
  target_item?: Item;
  reward_item?: Item;
}

export interface Character {
  id: string;
  name: string;
  gold: number;
  level: number;
  xp: number;
  xp_to_next: number;
  max_hp: number;
  current_hp: number;
  max_mp: number;
  current_mp: number;
  base_attack: number;
  base_defense: number;
  base_crit_chance: number;
  base_luck: number;
  is_dead: boolean;
}

export interface InventoryEntry {
  id: string;
  character_id: string;
  item_id: string;
  quantity: number;
  item?: Item;
}

export interface EquipmentEntry {
  id: string;
  character_id: string;
  slot: EquipmentSlot;
  item_id?: string | null;
  item?: Item | null;
}

export interface QuestProgress {
  id: string;
  character_id: string;
  quest_id: string;
  current_count: number;
  status: 'active' | 'completed' | 'claimed';
  accepted_at: string;
  quest?: Quest;
}

export interface LootLogEntry {
  id: string;
  character_id: string;
  item_id: string;
  item_name: string;
  rarity: Rarity;
  quantity: number;
  source: string;
  created_at: string;
}

export const RARITY_ORDER: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary'];

export const RARITY_LABEL: Record<Rarity, string> = {
  common: 'Common',
  uncommon: 'Uncommon',
  rare: 'Rare',
  epic: 'Epic',
  legendary: 'Legendary',
};

export const RARITY_COLOR: Record<Rarity, { text: string; border: string; bg: string; glow: string }> = {
  common: { text: 'text-stone-300', border: 'border-stone-600', bg: 'bg-stone-800/40', glow: 'shadow-none' },
  uncommon: { text: 'text-emerald-300', border: 'border-emerald-600/60', bg: 'bg-emerald-900/20', glow: 'shadow-emerald-500/10' },
  rare: { text: 'text-sky-300', border: 'border-sky-500/60', bg: 'bg-sky-900/20', glow: 'shadow-sky-500/20' },
  epic: { text: 'text-fuchsia-300', border: 'border-fuchsia-500/60', bg: 'bg-fuchsia-900/20', glow: 'shadow-fuchsia-500/30' },
  legendary: { text: 'text-amber-300', border: 'border-amber-400/70', bg: 'bg-amber-900/20', glow: 'shadow-amber-500/40' },
};

export const SLOT_LABEL: Record<EquipmentSlot, string> = {
  weapon: 'Weapon',
  helmet: 'Helmet',
  armor: 'Armor',
  gloves: 'Gloves',
  boots: 'Boots',
  ring1: 'Ring I',
  ring2: 'Ring II',
  necklace: 'Necklace',
};

export const SLOT_ICON: Record<EquipmentSlot, string> = {
  weapon: 'Bow',
  helmet: 'HardHat',
  armor: 'Shield',
  gloves: 'Mitten',
  boots: 'Footprints',
  ring1: 'Circle',
  ring2: 'Circle',
  necklace: 'Medal',
};
