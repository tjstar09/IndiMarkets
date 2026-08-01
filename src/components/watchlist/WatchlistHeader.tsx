/**
 * WatchlistHeader - Header for active watchlist
 * Shows watchlist name, item count, and action buttons
 */

import { useState } from 'react';
import {
  Plus,
  Search,
  Download,
  Settings,
  Trash2,
  Copy,
  MoreHorizontal,
  List,
} from 'lucide-react';
import { useWatchlistStore } from '@/store/useWatchlistStore';

interface WatchlistHeaderProps {
  onAddStock: () => void;
  onSettings: () => void;
}

export function WatchlistHeader({ onAddStock, onSettings }: WatchlistHeaderProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showMenu, setShowMenu] = useState(false);

  const {
    watchlists,
    activeWatchlistId,
    deleteWatchlist,
    duplicateWatchlist,
    exportWatchlists,
  } = useWatchlistStore();

  const activeWatchlist = watchlists.find((wl) => wl.id === activeWatchlistId);

  const handleExport = () => {
    const data = exportWatchlists();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `watchlists-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setShowMenu(false);
  };

  const handleDuplicate = () => {
    if (activeWatchlistId) {
      duplicateWatchlist(activeWatchlistId);
    }
    setShowMenu(false);
  };

  const handleDelete = () => {
    if (activeWatchlistId && activeWatchlist && !activeWatchlist.isDefault) {
      deleteWatchlist(activeWatchlistId);
    }
    setShowMenu(false);
  };

  if (!activeWatchlist) {
    return (
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card">
        <div className="flex items-center gap-3">
          <List className="h-5 w-5 text-muted-foreground" />
          <span className="text-muted-foreground">No watchlist selected</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card">
      <div className="flex items-center gap-3">
        <div
          className="h-3 w-3 rounded-full"
          style={{ backgroundColor: activeWatchlist.color || '#007AFF' }}
        />
        <div>
          <h2 className="font-semibold text-foreground">{activeWatchlist.name}</h2>
          <p className="text-xs text-muted-foreground">
            {activeWatchlist.items.length} stock{activeWatchlist.items.length !== 1 ? 's' : ''}
            {activeWatchlist.description && ` · ${activeWatchlist.description}`}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search in watchlist..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-8 w-48 rounded-lg border border-border bg-background pl-8 pr-3 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        {/* Add Stock */}
        <button
          onClick={onAddStock}
          className="flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Add Stock
        </button>

        {/* Export */}
        <button
          onClick={handleExport}
          className="flex h-8 items-center gap-1.5 rounded-lg border border-border px-3 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <Download className="h-4 w-4" />
        </button>

        {/* Settings */}
        <button
          onClick={onSettings}
          className="flex h-8 items-center gap-1.5 rounded-lg border border-border px-3 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <Settings className="h-4 w-4" />
        </button>

        {/* More Menu */}
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="flex h-8 items-center gap-1.5 rounded-lg border border-border px-3 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>

          {showMenu && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowMenu(false)}
              />
              <div className="absolute right-0 top-full z-50 mt-1 w-48 rounded-lg border border-border bg-card py-1 shadow-lg">
                <button
                  onClick={handleDuplicate}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-accent"
                >
                  <Copy className="h-4 w-4" />
                  Duplicate Watchlist
                </button>
                {!activeWatchlist.isDefault && (
                  <button
                    onClick={handleDelete}
                    className="flex w-full items-center gap-2 px-3 py-2 text-sm text-destructive hover:bg-accent"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete Watchlist
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
