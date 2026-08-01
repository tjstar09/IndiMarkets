/**
 * StockHeader - Stock detail header with symbol, name, LTP, change
 * Full-width header banner at the top of the stock page
 */

import { Star, Bell, Share2 } from 'lucide-react';
import { cn } from '@/utils/cn';
import { formatPrice, formatPriceChange, formatPriceChangePercent, formatVolume, formatMarketCap } from '@/utils/formatters';
import type { Exchange } from '@/types/stock';

interface StockHeaderProps {
  symbol: string;
  name: string;
  exchange: Exchange;
  ltp: number;
  change: number;
  changePercent: number;
  open?: number;
  high?: number;
  low?: number;
  prevClose?: number;
  volume?: number;
  marketCap?: number;
  isin?: string;
  onAddToWatchlist?: () => void;
  onSetAlert?: () => void;
  isFavorited?: boolean;
}

export function StockHeader({
  symbol,
  name,
  exchange,
  ltp,
  change,
  changePercent,
  open,
  high,
  low,
  prevClose,
  volume,
  marketCap,
  isin,
  onAddToWatchlist,
  onSetAlert,
  isFavorited = false,
}: StockHeaderProps) {
  const isPositive = change >= 0;

  return (
    <div className="bg-card border-b border-border">
      <div className="p-4">
        {/* Top row: Symbol, Name, Actions */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-xl font-bold text-foreground truncate">{symbol}</h1>
              <span className="text-xs px-2 py-0.5 rounded bg-muted text-muted-foreground font-medium">
                {exchange}
              </span>
              {isin && (
                <span className="text-[10px] text-muted-foreground hidden sm:inline">
                  ISIN: {isin}
                </span>
              )}
            </div>
            <p className="text-sm text-muted-foreground truncate">{name}</p>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={onAddToWatchlist}
              className={cn(
                'p-2 rounded-lg border transition-colors',
                isFavorited
                  ? 'border-amber-500/30 bg-amber-500/10 text-amber-500'
                  : 'border-border hover:bg-accent text-muted-foreground hover:text-foreground'
              )}
              title={isFavorited ? 'Remove from watchlist' : 'Add to watchlist'}
            >
              <Star size={16} fill={isFavorited ? 'currentColor' : 'none'} />
            </button>
            <button
              onClick={onSetAlert}
              className="p-2 rounded-lg border border-border hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
              title="Set price alert"
            >
              <Bell size={16} />
            </button>
            <button
              className="p-2 rounded-lg border border-border hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
              title="Share"
            >
              <Share2 size={16} />
            </button>
          </div>
        </div>

        {/* Price row */}
        <div className="mt-4 flex items-end gap-4 flex-wrap">
          <div>
            <p className="font-mono text-3xl font-bold tabular-nums">
              {formatPrice(ltp)}
            </p>
          </div>
          <div className="flex items-center gap-2 pb-1">
            <span
              className={cn(
                'font-mono text-lg font-semibold tabular-nums',
                isPositive ? 'text-green-500' : 'text-red-500'
              )}
            >
              {formatPriceChange(change)}
            </span>
            <span
              className={cn(
                'font-mono text-sm font-semibold tabular-nums px-2 py-0.5 rounded',
                isPositive
                  ? 'bg-green-500/10 text-green-500'
                  : 'bg-red-500/10 text-red-500'
              )}
            >
              {formatPriceChangePercent(changePercent)}
            </span>
          </div>
        </div>

        {/* Key stats row */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {[
            { label: 'Open', value: open != null ? formatPrice(open) : '-' },
            { label: 'High', value: high != null ? formatPrice(high) : '-' },
            { label: 'Low', value: low != null ? formatPrice(low) : '-' },
            { label: 'Prev Close', value: prevClose != null ? formatPrice(prevClose) : '-' },
            { label: 'Volume', value: volume != null ? formatVolume(volume) : '-' },
            { label: 'Mkt Cap', value: marketCap != null ? formatMarketCap(marketCap) : '-' },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-[11px] text-muted-foreground uppercase tracking-wider">{stat.label}</p>
              <p className="font-mono text-sm font-semibold tabular-nums mt-0.5">{stat.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
