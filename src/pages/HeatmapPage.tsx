import { useState } from 'react';
import { Map, TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { formatIndianNumber, formatChangePercent } from '@/types/screener';
import { useHeatmap } from '@/services/hooks';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';

function getHeatmapColor(changePercent: number): string {
  if (changePercent >= 4) return 'bg-green-600';
  if (changePercent >= 2) return 'bg-green-500';
  if (changePercent >= 0.5) return 'bg-green-400';
  if (changePercent >= -0.5) return 'bg-gray-600';
  if (changePercent >= -2) return 'bg-red-400';
  if (changePercent >= -4) return 'bg-red-500';
  return 'bg-red-600';
}

function getHeatmapTextColor(changePercent: number): string {
  return Math.abs(changePercent) >= 2 ? 'text-white' : 'text-foreground';
}

export function HeatmapPage() {
  const [selectedSector, setSelectedSector] = useState<string | null>(null);
  const { data: sectorData, isLoading, error, refetch, isRefetching } = useHeatmap();

  const displaySectors = selectedSector
    ? (sectorData || []).filter((s) => s.name === selectedSector)
    : (sectorData || []);

  return (
    <div className="p-4 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Map className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Market Heatmap</h1>
            <p className="text-sm text-muted-foreground">Live sector performance visualization</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => refetch()}
            disabled={isRefetching}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs font-medium hover:bg-muted/50 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={cn('h-3.5 w-3.5', isRefetching && 'animate-spin')} />
            Refresh
          </button>
          {selectedSector && (
            <button
              onClick={() => setSelectedSector(null)}
              className="text-sm text-primary hover:text-primary/80 transition-colors"
            >
              ← All sectors
            </button>
          )}
        </div>
      </div>

      {/* Sector Legend */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-6 rounded bg-green-600" /> +4%+
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-6 rounded bg-green-500" /> +2%
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-6 rounded bg-green-400" /> +0.5%
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-6 rounded bg-gray-600" /> 0%
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-6 rounded bg-red-400" /> -0.5%
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-6 rounded bg-red-500" /> -2%
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-6 rounded bg-red-600" /> -4%+
        </div>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="space-y-4">
          <LoadingSkeleton type="heatmap" />
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-center text-red-500">
          <p className="font-semibold">Failed to load market heatmap</p>
          <p className="text-xs mt-1 opacity-80">{error instanceof Error ? error.message : 'Unknown error'}</p>
        </div>
      )}

      {/* Heatmap Grid */}
      {!isLoading && !error && (
        <div className="space-y-3">
          {displaySectors.map((sector) => (
            <div
              key={sector.name}
              className={cn(
                'rounded-xl border border-border overflow-hidden transition-colors',
                selectedSector && 'border-primary/50'
              )}
            >
              {/* Sector Header */}
              <button
                onClick={() => setSelectedSector(selectedSector === sector.name ? null : sector.name)}
                className={cn(
                  'w-full flex items-center justify-between px-4 py-2.5 transition-colors',
                  getHeatmapColor(sector.changePercent),
                  getHeatmapTextColor(sector.changePercent)
                )}
              >
                <span className="font-semibold text-sm">{sector.name} ({sector.stocksCount} stocks)</span>
                <span className="flex items-center gap-1 text-sm font-bold">
                  {sector.changePercent >= 0 ? (
                    <TrendingUp className="h-3.5 w-3.5" />
                  ) : (
                    <TrendingDown className="h-3.5 w-3.5" />
                  )}
                  {formatChangePercent(sector.changePercent)}
                </span>
              </button>

              {/* Stocks Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-1 p-1 bg-background">
                {sector.stocks.map((stock) => {
                  const size = Math.max(60, Math.min(120, (stock.marketCap || 100000) / 50000));
                  return (
                    <Link
                      key={stock.symbol}
                      to={`/stock/${stock.symbol}`}
                      className={cn(
                        'flex flex-col items-center justify-center rounded-lg p-2 transition-colors hover:ring-2 hover:ring-primary/50 cursor-pointer',
                        getHeatmapColor(stock.changePercent),
                        getHeatmapTextColor(stock.changePercent)
                      )}
                      style={{ minHeight: `${size}px` }}
                    >
                      <span className="text-xs font-bold">{stock.symbol}</span>
                      <span className="text-[10px] opacity-80">{formatChangePercent(stock.changePercent)}</span>
                      <span className="text-[9px] opacity-60 mt-0.5">{formatIndianNumber(stock.marketCap)}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
          {displaySectors.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              No sector data available. Make sure the backend server is running (`npm run server`).
            </div>
          )}
        </div>
      )}
    </div>
  );
}
