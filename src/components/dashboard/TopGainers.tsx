/**
 * TopGainers - Table of top gaining stocks
 * Shows top 5 stocks sorted by positive change percentage
 */

import { TrendingUp, ArrowUpRight, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { WidgetCard } from './WidgetCard';
import { StockQuoteRow } from './StockQuoteRow';
import { useTrendingTop5 } from '@/services/hooks';

interface TopGainersProps {
  limit?: number;
  loading?: boolean;
}

export function TopGainers({ limit = 5, loading = false }: TopGainersProps) {
  const { data, isLoading, error, refetch } = useTrendingTop5();

  const gainers = (data?.topGainers || []).slice(0, limit);

  return (
    <WidgetCard
      title="Top Gainers"
      subtitle={`Top ${limit} by gain %`}
      icon={<TrendingUp size={16} className="text-green-500" />}
      loading={loading || isLoading}
      error={error?.message || null}
      action={
        <div className="flex items-center gap-2">
          <button
            onClick={() => refetch()}
            disabled={isLoading}
            className="flex items-center gap-1 text-xs text-primary hover:underline disabled:opacity-50"
            title="Refresh data"
          >
            <RefreshCw size={12} className={isLoading ? 'animate-spin' : ''} />
            Refresh
          </button>
          <Link
            to="/screener?sort=gainers"
            className="flex items-center gap-1 text-xs text-primary hover:underline"
          >
            View all <ArrowUpRight size={12} />
          </Link>
        </div>
      }
      skeletonType="table"
      maxHeight="400px"
    >
      <div>
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-muted/30">
          <span className="text-xs font-medium text-muted-foreground w-1/3">Stock</span>
          <span className="text-xs font-medium text-muted-foreground text-right w-1/3">LTP</span>
          <span className="text-xs font-medium text-muted-foreground text-right w-1/3">Change</span>
        </div>
        {/* Rows */}
        {gainers.map((stock) => (
          <StockQuoteRow
            key={stock.symbol}
            symbol={stock.symbol}
            name={stock.name}
            exchange={stock.exchange as 'NSE' | 'BSE'}
            ltp={stock.ltp}
            change={stock.change}
            changePercent={stock.changePercent}
            volume={stock.volume}
          />
        ))}
        {gainers.length === 0 && !loading && !isLoading && (
          <div className="p-8 text-center text-sm text-muted-foreground">
            No live gainer data available. Ensure backend server is running.
          </div>
        )}
      </div>
    </WidgetCard>
  );
}
