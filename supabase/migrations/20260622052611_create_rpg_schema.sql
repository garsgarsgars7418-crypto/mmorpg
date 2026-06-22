/*
# RPG Economy & Progression Schema

1. Overview
   Single-tenant RPG game database (no auth). Stores catalog of items (consumables,
   equipment, materials, fragments, gems, etc.), monsters with loot tables, crafting
   recipes, quests, and the player's character state (gold, inventory, equipment,
   quest progress, learned loot history).

2. New Tables
   - items: master catalog of all items in the game (consumables, equipment, materials,
     fragments, gems, skill books, pets, mounts, etc.). Rarity + stats + shop price.
   - monsters: enemy definitions with HP/XP/gold rewards.
   - monster_drops: per-monster loot table entries with roll chance and rarity tier.
   - recipes: crafting recipes (Blacksmith). Result item + required materials + gold cost.
   - recipe_materials: join table of recipe -> material item + quantity.
   - quests: NPC quests (kill / collection / boss) with requirements and rewards.
   - character: singleton player row holding gold, level, xp, hp, mp, stats.
   - inventory: player's owned items with quantity.
   - equipment: player's equipped items per slot (one row per slot).
   - quest_progress: player's active quest tracking (kills gathered, completion state).
   - loot_log: recent drop history for the loot feed display.

3. Security
   - Single-tenant, no auth. RLS enabled on all tables with anon+authenticated full CRUD
     (USING(true) acceptable because data is intentionally shared/public).

4. Notes
   - Equipment slots: weapon, helmet, armor, gloves, boots, ring1, ring2, necklace.
   - Rarity tiers: common, uncommon, rare, epic, legendary.
   - Item categories: consumable, weapon, armor, accessory, material, fragment, gem,
     skill_book, pet, mount.
*/

-- ITEMS CATALOG -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text DEFAULT '',
  category text NOT NULL,            -- consumable, weapon, armor, accessory, material, fragment, gem, skill_book, pet, mount
  rarity text NOT NULL DEFAULT 'common', -- common, uncommon, rare, epic, legendary
  slot text,                          -- for equipment: weapon, helmet, armor, gloves, boots, ring, necklace
  price integer NOT NULL DEFAULT 0,   -- shop buy price in gold (0 = not sold in shop)
  sellable boolean NOT NULL DEFAULT true,
  -- stat bonuses for equipment / consumable effect values
  attack integer DEFAULT 0,
  defense integer DEFAULT 0,
  max_hp integer DEFAULT 0,
  max_mp integer DEFAULT 0,
  crit_chance integer DEFAULT 0,      -- percent
  luck integer DEFAULT 0,
  -- consumable effects
  heal_hp integer DEFAULT 0,
  heal_mp integer DEFAULT 0,
  cures_poison boolean DEFAULT false,
  revives boolean DEFAULT false,
  icon text DEFAULT '',               -- lucide icon name
  created_at timestamptz DEFAULT now()
);

-- MONSTERS ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS monsters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  level integer NOT NULL DEFAULT 1,
  max_hp integer NOT NULL DEFAULT 50,
  xp_reward integer NOT NULL DEFAULT 10,
  gold_min integer NOT NULL DEFAULT 1,
  gold_max integer NOT NULL DEFAULT 5,
  icon text DEFAULT '',
  is_boss boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS monster_drops (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  monster_id uuid NOT NULL REFERENCES monsters(id) ON DELETE CASCADE,
  item_id uuid NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  drop_chance numeric(5,2) NOT NULL,  -- 0.00 - 100.00 percent
  quantity_min integer NOT NULL DEFAULT 1,
  quantity_max integer NOT NULL DEFAULT 1,
  rarity text NOT NULL DEFAULT 'common'
);

-- CRAFTING ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS recipes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  result_item_id uuid NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  gold_cost integer NOT NULL DEFAULT 0,
  npc_name text NOT NULL DEFAULT 'Blacksmith',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS recipe_materials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id uuid NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  material_item_id uuid NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  quantity integer NOT NULL DEFAULT 1
);

-- QUESTS ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS quests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  npc_name text NOT NULL,
  quest_type text NOT NULL,           -- kill, collection, boss
  target_monster_id uuid REFERENCES monsters(id) ON DELETE SET NULL,
  target_item_id uuid REFERENCES items(id) ON DELETE SET NULL,
  required_count integer NOT NULL DEFAULT 1,
  -- rewards
  reward_gold integer NOT NULL DEFAULT 0,
  reward_xp integer NOT NULL DEFAULT 0,
  reward_item_id uuid REFERENCES items(id) ON DELETE SET NULL,
  reward_item_qty integer NOT NULL DEFAULT 1,
  is_boss_quest boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- PLAYER CHARACTER (singleton) -------------------------------------------
CREATE TABLE IF NOT EXISTS character (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT 'Hero',
  gold integer NOT NULL DEFAULT 500,
  level integer NOT NULL DEFAULT 1,
  xp integer NOT NULL DEFAULT 0,
  xp_to_next integer NOT NULL DEFAULT 100,
  max_hp integer NOT NULL DEFAULT 200,
  current_hp integer NOT NULL DEFAULT 200,
  max_mp integer NOT NULL DEFAULT 100,
  current_mp integer NOT NULL DEFAULT 100,
  base_attack integer NOT NULL DEFAULT 10,
  base_defense integer NOT NULL DEFAULT 5,
  base_crit_chance integer NOT NULL DEFAULT 5,
  base_luck integer NOT NULL DEFAULT 0,
  is_dead boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- INVENTORY ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS inventory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  character_id uuid NOT NULL REFERENCES character(id) ON DELETE CASCADE,
  item_id uuid NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  quantity integer NOT NULL DEFAULT 1,
  UNIQUE (character_id, item_id)
);

-- EQUIPMENT (one row per slot) -------------------------------------------
CREATE TABLE IF NOT EXISTS equipment (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  character_id uuid NOT NULL REFERENCES character(id) ON DELETE CASCADE,
  slot text NOT NULL,                 -- weapon, helmet, armor, gloves, boots, ring1, ring2, necklace
  item_id uuid REFERENCES items(id) ON DELETE SET NULL,
  UNIQUE (character_id, slot)
);

-- QUEST PROGRESS ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS quest_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  character_id uuid NOT NULL REFERENCES character(id) ON DELETE CASCADE,
  quest_id uuid NOT NULL REFERENCES quests(id) ON DELETE CASCADE,
  current_count integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'active', -- active, completed, claimed
  accepted_at timestamptz DEFAULT now(),
  UNIQUE (character_id, quest_id)
);

-- LOOT LOG (recent drops feed) -------------------------------------------
CREATE TABLE IF NOT EXISTS loot_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  character_id uuid NOT NULL REFERENCES character(id) ON DELETE CASCADE,
  item_id uuid NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  item_name text NOT NULL,
  rarity text NOT NULL DEFAULT 'common',
  quantity integer NOT NULL DEFAULT 1,
  source text NOT NULL DEFAULT 'monster',
  created_at timestamptz DEFAULT now()
);

-- INDEXES -----------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_monster_drops_monster ON monster_drops(monster_id);
CREATE INDEX IF NOT EXISTS idx_recipe_materials_recipe ON recipe_materials(recipe_id);
CREATE INDEX IF NOT EXISTS idx_inventory_character ON inventory(character_id);
CREATE INDEX IF NOT EXISTS idx_equipment_character ON equipment(character_id);
CREATE INDEX IF NOT EXISTS idx_quest_progress_character ON quest_progress(character_id);
CREATE INDEX IF NOT EXISTS idx_loot_log_character ON loot_log(character_id);

-- RLS ---------------------------------------------------------------------
ALTER TABLE items ENABLE ROW LEVEL SECURITY;
ALTER TABLE monsters ENABLE ROW LEVEL SECURITY;
ALTER TABLE monster_drops ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipe_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE quests ENABLE ROW LEVEL SECURITY;
ALTER TABLE character ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE equipment ENABLE ROW LEVEL SECURITY;
ALTER TABLE quest_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE loot_log ENABLE ROW LEVEL SECURITY;

-- Single-tenant: full CRUD for anon + authenticated (intentionally public)
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['items','monsters','monster_drops','recipes','recipe_materials','quests','character','inventory','equipment','quest_progress','loot_log'] LOOP
    EXECUTE format('DROP POLICY IF EXISTS "anon_select_%s" ON %s;', t, t);
    EXECUTE format('CREATE POLICY "anon_select_%s" ON %s FOR SELECT TO anon, authenticated USING (true);', t, t);
    EXECUTE format('DROP POLICY IF EXISTS "anon_insert_%s" ON %s;', t, t);
    EXECUTE format('CREATE POLICY "anon_insert_%s" ON %s FOR INSERT TO anon, authenticated WITH CHECK (true);', t, t);
    EXECUTE format('DROP POLICY IF EXISTS "anon_update_%s" ON %s;', t, t);
    EXECUTE format('CREATE POLICY "anon_update_%s" ON %s FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);', t, t);
    EXECUTE format('DROP POLICY IF EXISTS "anon_delete_%s" ON %s;', t, t);
    EXECUTE format('CREATE POLICY "anon_delete_%s" ON %s FOR DELETE TO anon, authenticated USING (true);', t, t);
  END LOOP;
END $$;