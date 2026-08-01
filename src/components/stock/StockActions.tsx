/**
 * StockActions - Quick action buttons for the stock page
 * Add to watchlist, set alert, compare, etc.
 */

import { Star, Bell, GitCompare, TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/utils/cn';

interface StockActionsProps {
  symbol: string;
  isFavorited?: boolean;
  onAddToWatchlist?: () => void;
  onSetAlert?: () => void;
  onCompare?: () => void;
  className?: string;
}

export function StockActions({
  isFavorited = false,
  onAddToWatchlist,
  onSetAlert,
  onCompare,
  className,
}: StockActionsProps) {
  const actions = [
    {
      label: isFavorited ? 'In Watchlist' : 'Add to Watchlist',
      icon: Star,
      onClick: onAddToWatchlist,
      active: isFavorited,
      activeClass: 'bg-amber-500/10 border-amber-500/30 text-amber-500',
    },
    {
      label: 'Set Alert',
      icon: Bell,
      onClick: onSetAlert,
    },
    {
      label: 'Compare',
      icon: GitCompare,
      onClick: onCompare,
    },
  ];

  return (
    <div className={cn('bg-card border-b border-border', className)}>
      <div className="p-4">
        <div className="flex items-center gap-2 flex-wrap">
          {actions.map((action) => (
            <button
              key={action.label}
              onClick={action.onClick}
              className={cn(
                'flex items-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-colors',
                action.active
                  ? action.activeClass
                  : 'border-border hover:bg-accent text-muted-foreground hover:text-foreground'
              )}
            >
              <action.icon size={14} fill={action.active ? 'currentColor' : 'none'} />
              <span>{action.label}</span>
            </button>
          ))}

          <div className="flex-1" />

          {/* Quick trade buttons (future) */}
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-500/10 border border-green-500/30 text-green-500 text-sm font-semibold hover:bg-green-500/20 transition-colors">
            <TrendingUp size={14} />
            <span>Buy</span>
          </button>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-500 text-sm font-semibold hover:bg-red-500/20 transition-colors">
            <TrendingDown size={14} />
            <span>Sell</span>
          </button>
        </div>
      </div>
    </div>
  );
}
