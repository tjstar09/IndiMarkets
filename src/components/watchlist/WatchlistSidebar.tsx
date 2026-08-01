/**
 * WatchlistSidebar - Left sidebar showing all watchlists
 * Allows switching between watchlists and quick actions
 */

import {
  Plus,
  Star,
  Check,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { useWatchlistStore } from '@/store/useWatchlistStore';

interface WatchlistSidebarProps {
  onCreateWatchlist: () => void;
}

export function WatchlistSidebar({ onCreateWatchlist }: WatchlistSidebarProps) {
  const {
    watchlists,
    activeWatchlistId,
    setActiveWatchlist,
    favorites,
  } = useWatchlistStore();

  return (
    <div className="w-64 border-r border-border bg-card h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h3 className="font-semibold text-foreground">Watchlists</h3>
        <button
          onClick={onCreateWatchlist}
          className="p-1.5 rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground"
          title="Create watchlist"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Favorites Section */}
      {favorites.length > 0 && (
        <div className="px-3 py-2">
          <div className="flex items-center gap-2 px-2 py-1 text-xs font-medium text-muted-foreground uppercase">
            <Star className="h-3 w-3" />
            Favorites
          </div>
          <div className="space-y-0.5">
            {favorites.slice(0, 5).map((fav) => (
              <div
                key={fav.id}
                className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-accent cursor-pointer"
              >
                <span className="font-mono text-xs font-medium">{fav.symbol}</span>
                <span className="text-muted-foreground truncate flex-1 text-xs">
                  {fav.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Watchlists */}
      <div className="flex-1 overflow-y-auto px-3 py-2">
        <div className="flex items-center gap-2 px-2 py-1 text-xs font-medium text-muted-foreground uppercase">
          My Watchlists
        </div>
        <div className="space-y-0.5">
          {watchlists.map((watchlist) => {
            const isActive = watchlist.id === activeWatchlistId;

            return (
              <button
                key={watchlist.id}
                onClick={() => setActiveWatchlist(watchlist.id)}
                className={cn(
                  'flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm transition-colors',
                  isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-foreground hover:bg-accent'
                )}
              >
                <div
                  className="h-2 w-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: watchlist.color || '#007AFF' }}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1">
                    <span className="truncate font-medium">{watchlist.name}</span>
                    {watchlist.isDefault && (
                      <span className="text-[10px] text-muted-foreground">(Default)</span>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {watchlist.items.length} stock{watchlist.items.length !== 1 ? 's' : ''}
                  </span>
                </div>
                {isActive && <Check className="h-4 w-4 text-primary" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <div className="px-3 py-3 border-t border-border">
        <button
          onClick={onCreateWatchlist}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border px-4 py-2 text-sm text-muted-foreground hover:border-primary hover:text-primary transition-colors"
        >
          <Plus className="h-4 w-4" />
          New Watchlist
        </button>
      </div>
    </div>
  );
}
