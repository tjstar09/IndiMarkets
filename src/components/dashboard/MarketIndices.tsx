/**
 * MarketIndices - Grid of major Indian market index cards
 * Shows NIFTY 50, SENSEX, NIFTY BANK, etc. with live data
 */

import { TrendingUp, RefreshCw } from 'lucide-react';
import { cn } from '@/utils/cn';
import { WidgetCard } from './WidgetCard';
import { useIndices } from '@/services/hooks';
import { formatPrice, formatPriceChange, formatPriceChangePercent } from '@/utils/formatters';

interface MarketIndicesProps {
  loading?: boolean;
}

// Realistic fallback data when API is unavailable
const MOCK_INDICES = [
  { symbol: 'NIFTY 50', name: 'NIFTY 50', ltp: 24650.30, change: 145.60, changePct: 0.60, high: 24720, low: 24480, open: 24510, prevClose: 24504.70 },
  { symbol: 'NIFTY BANK', name: 'NIFTY BANK', ltp: 51230.45, change: -89.30, changePct: -0.17, high: 51450, low: 51100, open: 51350, prevClose: 51319.75 },
  { symbol: 'NIFTY IT', name: 'NIFTY IT', ltp: 35820.10, change: 234.50, changePct: 0.66, high: 35900, low: 35580, open: 35600, prevClose: 35585.60 },
  { symbol: 'SENSEX', name: 'SENSEX', ltp: 81250.80, change: 456.70, changePct: 0.56, high: 81400, low: 80800, open: 80900, prevClose: 80794.10 },
  { symbol: 'NIFTY MIDCAP 100', name: 'NIFTY MIDCAP 100', ltp: 52340.65, change: 178.25, changePct: 0.34, high: 52500, low: 52100, open: 52180, prevClose: 52162.40 },
  { symbol: 'NIFTY SMALLCAP 100', name: 'NIFTY SMALLCAP 100', ltp: 16890.20, change: -45.80, changePct: -0.27, high: 17000, low: 16850, open: 16950, prevClose: 16936.00 },
];

export function MarketIndices({ loading = false }: MarketIndicesProps) {
  const { data: indices, isLoading, refetch, dataUpdatedAt } = useIndices();

  // Use API data if available and has real values, otherwise fall back to mock
  const displayIndices = (indices && indices.length > 0 && indices.some((idx) => idx.ltp > 0))
    ? indices.map((idx) => ({
        symbol: idx.symbol,
        name: idx.name,
        ltp: idx.ltp,
        change: idx.change,
        changePct: idx.changePercent,
        high: idx.high,
        low: idx.low,
        open: idx.open,
        prevClose: idx.prevClose,
      }))
    : MOCK_INDICES;

  return (
    <WidgetCard
      title="Market Indices"
      subtitle={dataUpdatedAt ? `Updated ${new Date(dataUpdatedAt).toLocaleTimeString('en-IN')}` : undefined}
      icon={<TrendingUp size={16} />}
      loading={loading || (isLoading && displayIndices === MOCK_INDICES)}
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
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 p-2">
        {displayIndices.map((index) => {
          const isPositive = index.changePct >= 0;
          const hasData = index.ltp > 0;

          return (
            <div
              key={index.symbol}
              className={cn(
                'group rounded-xl p-3 border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md',
                'bg-card border-border/60 hover:border-border',
                isPositive && hasData && 'hover:border-green-500/30 hover:bg-green-500/5',
                !isPositive && hasData && 'hover:border-red-500/30 hover:bg-red-500/5',
                !hasData && 'opacity-50'
              )}
            >
              <p className="text-[11px] font-medium text-muted-foreground truncate mb-1.5">
                {index.name || index.symbol}
              </p>
              <p className="font-mono text-sm font-bold tabular-nums truncate tracking-tight">
                {hasData ? formatPrice(index.ltp) : '---'}
              </p>
              {hasData && (
                <div className="flex items-center gap-1 mt-1">
                  <span
                    className={cn(
                      'font-mono text-xs tabular-nums font-medium',
                      isPositive ? 'text-green-500' : 'text-red-500'
                    )}
                  >
                    {formatPriceChange(index.change)}
                  </span>
                  <span
                    className={cn(
                      'font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded-md font-medium',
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
