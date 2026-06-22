import { useState, Component, type ReactNode } from 'react';
import { WorldRenderer } from './components/WorldRenderer';
import { GameHUD } from './components/GameHUD';
import { GamePanel } from './components/GamePanel';
import { TownShop } from './components/TownShop';
import { InventoryPanel } from './components/InventoryPanel';
import { EquipmentPanel } from './components/EquipmentPanel';
import { Blacksmith } from './components/Blacksmith';
import { HuntingGrounds } from './components/HuntingGrounds';
import { QuestBoard } from './components/QuestBoard';
import { Toast } from './components/Toast';
import { useGame } from './lib/useGame';
import type { Item, Quest, Recipe, Monster, EquipmentSlot, QuestProgress } from './lib/types';
import type { PlacedBuilding } from './lib/worldMap';

class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error: Error) { return { error }; }
  render() {
    if (this.state.error) {
      return (
        <div style={{ background: '#0c0a09', color: '#fca5a5', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', fontFamily: 'monospace' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>💀</div>
          <h2 style={{ color: '#fb7185', marginBottom: 12 }}>Runtime Error</h2>
          <pre style={{ background: '#1c1917', padding: '1rem', borderRadius: '8px', maxWidth: '800px', overflowX: 'auto', fontSize: 11, color: '#fca5a5', border: '1px solid #ef4444' }}>
            {this.state.error.message}{'\n\n'}{this.state.error.stack}
          </pre>
          <button onClick={() => window.location.reload()} style={{ marginTop: 16, padding: '8px 20px', background: '#7c2d12', border: '2px solid #ef4444', color: '#fca5a5', borderRadius: 4, cursor: 'pointer', fontFamily: 'monospace' }}>
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// Adapt PlacedBuilding to what GamePanel expects
function buildingMeta(pb: PlacedBuilding) {
  const panelColors: Record<string, string> = {
    shop: '🏪', blacksmith: '🔥', hunting: '⚔️', quests: '📋', inventory: '🎒', equipment: '🛡️',
  };
  const descriptions: Record<string, string> = {
    shop: 'Buy consumables & gear',
    blacksmith: 'Craft weapons from materials',
    hunting: 'Fight monsters for loot',
    quests: 'Accept and complete quests',
    inventory: 'Use, sell, and manage items',
    equipment: 'Equip gear to all 8 slots',
  };
  return {
    panel: pb.def.panel,
    label: pb.def.label,
    emoji: panelColors[pb.def.id] ?? '🏠',
    description: descriptions[pb.def.id] ?? '',
    id: pb.def.id,
  };
}

function GameApp() {
  const game = useGame();
  const [activeBuilding, setActiveBuilding] = useState<PlacedBuilding | null>(null);
  const [toast, setToast] = useState<{ ok: boolean; message: string } | null>(null);

  const flash = async (r: Promise<{ ok: boolean; message: string }>) => {
    const result = await r;
    setToast(result);
  };

  const onBuy      = (item: Item, qty: number)     => flash(game.buyItem(item, qty));
  const onSell     = (item: Item, qty: number)     => flash(game.sellItem(item, qty));
  const onEquip    = (item: Item)                  => flash(game.equipItem(item));
  const onUnequip  = (slot: EquipmentSlot)         => flash(game.unequipItem(slot));
  const onUse      = (item: Item)                  => flash(game.useConsumable(item));
  const onCraft    = (recipe: Recipe)              => flash(game.craftItem(recipe));
  const onAccept   = (q: Quest)                    => flash(game.acceptQuest(q));
  const onClaim    = (qp: QuestProgress)           => flash(game.claimQuest(qp));
  const onFight    = (m: Monster)                  => flash(game.fightMonster(m));

  const inventoryMap: Record<string, number> = {};
  for (const inv of game.inventory) inventoryMap[inv.item_id] = inv.quantity;

  const filteredInventory = game.inventory.filter((e) => e.item) as {
    id: string; quantity: number; item: Item;
  }[];

  if (game.loading || !game.character) {
    return (
      <div style={{ background: '#0c1a08', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <div style={{ fontSize: 48, animation: 'pulse 1s ease-in-out infinite' }}>⚔️</div>
        <div style={{ color: '#86efac', fontFamily: 'monospace', fontSize: 13 }}>Loading the realm…</div>
        {game.error && (
          <div style={{ color: '#f87171', fontSize: 11, fontFamily: 'monospace', maxWidth: 400, textAlign: 'center' }}>
            {game.error}
          </div>
        )}
      </div>
    );
  }

  const char = game.character;
  const baseStats = {
    attack: char.base_attack, defense: char.base_defense, maxHp: char.max_hp,
    maxMp: char.max_mp, critChance: char.base_crit_chance, luck: char.base_luck,
  };
  const activeQuestCount = game.questProgress.filter((q) => q.status !== 'claimed').length;
  const shopItems = Object.values(game.itemsMap).filter(
    (i) => i.price > 0 && ['consumable', 'weapon', 'armor', 'accessory'].includes(i.category)
  );

  const activeMeta = activeBuilding ? buildingMeta(activeBuilding) : null;

  return (
    <div className="scanlines" style={{ width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <WorldRenderer
        onEnterBuilding={setActiveBuilding}
        characterName={char.name}
        isDead={char.is_dead}
      />
      <GameHUD character={char} stats={game.derivedStats} activeQuestCount={activeQuestCount} />

      {activeMeta && (
        <GamePanel meta={activeMeta} onClose={() => { setActiveBuilding(null); game.clearLastResult(); }}>
          {activeMeta.panel === 'shop' && (
            <TownShop shopItems={shopItems} gold={char.gold} onBuy={onBuy} />
          )}
          {activeMeta.panel === 'inventory' && (
            <InventoryPanel inventory={filteredInventory} onSell={onSell} onEquip={onEquip} onUse={onUse} />
          )}
          {activeMeta.panel === 'equipment' && (
            <EquipmentPanel
              equipment={game.equipment} inventory={filteredInventory}
              gold={char.gold} stats={game.derivedStats} baseStats={baseStats}
              onEquip={onEquip} onUnequip={onUnequip} onSell={onSell} onUse={onUse}
            />
          )}
          {activeMeta.panel === 'blacksmith' && (
            <Blacksmith recipes={game.recipes} gold={char.gold} inventory={inventoryMap} onCraft={onCraft} />
          )}
          {activeMeta.panel === 'hunting' && (
            <HuntingGrounds
              monsters={game.monsters} dead={char.is_dead}
              onFight={onFight} lastResult={game.lastResult}
              lootLog={game.lootLog} onClearResult={game.clearLastResult}
            />
          )}
          {activeMeta.panel === 'quests' && (
            <QuestBoard quests={game.quests} progress={game.questProgress} onAccept={onAccept} onClaim={onClaim} />
          )}
        </GamePanel>
      )}

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <GameApp />
    </ErrorBoundary>
  );
}
