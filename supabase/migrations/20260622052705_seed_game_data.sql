/*
# Seed Game Data — Phase 1 to 5

1. Overview
   Inserts the full RPG game catalog: consumables, weapons, armor, accessories,
   crafting materials, fragments, gems, skill books, pets, mounts, monsters with
   their loot tables, crafting recipes, and quests. Also creates the singleton
   player character row and seeds the 8 equipment slots (empty).

2. Items inserted
   Consumables: Small/Medium Potion, Mana Potion, Antidote, Revive Scroll
   Weapons: Wooden/Hunter/Iron/Elven/Dragon Bow
   Armor: Leather/Ranger/Mythic Armor
   Accessories: Ring of Attack, Ring of Luck, Necklace of Mana
   Helmets/Gloves/Boots: complementary equipment pieces to fill slots
   Materials: Wood, Iron Ore, Bone, Wolf Pelt, Dragon Scale, Mythril
   Fragments: Rare Bow Fragment, Dragon Fragment
   Gems: Rubies/Emeralds
   Skill Books: Marksman Tome
   Unique/Pets/Mounts: Skeleton King Crown, Wolf Pet, Dragon Mount

3. Monsters inserted
   Skeleton, Wolf, Goblin, Orc, Dragon Whelp, Skeleton King (boss)
   Each with loot tables matching the spec's example structure.

4. Recipes inserted
   Hunter Bow, Dragon Bow + a few extra.

5. Quests inserted
   Kill 20 Skeletons, Gather 15 Wolf Pelts, Defeat Skeleton King (boss).

6. Character
   Singleton Hero row created with 500 starting gold.
   8 empty equipment slot rows seeded.
*/

-- =========================================================================
-- CONSUMABLES
-- =========================================================================
INSERT INTO items (name, description, category, rarity, price, heal_hp, heal_mp, cures_poison, revives, icon) VALUES
  ('Small Potion', 'Heals 50 HP.', 'consumable', 'common', 15, 50, 0, false, false, 'FlaskConical'),
  ('Medium Potion', 'Heals 150 HP.', 'consumable', 'common', 50, 150, 0, false, false, 'FlaskConical'),
  ('Mana Potion', 'Restores 50 MP.', 'consumable', 'common', 30, 0, 50, false, false, 'FlaskRound'),
  ('Antidote', 'Cures poison status.', 'consumable', 'common', 20, 0, 0, true, false, 'MortarPestle'),
  ('Revive Scroll', 'Revives the holder after death.', 'consumable', 'rare', 500, 0, 0, false, true, 'Scroll');

-- =========================================================================
-- WEAPONS (bows)
-- =========================================================================
INSERT INTO items (name, description, category, rarity, slot, price, attack, crit_chance, icon) VALUES
  ('Wooden Bow', 'A simple carved bow.', 'weapon', 'common', 'weapon', 50, 4, 0, 'Bow'),
  ('Hunter Bow', 'Reliable hunter''s bow. +12 ATK, +3 Crit.', 'weapon', 'uncommon', 'weapon', 200, 12, 3, 'Bow'),
  ('Iron Bow', 'Sturdy iron-reinforced bow.', 'weapon', 'uncommon', 'weapon', 450, 18, 2, 'Crossbow'),
  ('Elven Bow', 'Lightweight elven craftsmanship.', 'weapon', 'rare', 'weapon', 1200, 28, 6, 'Crossbow'),
  ('Dragon Bow', 'Forged from dragon scales. +60 ATK, +10 Crit.', 'weapon', 'legendary', 'weapon', 8000, 60, 10, 'Crossbow');

-- =========================================================================
-- ARMOR (+ a few more slots for depth)
-- =========================================================================
INSERT INTO items (name, description, category, rarity, slot, price, defense, max_hp, icon) VALUES
  ('Leather Armor', 'Basic leather chestpiece.', 'armor', 'common', 'armor', 80, 6, 10, 'Shield'),
  ('Ranger Armor', 'Sturdy ranger garb.', 'armor', 'uncommon', 'armor', 300, 14, 35, 'Shield'),
  ('Mythic Armor', 'Mythril-infused armor.', 'armor', 'epic', 'armor', 3500, 35, 100, 'Shield'),
  ('Leather Cap', 'Simple head protection.', 'armor', 'common', 'helmet', 40, 3, 5, 'HardHat'),
  ('Ranger Hood', 'A ranger''s hood.', 'armor', 'uncommon', 'helmet', 160, 7, 15, 'HardHat'),
  ('Mythril Helm', 'A gleaming mythril helm.', 'armor', 'epic', 'helmet', 1800, 20, 60, 'HardHat'),
  ('Leather Gloves', 'Worn leather gloves.', 'armor', 'common', 'gloves', 35, 2, 0, 'Mitten'),
  ('Ranger Gloves', 'Gripped ranger gloves.', 'armor', 'uncommon', 'gloves', 140, 5, 5, 'Mitten'),
  ('Mythril Gauntlets', 'Heavy mythril gauntlets.', 'armor', 'rare', 'gloves', 900, 12, 20, 'Mitten'),
  ('Leather Boots', 'Comfortable leather boots.', 'armor', 'common', 'boots', 40, 3, 0, 'Footprints'),
  ('Ranger Boots', 'Swift ranger boots.', 'armor', 'uncommon', 'boots', 150, 6, 10, 'Footprints'),
  ('Mythril Greaves', 'Mythril leg armor.', 'armor', 'rare', 'boots', 1000, 14, 25, 'Footprints');

-- =========================================================================
-- ACCESSORIES
-- =========================================================================
INSERT INTO items (name, description, category, rarity, slot, price, attack, max_hp, max_mp, crit_chance, luck, icon) VALUES
  ('Ring of Attack', 'A ring imbued with raw strength.', 'accessory', 'rare', 'ring', 600, 8, 0, 0, 0, 0, 'Circle'),
  ('Ring of Luck', 'Improves the wearer''s fortune.', 'accessory', 'rare', 'ring', 700, 0, 0, 0, 0, 15, 'Circle'),
  ('Necklace of Mana', 'Amplifies the wearer''s mana pool.', 'accessory', 'rare', 'necklace', 650, 0, 0, 60, 0, 0, 'Medal');

-- =========================================================================
-- MATERIALS
-- =========================================================================
INSERT INTO items (name, description, category, rarity, price, icon) VALUES
  ('Wood', 'Common timber, used in crafting.', 'material', 'common', 5, 'TreePine'),
  ('Iron Ore', 'Raw iron ore.', 'material', 'common', 8, 'Pickaxe'),
  ('Bone', 'Brittle bone shard.', 'material', 'common', 6, 'Bone'),
  ('Wolf Pelt', 'Soft wolf pelt.', 'material', 'common', 10, 'Fur'),
  ('Dragon Scale', 'Tough scale from a dragon.', 'material', 'rare', 120, 'Shield'),
  ('Mythril', 'Precious mythril ingot.', 'material', 'epic', 400, 'Gem');

-- =========================================================================
-- FRAGMENTS, GEMS, SKILL BOOKS
-- =========================================================================
INSERT INTO items (name, description, category, rarity, price, icon) VALUES
  ('Rare Bow Fragment', 'A shattered piece of fine bow.', 'fragment', 'rare', 80, 'Puzzle'),
  ('Dragon Fragment', 'A fragment of a dragon weapon.', 'fragment', 'epic', 500, 'Puzzle'),
  ('Ruby', 'A glowing red gemstone.', 'gem', 'rare', 150, 'Gem'),
  ('Emerald', 'A deep green gemstone.', 'gem', 'rare', 150, 'Gem'),
  ('Marksman Tome', 'A skill book teaching precision.', 'skill_book', 'epic', 1000, 'BookOpen');

-- =========================================================================
-- UNIQUE / PETS / MOUNTS
-- =========================================================================
INSERT INTO items (name, description, category, rarity, price, attack, defense, max_hp, icon) VALUES
  ('Skeleton King Crown', 'The legendary crown of the Skeleton King.', 'accessory', 'legendary', 0, 15, 10, 80, 'Crown'),
  ('Wolf Pup', 'A loyal wolf companion.', 'pet', 'epic', 0, 5, 3, 20, 'Paw'),
  ('Drake Mount', 'A sturdy young drake to ride.', 'mount', 'legendary', 0, 0, 10, 120, 'Rabbit');

-- =========================================================================
-- MONSTERS
-- =========================================================================
INSERT INTO monsters (name, level, max_hp, xp_reward, gold_min, gold_max, icon, is_boss) values
  ('Skeleton', 3, 45, 25, 3, 8, 'Skull', false),
  ('Dire Wolf', 4, 60, 30, 4, 10, 'Paw', false),
  ('Goblin Scout', 5, 75, 40, 5, 12, 'Swords', false),
  ('Orc Brute', 7, 130, 60, 8, 18, 'Axe', false),
  ('Dragon Whelp', 9, 180, 90, 15, 30, 'Flame', false),
  ('Skeleton King', 12, 500, 400, 100, 200, 'Crown', true);

-- =========================================================================
-- MONSTER DROPS
-- =========================================================================
-- helpers: we reference items by name via subqueries. Order matches insertion order.

-- Skeleton drops: 90% gold(handled at kill), 30% Bone, 10% Rare Bow Fragment, 1% Skeleton King Crown
INSERT INTO monster_drops (monster_id, item_id, drop_chance, quantity_min, quantity_max, rarity)
SELECT m.id, i.id, 30.0, 1, 2, 'common' FROM monsters m, items i WHERE m.name='Skeleton' AND i.name='Bone';
INSERT INTO monster_drops (monster_id, item_id, drop_chance, quantity_min, quantity_max, rarity)
SELECT m.id, i.id, 10.0, 1, 1, 'rare' FROM monsters m, items i WHERE m.name='Skeleton' AND i.name='Rare Bow Fragment';
INSERT INTO monster_drops (monster_id, item_id, drop_chance, quantity_min, quantity_max, rarity)
SELECT m.id, i.id, 1.0, 1, 1, 'legendary' FROM monsters m, items i WHERE m.name='Skeleton' AND i.name='Skeleton King Crown';
INSERT INTO monster_drops (monster_id, item_id, drop_chance, quantity_min, quantity_max, rarity)
SELECT m.id, i.id, 5.0, 1, 1, 'common' FROM monsters m, items i WHERE m.name='Skeleton' AND i.name='Small Potion';

-- Dire Wolf drops: 35% Wolf Pelt, 8% Ruby, 2% Wolf Pup
INSERT INTO monster_drops (monster_id, item_id, drop_chance, quantity_min, quantity_max, rarity)
SELECT m.id, i.id, 35.0, 1, 2, 'common' FROM monsters m, items i WHERE m.name='Dire Wolf' AND i.name='Wolf Pelt';
INSERT INTO monster_drops (monster_id, item_id, drop_chance, quantity_min, quantity_max, rarity)
SELECT m.id, i.id, 8.0, 1, 1, 'rare' FROM monsters m, items i WHERE m.name='Dire Wolf' AND i.name='Ruby';
INSERT INTO monster_drops (monster_id, item_id, drop_chance, quantity_min, quantity_max, rarity)
SELECT m.id, i.id, 2.0, 1, 1, 'epic' FROM monsters m, items i WHERE m.name='Dire Wolf' AND i.name='Wolf Pup';
INSERT INTO monster_drops (monster_id, item_id, drop_chance, quantity_min, quantity_max, rarity)
SELECT m.id, i.id, 6.0, 1, 1, 'common' FROM monsters m, items i WHERE m.name='Dire Wolf' AND i.name='Small Potion';

-- Goblin Scout drops: 25% Iron Ore, 12% Rare Bow Fragment, 3% Ring of Luck
INSERT INTO monster_drops (monster_id, item_id, drop_chance, quantity_min, quantity_max, rarity)
SELECT m.id, i.id, 25.0, 1, 3, 'common' FROM monsters m, items i WHERE m.name='Goblin Scout' AND i.name='Iron Ore';
INSERT INTO monster_drops (monster_id, item_id, drop_chance, quantity_min, quantity_max, rarity)
SELECT m.id, i.id, 12.0, 1, 1, 'rare' FROM monsters m, items i WHERE m.name='Goblin Scout' AND i.name='Rare Bow Fragment';
INSERT INTO monster_drops (monster_id, item_id, drop_chance, quantity_min, quantity_max, rarity)
SELECT m.id, i.id, 3.0, 1, 1, 'rare' FROM monsters m, items i WHERE m.name='Goblin Scout' AND i.name='Ring of Luck';
INSERT INTO monster_drops (monster_id, item_id, drop_chance, quantity_min, quantity_max, rarity)
SELECT m.id, i.id, 5.0, 1, 1, 'common' FROM monsters m, items i WHERE m.name='Goblin Scout' AND i.name='Medium Potion';

-- Orc Brute drops: 30% Iron Ore, 15% Emerald, 5% Marksman Tome, 10% Medium Potion
INSERT INTO monster_drops (monster_id, item_id, drop_chance, quantity_min, quantity_max, rarity)
SELECT m.id, i.id, 30.0, 1, 4, 'common' FROM monsters m, items i WHERE m.name='Orc Brute' AND i.name='Iron Ore';
INSERT INTO monster_drops (monster_id, item_id, drop_chance, quantity_min, quantity_max, rarity)
SELECT m.id, i.id, 15.0, 1, 1, 'rare' FROM monsters m, items i WHERE m.name='Orc Brute' AND i.name='Emerald';
INSERT INTO monster_drops (monster_id, item_id, drop_chance, quantity_min, quantity_max, rarity)
SELECT m.id, i.id, 5.0, 1, 1, 'epic' FROM monsters m, items i WHERE m.name='Orc Brute' AND i.name='Marksman Tome';
INSERT INTO monster_drops (monster_id, item_id, drop_chance, quantity_min, quantity_max, rarity)
SELECT m.id, i.id, 10.0, 1, 2, 'common' FROM monsters m, items i WHERE m.name='Orc Brute' AND i.name='Medium Potion';

-- Dragon Whelp drops: 25% Dragon Scale, 10% Dragon Fragment, 4% Dragon Bow (rare drop)
INSERT INTO monster_drops (monster_id, item_id, drop_chance, quantity_min, quantity_max, rarity)
SELECT m.id, i.id, 25.0, 1, 2, 'rare' FROM monsters m, items i WHERE m.name='Dragon Whelp' AND i.name='Dragon Scale';
INSERT INTO monster_drops (monster_id, item_id, drop_chance, quantity_min, quantity_max, rarity)
SELECT m.id, i.id, 10.0, 1, 1, 'epic' FROM monsters m, items i WHERE m.name='Dragon Whelp' AND i.name='Dragon Fragment';
INSERT INTO monster_drops (monster_id, item_id, drop_chance, quantity_min, quantity_max, rarity)
SELECT m.id, i.id, 2.0, 1, 1, 'legendary' FROM monsters m, items i WHERE m.name='Dragon Whelp' AND i.name='Dragon Bow';

-- Skeleton King (boss): 100% Dragon Fragment + 100% Skeleton King Crown guaranteed + 50% Mythril
INSERT INTO monster_drops (monster_id, item_id, drop_chance, quantity_min, quantity_max, rarity)
SELECT m.id, i.id, 100.0, 2, 3, 'epic' FROM monsters m, items i WHERE m.name='Skeleton King' AND i.name='Dragon Fragment';
INSERT INTO monster_drops (monster_id, item_id, drop_chance, quantity_min, quantity_max, rarity)
SELECT m.id, i.id, 100.0, 1, 1, 'legendary' FROM monsters m, items i WHERE m.name='Skeleton King' AND i.name='Skeleton King Crown';
INSERT INTO monster_drops (monster_id, item_id, drop_chance, quantity_min, quantity_max, rarity)
SELECT m.id, i.id, 50.0, 1, 3, 'epic' FROM monsters m, items i WHERE m.name='Skeleton King' AND i.name='Mythril';

-- =========================================================================
-- CRAFTING RECIPES (Blacksmith)
-- =========================================================================
-- Hunter Bow: 20 Wood, 10 Iron Ore, 100 Gold
INSERT INTO recipes (result_item_id, gold_cost, npc_name)
SELECT i.id, 100, 'Blacksmith' FROM items i WHERE i.name='Hunter Bow';
INSERT INTO recipe_materials (recipe_id, material_item_id, quantity)
SELECT r.id, m.id, 20 FROM recipes r, items m WHERE r.result_item_id=(SELECT id FROM items WHERE name='Hunter Bow') AND m.name='Wood';
INSERT INTO recipe_materials (recipe_id, material_item_id, quantity)
SELECT r.id, m.id, 10 FROM recipes r, items m WHERE r.result_item_id=(SELECT id FROM items WHERE name='Hunter Bow') AND m.name='Iron Ore';

-- Iron Bow: 12 Iron Ore, 8 Wood, 300 Gold
INSERT INTO recipes (result_item_id, gold_cost, npc_name)
SELECT i.id, 300, 'Blacksmith' FROM items i WHERE i.name='Iron Bow';
INSERT INTO recipe_materials (recipe_id, material_item_id, quantity)
SELECT r.id, m.id, 12 FROM recipes r, items m WHERE r.result_item_id=(SELECT id FROM items WHERE name='Iron Bow') AND m.name='Iron Ore';
INSERT INTO recipe_materials (recipe_id, material_item_id, quantity)
SELECT r.id, m.id, 8 FROM recipes r, items m WHERE r.result_item_id=(SELECT id FROM items WHERE name='Iron Bow') AND m.name='Wood';

-- Dragon Bow: 50 Dragon Scales, 20 Mythril, 5000 Gold (spec)
INSERT INTO recipes (result_item_id, gold_cost, npc_name)
SELECT i.id, 5000, 'Blacksmith' FROM items i WHERE i.name='Dragon Bow';
INSERT INTO recipe_materials (recipe_id, material_item_id, quantity)
SELECT r.id, m.id, 50 FROM recipes r, items m WHERE r.result_item_id=(SELECT id FROM items WHERE name='Dragon Bow') AND m.name='Dragon Scale';
INSERT INTO recipe_materials (recipe_id, material_item_id, quantity)
SELECT r.id, m.id, 20 FROM recipes r, items m WHERE r.result_item_id=(SELECT id FROM items WHERE name='Dragon Bow') AND m.name='Mythril';

-- Mythic Armor: 15 Mythril, 10 Dragon Scale, 2000 Gold
INSERT INTO recipes (result_item_id, gold_cost, npc_name)
SELECT i.id, 2000, 'Blacksmith' FROM items i WHERE i.name='Mythic Armor';
INSERT INTO recipe_materials (recipe_id, material_item_id, quantity)
SELECT r.id, m.id, 15 FROM recipes r, items m WHERE r.result_item_id=(SELECT id FROM items WHERE name='Mythic Armor') AND m.name='Mythril';
INSERT INTO recipe_materials (recipe_id, material_item_id, quantity)
SELECT r.id, m.id, 10 FROM recipes r, items m WHERE r.result_item_id=(SELECT id FROM items WHERE name='Mythic Armor') AND m.name='Dragon Scale';

-- =========================================================================
-- QUESTS
-- =========================================================================
-- Kill quest: Defeat 20 Skeletons. Reward: 500 Gold, 200 XP
INSERT INTO quests (title, description, npc_name, quest_type, target_monster_id, required_count, reward_gold, reward_xp, is_boss_quest)
VALUES ('Bone Hunter', 'Defeat 20 Skeletons roaming the old graveyard.', 'Elder Rowan', 'kill',
  (SELECT id FROM monsters WHERE name='Skeleton'), 20, 500, 200, false);

-- Collection quest: Gather 15 Wolf Pelts. Reward: Ring of Attack
INSERT INTO quests (title, description, npc_name, quest_type, target_item_id, required_count, reward_gold, reward_xp, reward_item_id, is_boss_quest)
VALUES ('Pelt Collector', 'Gather 15 Wolf Pelts from the dire wolves.', 'Merchant Sera', 'collection',
  (SELECT id FROM items WHERE name='Wolf Pelt'), 15, 0, 100,
  (SELECT id FROM items WHERE name='Ring of Attack'), false);

-- Boss quest: Defeat Skeleton King. Reward: Dragon Bow (epic weapon)
INSERT INTO quests (title, description, npc_name, quest_type, target_monster_id, required_count, reward_gold, reward_xp, reward_item_id, is_boss_quest)
VALUES ('The Crown Breaker', 'Defeat the Skeleton King and end his reign.', 'Captain Roric', 'boss',
  (SELECT id FROM monsters WHERE name='Skeleton King'), 1, 0, 500,
  (SELECT id FROM items WHERE name='Dragon Bow'), true);

-- Bonus kill quest: 10 Orc Brutes -> 800 gold, Ring of Luck reward_item
INSERT INTO quests (title, description, npc_name, quest_type, target_monster_id, required_count, reward_gold, reward_xp, reward_item_id, is_boss_quest)
VALUES ('Brute Slayer', 'Defeat 10 Orc Brutes in the wilds.', 'Lieutenant Vane', 'kill',
  (SELECT id FROM monsters WHERE name='Orc Brute'), 10, 800, 250,
  (SELECT id FROM items WHERE name='Ring of Luck'), false);

-- =========================================================================
-- CHARACTER singleton + equipment slots
-- =========================================================================
INSERT INTO character (name, gold) VALUES ('Hero', 500)
ON CONFLICT DO NOTHING;

INSERT INTO equipment (character_id, slot)
SELECT c.id, s.slot FROM character c, (VALUES ('weapon'),('helmet'),('armor'),('gloves'),('boots'),('ring1'),('ring2'),('necklace')) AS s(slot)
WHERE NOT EXISTS (SELECT 1 FROM equipment e WHERE e.character_id = c.id);

-- =========================================================================
-- STARTING INVENTORY: a Wooden Bow, Leather Armor, Small Potion x3
-- =========================================================================
INSERT INTO inventory (character_id, item_id, quantity)
SELECT c.id, i.id, 1 FROM character c, items i WHERE i.name='Wooden Bow'
ON CONFLICT (character_id, item_id) DO NOTHING;
INSERT INTO inventory (character_id, item_id, quantity)
SELECT c.id, i.id, 1 FROM character c, items i WHERE i.name='Leather Armor'
ON CONFLICT (character_id, item_id) DO NOTHING;
INSERT INTO inventory (character_id, item_id, quantity)
SELECT c.id, i.id, 3 FROM character c, items i WHERE i.name='Small Potion'
ON CONFLICT (character_id, item_id) DO NOTHING;