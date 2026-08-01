/**
 * WatchlistTable - Table displaying watchlist items
 * Supports sorting, column visibility, and inline actions
 */

import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Star,
  Trash2,
  Plus,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { useWatchlistStore } from '@/store/useWatchlistStore';
import {
  formatPrice,
  formatPriceChange,
  formatPriceChangePercent,
  formatVolume,
  formatMarketCap,
} from '@/utils/formatters';
import { WATCHLIST_COLUMNS, type WatchlistColumn } from '@/config/constants';

interface WatchlistTableProps {
  searchQuery: string;
}

export function WatchlistTable({ searchQuery }: WatchlistTableProps) {
  const navigate = useNavigate();

  const {
    watchlists,
    activeWatchlistId,
    setSort,
    removeFromWatchlist,
    toggleFavorite,
    favorites,
  } = useWatchlistStore();

  const activeWatchlist = watchlists.find((wl) => wl.id === activeWatchlistId);

  // Filter and sort items
  const filteredItems = useMemo(() => {
    if (!activeWatchlist) return [];

    let items = [...activeWatchlist.items];

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      items = items.filter(
        (item) =>
          item.symbol.toLowerCase().includes(query) ||
          item.name.toLowerCase().includes(query)
      );
    }

    // Apply sorting
    if (activeWatchlist.sortBy) {
      const sortBy = activeWatchlist.sortBy;
      const order = activeWatchlist.sortOrder === 'asc' ? 1 : -1;

      items.sort((a, b) => {
        const aVal = a[sortBy as keyof typeof a];
        const bVal = b[sortBy as keyof typeof b];

        if (aVal == null && bVal == null) return 0;
        if (aVal == null) return 1;
        if (bVal == null) return -1;

        if (typeof aVal === 'string' && typeof bVal === 'string') {
          return aVal.localeCompare(bVal) * order;
        }
        return (Number(aVal) - Number(bVal)) * order;
      });
    }

    return items;
  }, [activeWatchlist, searchQuery]);

  // Get visible columns
  const visibleColumns = useMemo(() => {
    if (!activeWatchlist) return [];
    return WATCHLIST_COLUMNS.filter((col) =>
      activeWatchlist.visibleColumns.includes(col.key)
    );
  }, [activeWatchlist]);

  const handleSort = (column: WatchlistColumn) => {
    if (!activeWatchlistId) return;

    const newOrder =
      activeWatchlist?.sortBy === column && activeWatchlist?.sortOrder === 'desc'
        ? 'asc'
        : 'desc';

    setSort(activeWatchlistId, column, newOrder);
  };

  const handleRowClick = (symbol: string) => {
    navigate(`/stock/${symbol}`);
  };

  const handleRemoveItem = (itemId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeWatchlistId) {
      removeFromWatchlist(activeWatchlistId, itemId);
    }
  };

  const handleToggleFavorite = (symbol: string, exchange: string, name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite(symbol, exchange, name);
  };

  const isFavorited = (symbol: string, exchange: string) => {
    return favorites.some((f) => f.symbol === symbol && f.exchange === exchange);
  };

  const renderCellValue = (item: Record<string, unknown>, column: WatchlistColumn) => {
    const value = item[column];

    switch (column) {
      case 'symbol':
        return (
          <span className="font-mono font-semibold text-foreground">
            {String(value)}
          </span>
        );
      case 'name':
        return (
          <span className="text-muted-foreground truncate max-w-[150px]">
            {String(value)}
          </span>
        );
      case 'ltp':
        return <span className="font-medium">{formatPrice(Number(value) || 0)}</span>;
      case 'change':
        return (
          <span
            className={cn(
              'font-medium',
              (Number(value) || 0) >= 0 ? 'text-up' : 'text-down'
            )}
          >
            {formatPriceChange(Number(value) || 0)}
          </span>
        );
      case 'change_pct':
        return (
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium',
              (Number(value) || 0) >= 0
                ? 'bg-up/10 text-up'
                : 'bg-down/10 text-down'
            )}
          >
            {(Number(value) || 0) >= 0 ? (
              <ArrowUp className="h-3 w-3" />
            ) : (
              <ArrowDown className="h-3 w-3" />
            )}
            {formatPriceChangePercent(Number(value) || 0)}
          </span>
        );
      case 'volume':
        return <span className="text-muted-foreground">{formatVolume(Number(value) || 0)}</span>;
      case 'market_cap':
        return <span className="text-muted-foreground">{formatMarketCap(Number(value) || 0)}</span>;
      case 'high':
      case 'low':
      case 'open':
      case 'prev_close':
        return <span>{formatPrice(Number(value) || 0)}</span>;
      case 'pe':
      case 'pb':
      case 'div_yield':
      case 'beta':
        return <span>{Number(value)?.toFixed(2) || '-'}</span>;
      case '52w_high':
      case '52w_low':
        return <span>{formatPrice(Number(value) || 0)}</span>;
      case 'sector':
        return <span className="text-muted-foreground">{String(value) || '-'}</span>;
      default:
        return <span>{String(value || '-')}</span>;
    }
  };

  // Empty state
  if (!activeWatchlist || filteredItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4">
        <div className="rounded-full bg-muted p-4 mb-4">
          <Plus className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-medium text-foreground mb-1">
          {searchQuery ? 'No stocks found' : 'No stocks in this watchlist'}
        </h3>
        <p className="text-sm text-muted-foreground text-center max-w-sm">
          {searchQuery
            ? 'Try a different search term'
            : 'Add stocks to this watchlist to track their prices and performance'}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border">
            {visibleColumns.map((col) => (
              <th
                key={col.key}
                className={cn(
                  'px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider',
                  col.key !== 'symbol' && col.key !== 'name' && 'text-right',
                  activeWatchlist.sortBy === col.key && 'text-foreground'
                )}
              >
                <button
                  onClick={() => handleSort(col.key)}
                  className="flex items-center gap-1 hover:text-foreground"
                >
                  {col.label}
                  {activeWatchlist.sortBy === col.key ? (
                    activeWatchlist.sortOrder === 'asc' ? (
                      <ArrowUp className="h-3 w-3" />
                    ) : (
                      <ArrowDown className="h-3 w-3" />
                    )
                  ) : (
                    <ArrowUpDown className="h-3 w-3 opacity-50" />
                  )}
                </button>
              </th>
            ))}
            <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider w-20">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {filteredItems.map((item) => (
            <tr
              key={item.id}
              onClick={() => handleRowClick(item.symbol)}
              className="border-b border-border hover:bg-accent/50 cursor-pointer transition-colors"
            >
              {visibleColumns.map((col) => (
                <td
                  key={col.key}
                  className={cn(
                    'px-4 py-3 text-sm',
                    col.key !== 'symbol' && col.key !== 'name' && 'text-right'
                  )}
                >
                  {renderCellValue(item as unknown as Record<string, unknown>, col.key)}
                </td>
              ))}
              <td className="px-4 py-3 text-right">
                <div className="flex items-center justify-end gap-1">
                  <button
                    onClick={(e) =>
                      handleToggleFavorite(item.symbol, item.exchange, item.name, e)
                    }
                    className={cn(
                      'p-1 rounded hover:bg-accent',
                      isFavorited(item.symbol, item.exchange)
                        ? 'text-yellow-500'
                        : 'text-muted-foreground'
                    )}
                  >
                    <Star
                      className="h-4 w-4"
                      fill={isFavorited(item.symbol, item.exchange) ? 'currentColor' : 'none'}
                    />
                  </button>
                  <button
                    onClick={(e) => handleRemoveItem(item.id, e)}
                    className="p-1 rounded text-muted-foreground hover:text-destructive hover:bg-accent"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
