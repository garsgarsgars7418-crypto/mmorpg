import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from './supabase';
import type {
  Character,
  InventoryEntry,
  EquipmentEntry,
  QuestProgress,
  Item,
  Monster,
  MonsterDrop,
  Quest,
  Recipe,
  LootLogEntry,
  EquipmentSlot,
  Rarity,
} from './types';

export interface DerivedStats {
  attack: number;
  defense: number;
  maxHp: number;
  maxMp: number;
  critChance: number;
  luck: number;
}

export interface DroppedLoot {
  item: Item;
  quantity: number;
  rarity: Rarity;
}

export interface CombatResult {
  monsterId: string;
  monsterName: string;
  goldGained: number;
  xpGained: number;
  levelUp?: boolean;
  loot: DroppedLoot[];
  slain: boolean;
  playerDied?: boolean;
}

const SINGLETON_CHARACTER_ID = 'character';

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function useGame() {
  const [character, setCharacter] = useState<Character | null>(null);
  const [inventory, setInventory] = useState<InventoryEntry[]>([]);
  const [equipment, setEquipment] = useState<EquipmentEntry[]>([]);
  const [quests, setQuests] = useState<Quest[]>([]);
  const [questProgress, setQuestProgress] = useState<QuestProgress[]>([]);
  const [lootLog, setLootLog] = useState<LootLogEntry[]>([]);
  const [itemsMap, setItemsMap] = useState<Record<string, Item>>({});
  const [monsters, setMonsters] = useState<Monster[]>([]);
  const [dropsMap, setDropsMap] = useState<Record<string, MonsterDrop[]>>({});
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<CombatResult | null>(null);
  const initialized = useRef(false);

  // ---- Load static catalog (items, monsters, recipes, quests) ----
  const loadCatalog = useCallback(async () => {
    const [
      { data: itemsData, error: itemsErr },
      { data: monstersData, error: monstersErr },
      { data: dropsData, error: dropsErr },
      { data: recipesData, error: recipesErr },
      { data: questsData, error: questsErr },
    ] = await Promise.all([
      supabase.from('items').select('*'),
      supabase.from('monsters').select('*'),
      supabase.from('monster_drops').select('*, item:items(*)'),
      supabase.from('recipes').select('*, result_item:items!result_item_id(*), recipe_materials(*, material_item:items!material_item_id(*))'),
      supabase.from('quests').select('*, target_monster:monsters(*), target_item:items!target_item_id(*), reward_item:items!reward_item_id(*)'),
    ]);

    if (itemsErr || monstersErr || dropsErr || recipesErr || questsErr) {
      setError('Failed to load game data.');
      return null;
    }

    const iMap: Record<string, Item> = {};
    (itemsData as Item[]).forEach((i) => { iMap[i.id] = i; });
    setItemsMap(iMap);
    setMonsters(monstersData as Monster[]);

    const dMap: Record<string, MonsterDrop[]> = {};
    (dropsData as MonsterDrop[]).forEach((d) => {
      if (!dMap[d.monster_id]) dMap[d.monster_id] = [];
      dMap[d.monster_id].push(d);
    });
    setDropsMap(dMap);

    setRecipes(recipesData as Recipe[]);
    setQuests(questsData as Quest[]);
    return { iMap, monsters: monstersData as Monster[], dMap };
  }, []);

  // ---- Load player state ----
  const loadPlayer = useCallback(async () => {
    const { data: charData, error: charErr } = await supabase
      .from('character')
      .select('*')
      .limit(1)
      .maybeSingle();
    if (charErr || !charData) {
      setError('Failed to load character.');
      return null;
    }
    const char = charData as Character;

    const [invRes, equipRes, qpRes, logRes] = await Promise.all([
      supabase.from('inventory').select('*, item:items(*)').eq('character_id', char.id),
      supabase.from('equipment').select('*, item:items(*)').eq('character_id', char.id),
      supabase.from('quest_progress').select('*, quest:quests(*, target_monster:monsters(*), target_item:items!target_item_id(*), reward_item:items!reward_item_id(*))').eq('character_id', char.id),
      supabase.from('loot_log').select('*').eq('character_id', char.id).order('created_at', { ascending: false }).limit(40),
    ]);

    if (invRes.error || equipRes.error || qpRes.error || logRes.error) {
      setError('Failed to load player state.');
      return null;
    }

    setCharacter(char);
    setInventory((invRes.data as InventoryEntry[]) || []);
    setEquipment((equipRes.data as EquipmentEntry[]) || []);
    setQuestProgress((qpRes.data as QuestProgress[]) || []);
    setLootLog((logRes.data as LootLogEntry[]) || []);
    return char;
  }, []);

  const init = useCallback(async () => {
    setLoading(true);
    const catalog = await loadCatalog();
    if (!catalog) { setLoading(false); return; }
    await loadPlayer();
    setLoading(false);
  }, [loadCatalog, loadPlayer]);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    init();
  }, [init]);

  // ---- Derived stats from equipment ----
  const derivedStats: DerivedStats = (() => {
    if (!character) return { attack: 0, defense: 0, maxHp: 0, maxMp: 0, critChance: 0, luck: 0 };
    let attack = character.base_attack;
    let defense = character.base_defense;
    let maxHp = character.max_hp;
    let maxMp = character.max_mp;
    let crit = character.base_crit_chance;
    let luck = character.base_luck;
    for (const e of equipment) {
      if (!e.item) continue;
      attack += e.item.attack ?? 0;
      defense += e.item.defense ?? 0;
      maxHp += e.item.max_hp ?? 0;
      maxMp += e.item.max_mp ?? 0;
      crit += e.item.crit_chance ?? 0;
      luck += e.item.luck ?? 0;
    }
    return { attack, defense, maxHp, maxMp, critChance: crit, luck };
  })();

  // ---- Inventory helpers ----
  const itemCount = useCallback(
    (itemId: string) => inventory.find((i) => i.item_id === itemId)?.quantity ?? 0,
    [inventory],
  );

  const refreshInventory = useCallback(async (charId: string) => {
    const { data } = await supabase
      .from('inventory')
      .select('*, item:items(*)')
      .eq('character_id', charId);
    if (data) setInventory(data as InventoryEntry[]);
  }, []);

  const refreshEquipment = useCallback(async (charId: string) => {
    const { data } = await supabase
      .from('equipment')
      .select('*, item:items(*)')
      .eq('character_id', charId);
    if (data) setEquipment(data as EquipmentEntry[]);
  }, []);

  const refreshCharacter = useCallback(async () => {
    const { data } = await supabase.from('character').select('*').limit(1).maybeSingle();
    if (data) setCharacter(data as Character);
  }, []);

  const refreshQuestProgress = useCallback(async (charId: string) => {
    const { data } = await supabase
      .from('quest_progress')
      .select('*, quest:quests(*, target_monster:monsters(*), target_item:items!target_item_id(*), reward_item:items!reward_item_id(*))')
      .eq('character_id', charId);
    if (data) setQuestProgress(data as QuestProgress[]);
  }, []);

  const refreshLootLog = useCallback(async (charId: string) => {
    const { data } = await supabase
      .from('loot_log')
      .select('*')
      .eq('character_id', charId)
      .order('created_at', { ascending: false })
      .limit(40);
    if (data) setLootLog(data as LootLogEntry[]);
  }, []);

  // ---- Add or update inventory item ----
  const addInventory = useCallback(
    async (charId: string, itemId: string, qty: number) => {
      if (qty <= 0) return;
      const { data: existing } = await supabase
        .from('inventory')
        .select('*')
        .eq('character_id', charId)
        .eq('item_id', itemId)
        .maybeSingle();
      if (existing) {
        const newQty = existing.quantity + qty;
        await supabase.from('inventory').update({ quantity: newQty }).eq('id', existing.id);
      } else {
        await supabase.from('inventory').insert({ character_id: charId, item_id: itemId, quantity: qty });
      }
      await refreshInventory(charId);
    },
    [refreshInventory],
  );

  // ---- Remove inventory (returns true if successful) ----
  const removeInventory = useCallback(
    async (charId: string, itemId: string, qty: number): Promise<boolean> => {
      const { data: existing } = await supabase
        .from('inventory')
        .select('*')
        .eq('character_id', charId)
        .eq('item_id', itemId)
        .maybeSingle();
      if (!existing || existing.quantity < qty) return false;
      if (existing.quantity === qty) {
        await supabase.from('inventory').delete().eq('id', existing.id);
      } else {
        await supabase.from('inventory').update({ quantity: existing.quantity - qty }).eq('id', existing.id);
      }
      await refreshInventory(charId);
      return true;
    },
    [refreshInventory],
  );

  // ---- Spend gold (returns true if enough gold) ----
  const spendGold = useCallback(
    async (amount: number): Promise<boolean> => {
      if (!character) return false;
      if (character.gold < amount) return false;
      const newGold = character.gold - amount;
      const { error: err } = await supabase
        .from('character')
        .update({ gold: newGold })
        .eq('id', character.id);
      if (err) return false;
      await refreshCharacter();
      return true;
    },
    [character, refreshCharacter],
  );

  // ---- BUY item from shop ----
  const buyItem = useCallback(
    async (item: Item, qty: number = 1): Promise<{ ok: boolean; message: string }> => {
      if (!character) return { ok: false, message: 'No character.' };
      if (item.price <= 0) return { ok: false, message: 'Not for sale.' };
      const total = item.price * qty;
      if (character.gold < total) return { ok: false, message: 'Not enough gold.' };
      const spent = await spendGold(total);
      if (!spent) return { ok: false, message: 'Failed to spend gold.' };
      await addInventory(character.id, item.id, qty);
      return { ok: true, message: `Bought ${qty}× ${item.name}.` };
    },
    [character, spendGold, addInventory],
  );

  // ---- SELL item (half price) ----
  const sellItem = useCallback(
    async (item: Item, qty: number = 1): Promise<{ ok: boolean; message: string }> => {
      if (!character) return { ok: false, message: 'No character.' };
      if (!item.sellable) return { ok: false, message: 'Cannot sell this item.' };
      const ok = await removeInventory(character.id, item.id, qty);
      if (!ok) return { ok: false, message: 'Not enough to sell.' };
      const sellValue = Math.floor(item.price / 2) * qty;
      const { error } = await supabase
        .from('character')
        .update({ gold: character.gold + sellValue })
        .eq('id', character.id);
      if (error) return { ok: false, message: 'Failed to credit gold.' };
      await refreshCharacter();
      return { ok: true, message: `Sold ${qty}× ${item.name} for ${sellValue} gold.` };
    },
    [character, removeInventory, refreshCharacter],
  );

  // ---- EQUIP item from inventory ----
  const equipItem = useCallback(
    async (item: Item): Promise<{ ok: boolean; message: string }> => {
      if (!character) return { ok: false, message: 'No character.' };
      if (!item.slot) return { ok: false, message: 'This item cannot be equipped.' };
      // Normalize ring slot: if ring1 occupied, use ring2
      let slot = item.slot as EquipmentSlot;
      if (item.slot === 'ring') {
        const r1 = equipment.find((e) => e.slot === 'ring1');
        const r2 = equipment.find((e) => e.slot === 'ring2');
        if (!r1?.item_id) slot = 'ring1';
        else if (!r2?.item_id) slot = 'ring2';
        else slot = 'ring1'; // both occupied — replace ring1
      }
      // Find current equipped item in slot
      const current = equipment.find((e) => e.slot === slot);
      const previousItemId = current?.item_id ?? null;

      // Remove the item being equipped from inventory
      const removed = await removeInventory(character.id, item.id, 1);
      if (!removed) return { ok: false, message: 'Item not in inventory.' };

      // If something was equipped there, add it back to inventory
      if (previousItemId) {
        await addInventory(character.id, previousItemId, 1);
      }

      // Update equipment slot
      const slotEntry = equipment.find((e) => e.slot === slot);
      if (slotEntry) {
        await supabase.from('equipment').update({ item_id: item.id }).eq('id', slotEntry.id);
      }
      await refreshEquipment(character.id);
      return { ok: true, message: `Equipped ${item.name}.` };
    },
    [character, equipment, removeInventory, addInventory, refreshEquipment],
  );

  // ---- UNEQUIP item to inventory ----
  const unequipItem = useCallback(
    async (slot: EquipmentSlot): Promise<{ ok: boolean; message: string }> => {
      if (!character) return { ok: false, message: 'No character.' };
      const entry = equipment.find((e) => e.slot === slot);
      if (!entry?.item_id) return { ok: false, message: 'Nothing equipped there.' };
      const itemId = entry.item_id;
      await supabase.from('equipment').update({ item_id: null }).eq('id', entry.id);
      await addInventory(character.id, itemId, 1);
      await refreshEquipment(character.id);
      return { ok: true, message: 'Unequipped.' };
    },
    [character, equipment, addInventory, refreshEquipment],
  );

  // ---- USE consumable ----
  const useConsumable = useCallback(
    async (item: Item): Promise<{ ok: boolean; message: string }> => {
      if (!character) return { ok: false, message: 'No character.' };
      if (item.category !== 'consumable') return { ok: false, message: 'Not a consumable.' };
      if (item.revives && !character.is_dead) return { ok: false, message: 'You are not dead.' };
      if (!item.revives && character.is_dead) return { ok: false, message: 'You are dead. Use a Revive Scroll.' };

      const ok = await removeInventory(character.id, item.id, 1);
      if (!ok) return { ok: false, message: 'None left.' };

      let newHp = character.current_hp;
      let newMp = character.current_mp;
      let dead = character.is_dead;
      if (item.heal_hp) newHp = Math.min(derivedStats.maxHp, newHp + item.heal_hp);
      if (item.heal_mp) newMp = Math.min(derivedStats.maxMp, newMp + item.heal_mp);
      if (item.revives) { dead = false; newHp = Math.max(1, Math.floor(character.max_hp / 2)); }

      await supabase
        .from('character')
        .update({ current_hp: newHp, current_mp: newMp, is_dead: dead })
        .eq('id', character.id);
      await refreshCharacter();
      return { ok: true, message: `Used ${item.name}.` };
    },
    [character, derivedStats.maxHp, derivedStats.maxMp, removeInventory, refreshCharacter],
  );

  // ---- CRAFT item at Blacksmith ----
  const craftItem = useCallback(
    async (recipe: Recipe): Promise<{ ok: boolean; message: string }> => {
      if (!character) return { ok: false, message: 'No character.' };
      if (character.gold < recipe.gold_cost) return { ok: false, message: 'Not enough gold.' };
      // Check materials
      for (const m of recipe.materials ?? []) {
        if (itemCount(m.material_item_id) < m.quantity) {
          return { ok: false, message: `Need ${m.quantity}× ${m.material_item?.name}.` };
        }
      }
      // Spend gold
      const spent = await spendGold(recipe.gold_cost);
      if (!spent) return { ok: false, message: 'Failed to spend gold.' };
      // Consume materials
      for (const m of recipe.materials ?? []) {
        await removeInventory(character.id, m.material_item_id, m.quantity);
      }
      // Add result
      await addInventory(character.id, recipe.result_item_id, 1);
      return { ok: true, message: `Crafted ${recipe.result_item?.name}.` };
    },
    [character, itemCount, spendGold, removeInventory, addInventory],
  );

  // ---- ACCEPT quest ----
  const acceptQuest = useCallback(
    async (quest: Quest): Promise<{ ok: boolean; message: string }> => {
      if (!character) return { ok: false, message: 'No character.' };
      const existing = questProgress.find((qp) => qp.quest_id === quest.id);
      if (existing) return { ok: false, message: 'Quest already accepted.' };
      await supabase.from('quest_progress').insert({
        character_id: character.id,
        quest_id: quest.id,
        current_count: 0,
        status: 'active',
      });
      await refreshQuestProgress(character.id);
      return { ok: true, message: `Accepted: ${quest.title}` };
    },
    [character, questProgress, refreshQuestProgress],
  );

  // ---- CLAIM quest reward ----
  const claimQuest = useCallback(
    async ( qp: QuestProgress): Promise<{ ok: boolean; message: string }> => {
      if (!character) return { ok: false, message: 'No character.' };
      if (qp.status !== 'completed') return { ok: false, message: 'Quest not complete.' };
      const q = qp.quest;
      if (!q) return { ok: false, message: 'Quest not found.' };

      // Add gold/xp
      let newXp = character.xp + q.reward_xp;
      let newXpNext = character.xp_to_next;
      let newLevel = character.level;
      let newMaxHp = character.max_hp;
      let newMaxMp = character.max_mp;
      let levelUp = false;
      while (newXp >= newXpNext) {
        newXp -= newXpNext;
        newLevel += 1;
        levelUp = true;
        newMaxHp += 25;
        newMaxMp += 15;
        newXpNext = Math.floor(newXpNext * 1.35);
      }

      await supabase
        .from('character')
        .update({
          gold: character.gold + q.reward_gold,
          xp: newXp,
          xp_to_next: newXpNext,
          level: newLevel,
          max_hp: newMaxHp,
          current_hp: newMaxHp,
          max_mp: newMaxMp,
          current_mp: newMaxMp,
        })
        .eq('id', character.id);
      await refreshCharacter();

      if (q.reward_item_id) {
        await addInventory(character.id, q.reward_item_id, q.reward_item_qty);
      }
      await supabase.from('quest_progress').update({ status: 'claimed' }).eq('id', qp.id);
      await refreshQuestProgress(character.id);
      return { ok: true, message: `Claimed ${q.title} rewards!${levelUp ? ' Level Up!' : ''}` };
    },
    [character, refreshCharacter, addInventory, refreshQuestProgress],
  );

  // ---- Roll loot from a monster drop table ----
  const rollLoot = useCallback(
    (monsterId: string, luck: number): DroppedLoot[] => {
      const drops = dropsMap[monsterId] ?? [];
      const results: DroppedLoot[] = [];
      const luckFactor = 1 + Math.min(luck, 100) / 200; // up to +50% chance
      for (const drop of drops) {
        const chance = Math.min(100, drop.drop_chance * luckFactor);
        const roll = Math.random() * 100;
        if (roll < chance) {
          const qty = randomBetween(drop.quantity_min, drop.quantity_max);
          const item = drop.item ?? itemsMap[drop.item_id];
          if (item) results.push({ item, quantity: qty, rarity: drop.rarity });
        }
      }
      return results;
    },
    [dropsMap, itemsMap],
  );

  // ---- Update quest progress for a kill or collection ----
  const updateQuestProgress = useCallback(
    async (charId: string, kind: 'kill' | 'collect', monsterId?: string, itemId?: string) => {
      const active = questProgress.filter((qp) => qp.status === 'active' && qp.quest);
      for (const qp of active) {
        const q = qp.quest!;
        let matched = false;
        if (kind === 'kill' && q.quest_type === 'kill' && q.target_monster_id === monsterId) matched = true;
        if (kind === 'kill' && q.quest_type === 'boss' && q.target_monster_id === monsterId) matched = true;
        if (kind === 'collect' && q.quest_type === 'collection' && q.target_item_id === itemId) matched = true;
        if (!matched) continue;
        const newCount = Math.min(q.required_count, qp.current_count + 1);
        const status = newCount >= q.required_count ? 'completed' : 'active';
        await supabase
          .from('quest_progress')
          .update({ current_count: newCount, status })
          .eq('id', qp.id);
      }
      await refreshQuestProgress(charId);
    },
    [questProgress, refreshQuestProgress],
  );

  // ---- COMBAT: fight a monster ----
  const fightMonster = useCallback(
    async (monster: Monster): Promise<{ ok: boolean; message: string }> => {
      if (!character) return { ok: false, message: 'No character.' };
      if (character.is_dead) return { ok: false, message: 'You are dead. Revive first.' };

      const stats = derivedStats;
      // Simulate simple damage exchange
      let monsterHp = monster.max_hp;
      let playerHp = character.current_hp;
      let gold = 0;
      const monsterDamage = Math.max(1, monster.level * 4 - stats.defense);
      const playerDamage = stats.attack;

      let rounds = 0;
      let playerDied = false;
      while (monsterHp > 0 && playerHp > 0 && rounds < 50) {
        rounds++;
        const crit = Math.random() * 100 < stats.critChance;
        const dmg = crit ? Math.floor(playerDamage * 1.8) : playerDamage;
        monsterHp -= dmg;
        if (monsterHp <= 0) break;
        playerHp -= monsterDamage;
        if (playerHp <= 0) playerDied = true;
      }

      const slain = monsterHp <= 0 && !playerDied;
      if (slain) {
        gold = randomBetween(monster.gold_min, monster.gold_max);
      }

      // Build combat result
      const loot = slain ? rollLoot(monster.id, stats.luck) : [];
      let levelUp = false;
      let newXp = character.xp + (slain ? monster.xp_reward : 0);

      // Apply changes
      if (playerDied) {
        await supabase
          .from('character')
          .update({ current_hp: 0, is_dead: true })
          .eq('id', character.id);
        setLastResult({
          monsterId: monster.id,
          monsterName: monster.name,
          goldGained: 0,
          xpGained: 0,
          loot: [],
          slain: false,
          playerDied: true,
        });
        await refreshCharacter();
        return { ok: false, message: `You were slain by ${monster.name}!` };
      }

      // Player survived — credit gold + xp + loot
      let newXpNext = character.xp_to_next;
      let newLevel = character.level;
      let newMaxHp = character.max_hp;
      let newMaxMp = character.max_mp;
      while (newXp >= newXpNext) {
        newXp -= newXpNext;
        newLevel += 1;
        levelUp = true;
        newMaxHp += 25;
        newMaxMp += 15;
        newXpNext = Math.floor(newXpNext * 1.35);
      }

      await supabase
        .from('character')
        .update({
          current_hp: Math.max(1, playerHp),
          gold: character.gold + gold,
          xp: newXp,
          xp_to_next: newXpNext,
          level: newLevel,
          max_hp: newMaxHp,
          max_mp: newMaxMp,
          is_dead: false,
        })
        .eq('id', character.id);

      // Add loot items + log
      if (loot.length > 0) {
        const logRows = loot.map((l) => ({
          character_id: character.id,
          item_id: l.item.id,
          item_name: l.item.name,
          rarity: l.rarity,
          quantity: l.quantity,
          source: monster.name,
        }));
        await supabase.from('loot_log').insert(logRows);
        for (const l of loot) {
          await addInventory(character.id, l.item.id, l.quantity);
        }
      }

      // Update quest progress for kill
      if (slain) {
        await updateQuestProgress(character.id, 'kill', monster.id);
        // Collection quests: also check items gained from loot
        for (const l of loot) {
          await updateQuestProgress(character.id, 'collect', undefined, l.item.id);
        }
      }

      await refreshCharacter();
      await refreshLootLog(character.id);

      setLastResult({
        monsterId: monster.id,
        monsterName: monster.name,
        goldGained: gold,
        xpGained: slain ? monster.xp_reward : 0,
        levelUp,
        loot,
        slain,
        playerDied: false,
      });

      return { ok: true, message: slain ? `Defeated ${monster.name}!` : 'Combat ended.' };
    },
    [character, derivedStats, rollLoot, addInventory, updateQuestProgress, refreshCharacter, refreshLootLog],
  );

  return {
    SINGLETON_CHARACTER_ID,
    character,
    inventory,
    equipment,
    derivedStats,
    quests,
    questProgress,
    lootLog,
    itemsMap,
    monsters,
    dropsMap,
    recipes,
    loading,
    error,
    lastResult,
    clearLastResult: () => setLastResult(null),
    buyItem,
    sellItem,
    equipItem,
    unequipItem,
    useConsumable,
    craftItem,
    acceptQuest,
    claimQuest,
    fightMonster,
    itemCount,
    refresh: init,
  };
}
