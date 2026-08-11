/**
 * StockQuoteRow - Single stock/index row for dashboard lists
 * Shows symbol, name, LTP, change with color coding
 */

import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { formatPrice, formatPriceChange, formatPriceChangePercent } from '@/utils/formatters';
import type { Exchange } from '@/types/stock';

interface StockQuoteRowProps {
  symbol: string;
  name?: string;
  exchange?: Exchange;
  ltp: number;
  change: number;
  changePercent: number;
  volume?: number;
  showSparkline?: boolean;
  sparklineData?: number[];
  className?: string;
}

export function StockQuoteRow({
  symbol,
  name,
  exchange,
  ltp,
  change,
  changePercent,
  className,
}: StockQuoteRowProps) {
  const isPositive = change >= 0;

  return (
    <Link
      to={`/stock/${symbol}`}
      className={cn(
        'group flex items-center justify-between px-4 py-2.5 hover:bg-accent/50 transition-colors border-b border-border/50 last:border-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        className
      )}
    >
      {/* Left: Symbol & Name */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm text-foreground truncate group-hover:text-primary transition-colors">{symbol}</span>
          {exchange && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-muted text-muted-foreground font-medium">
              {exchange}
            </span>
          )}
        </div>
        {name && (
          <p className="text-xs text-muted-foreground truncate mt-0.5">{name}</p>
        )}
      </div>

      {/* Right: Price & Change */}
      <div className="text-right ml-4 flex-shrink-0">
        <p className="font-mono text-sm font-semibold tabular-nums tracking-tight">
          {formatPrice(ltp)}
        </p>
        <div className="flex items-center justify-end gap-1.5 mt-0.5">
          <span
            className={cn(
              'font-mono text-xs tabular-nums font-medium',
              isPositive ? 'text-green-500' : 'text-red-500'
            )}
          >
            {formatPriceChange(change)}
          </span>
          <span
            className={cn(
              'font-mono text-xs tabular-nums px-1.5 py-0.5 rounded-md font-medium',
              isPositive
                ? 'bg-green-500/10 text-green-500'
                : 'bg-red-500/10 text-red-500'
            )}
          >
            {formatPriceChangePercent(changePercent)}
          </span>
        </div>
      </div>
    </Link>
  );
}
