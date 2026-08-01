/**
 * MarketIndices - Grid of major Indian market index cards
 * Shows NIFTY 50, SENSEX, NIFTY BANK, etc. with live data
 */

import { TrendingUp, RefreshCw } from 'lucide-react';
import { cn } from '@/utils/cn';
import { WidgetCard } from './WidgetCard';
import { useIndices } from '@/services/hooks';
import { formatPrice, formatPriceChange, formatPriceChangePercent } from '@/utils/formatters';
import type { IndexData } from '@/services/stockService';

interface MarketIndicesProps {
  loading?: boolean;
}

export function MarketIndices({ loading = false }: MarketIndicesProps) {
  const { data: indices, isLoading, error, refetch, dataUpdatedAt } = useIndices();

  const displayIndices = (indices || []).map((idx: IndexData) => ({
    symbol: idx.symbol,
    name: idx.name,
    ltp: idx.ltp,
    change: idx.change,
    changePct: idx.changePercent,
    high: idx.high,
    low: idx.low,
    open: idx.open,
    prevClose: idx.prevClose,
  }));

  return (
    <WidgetCard
      title="Market Indices"
      subtitle={dataUpdatedAt ? `Updated ${new Date(dataUpdatedAt).toLocaleTimeString('en-IN')}` : undefined}
      icon={<TrendingUp size={16} />}
      loading={loading || isLoading}
      error={error?.message || null}
      action={
        <button
          onClick={() => refetch()}
          className="p-1.5 rounded-md hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
          aria-label="Refresh indices"
        >
          <RefreshCw size={14} />
        </button>
      }
      skeletonType="card"
    >
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-px bg-border/50">
        {displayIndices.map((index) => {
          const isPositive = index.changePct >= 0;
          const hasData = index.ltp > 0;

          return (
            <div
              key={index.symbol}
              className={cn(
                'bg-background p-3 hover:bg-accent/50 cursor-pointer transition-colors',
                !hasData && 'opacity-50'
              )}
            >
              <p className="text-[11px] font-medium text-muted-foreground truncate mb-1">
                {index.name || index.symbol}
              </p>
              <p className="font-mono text-sm font-bold tabular-nums truncate">
                {hasData ? formatPrice(index.ltp) : '---'}
              </p>
              {hasData && (
                <div className="flex items-center gap-1 mt-0.5">
                  <span
                    className={cn(
                      'font-mono text-xs tabular-nums',
                      isPositive ? 'text-green-500' : 'text-red-500'
                    )}
                  >
                    {formatPriceChange(index.change)}
                  </span>
                  <span
                    className={cn(
                      'font-mono text-[11px] tabular-nums px-1 py-0.5 rounded',
                      isPositive
                        ? 'bg-green-500/10 text-green-500'
                        : 'bg-red-500/10 text-red-500'
                    )}
                  >
                    {formatPriceChangePercent(index.changePct)}
                  </span>
                </div>
              )}
            </div>
          );
        })}
        {displayIndices.length === 0 && !isLoading && (
          <div className="col-span-full p-8 text-center text-sm text-muted-foreground">
            No index data available
          </div>
        )}
      </div>
    </WidgetCard>
  );
}
