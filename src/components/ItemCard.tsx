import { GameIcon } from './GameIcon';
import { RARITY_COLOR, type Item } from '../lib/types';

interface ItemCardProps {
  item: Item;
  onClick?: () => void;
  footer?: React.ReactNode;
  selected?: boolean;
  compact?: boolean;
  quantity?: number;
}

export function ItemCard({ item, onClick, footer, selected, compact, quantity }: ItemCardProps) {
  const c = RARITY_COLOR[item.rarity];
  return (
    <button
      onClick={onClick}
      className={`group relative w-full text-left rounded-lg border ${c.border} ${c.bg} ${c.glow} ${
        selected ? 'ring-2 ring-amber-400/70' : ''
      } transition-all hover:scale-[1.02] hover:border-amber-400/60 overflow-hidden`}
    >
      {quantity !== undefined && quantity > 1 && (
        <span className="absolute top-1.5 right-2 text-xs font-bold text-stone-200 z-10">×{quantity}</span>
      )}
      <div className={`flex ${compact ? 'gap-2 p-2' : 'flex-col gap-2 p-3'}`}>
        <div className={`${compact ? 'shrink-0' : 'mx-auto'} flex h-10 w-10 items-center justify-center rounded-md bg-stone-900/60 border border-stone-700`}>
          <GameIcon name={item.icon} size={20} className={c.text} />
        </div>
        <div className="min-w-0 flex-1">
          <div className={`text-sm font-semibold truncate ${c.text}`}>{item.name}</div>
          {item.description && !compact && (
            <div className="text-[11px] text-stone-400 mt-0.5 line-clamp-2">{item.description}</div>
          )}
        </div>
      </div>
      {footer && <div className="border-t border-stone-700/60 px-3 py-2">{footer}</div>}
    </button>
  );
}
