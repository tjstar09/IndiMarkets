/**
 * MarketIndices - Grid of major Indian market index cards
 * Shows NIFTY 50, SENSEX, NIFTY BANK, etc. with live data
 */

import { TrendingUp, RefreshCw } from 'lucide-react';
import { cn } from '@/utils/cn';
import { WidgetCard } from './WidgetCard';
import { useDashboardStore } from '@/store/useDashboardStore';
import { formatPrice, formatPriceChange, formatPriceChangePercent } from '@/utils/formatters';
import { DEFAULT_DASHBOARD_INDICES } from '@/config/constants';

interface MarketIndicesProps {
  loading?: boolean;
}

export function MarketIndices({ loading = false }: MarketIndicesProps) {
  const { indices, lastUpdated } = useDashboardStore();

  // Use store data if available, otherwise show placeholder indices
  const displayIndices = indices.length > 0
    ? indices
    : DEFAULT_DASHBOARD_INDICES.map((symbol) => ({
        symbol,
        name: symbol,
        exchange: 'NSE' as const,
        ltp: 0,
        change: 0,
        changePct: 0,
        high: 0,
        low: 0,
        open: 0,
        prevClose: 0,
        timestamp: 0,
        category: 'broad' as const,
      }));

  const handleRefresh = () => {
    // TODO: Trigger real data fetch via React Query
  };

  return (
    <WidgetCard
      title="Market Indices"
      subtitle={lastUpdated.indices ? `Updated ${new Date(lastUpdated.indices).toLocaleTimeString('en-IN')}` : undefined}
      icon={<TrendingUp size={16} />}
      loading={loading}
      action={
        <button
          onClick={handleRefresh}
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
      </div>
    </WidgetCard>
  );
}
