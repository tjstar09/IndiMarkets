/**
 * SectorPerformance - Sector-wise performance cards
 * Shows sector name, change %, advance/decline counts
 */

import { BarChart3, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { WidgetCard } from './WidgetCard';
import { useHeatmap } from '@/services/hooks';
import { formatPriceChangePercent } from '@/utils/formatters';

interface SectorPerformanceProps {
  loading?: boolean;
}

export function SectorPerformance({ loading = false }: SectorPerformanceProps) {
  const { data: sectorData, isLoading, error } = useHeatmap();

  const sortedData = [...(sectorData || [])].sort((a, b) => b.changePercent - a.changePercent);

  return (
    <WidgetCard
      title="Sector Performance"
      subtitle="Today's live sector heatmap"
      icon={<BarChart3 size={16} />}
      loading={loading || isLoading}
      error={error?.message || null}
      action={
        <Link
          to="/heatmap"
          className="flex items-center gap-1 text-xs text-primary hover:underline"
        >
          Full heatmap <ArrowUpRight size={12} />
        </Link>
      }
      skeletonType="card"
      maxHeight="400px"
    >
      <div className="p-2 space-y-1">
        {sortedData.map((sector) => {
          const isPositive = sector.changePercent >= 0;
          const totalStocks = sector.advanceCount + sector.declineCount + sector.unchangedCount;
          const advancePercent = totalStocks > 0 ? (sector.advanceCount / totalStocks) * 100 : 50;

          return (
            <div
              key={sector.name}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-accent/50 transition-colors"
            >
              {/* Sector name */}
              <div className="w-24 flex-shrink-0">
                <p className="font-medium text-sm text-foreground truncate">{sector.name}</p>
              </div>

              {/* Advance/Decline bar */}
              <div className="flex-1 min-w-0">
                <div className="h-2 rounded-full bg-border overflow-hidden flex">
                  <div
                    className="h-full bg-green-500/70 transition-[width] duration-500"
                    style={{ width: `${advancePercent}%` }}
                  />
                  <div
                    className="h-full bg-red-500/70 transition-[width] duration-500"
                    style={{ width: `${100 - advancePercent}%` }}
                  />
                </div>
                <div className="flex justify-between mt-1">
                  <span className="text-[10px] text-green-500 tabular-nums">{sector.advanceCount}↑</span>
                  <span className="text-[10px] text-muted-foreground tabular-nums">{totalStocks}</span>
                  <span className="text-[10px] text-red-500 tabular-nums">{sector.declineCount}↓</span>
                </div>
              </div>

              {/* Change % */}
              <div className="text-right w-20 flex-shrink-0">
                <span
                  className={cn(
                    'font-mono text-sm font-semibold tabular-nums px-2 py-0.5 rounded',
                    isPositive
                      ? 'text-green-500 bg-green-500/10'
                      : 'text-red-500 bg-red-500/10'
                  )}
                >
                  {formatPriceChangePercent(sector.changePercent)}
                </span>
              </div>
            </div>
          );
        })}
        {sortedData.length === 0 && !isLoading && (
          <div className="p-8 text-center text-sm text-muted-foreground">
            No sector performance data available.
          </div>
        )}
      </div>
    </WidgetCard>
  );
}
