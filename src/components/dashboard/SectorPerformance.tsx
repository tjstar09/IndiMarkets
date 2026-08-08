/**
 * SectorPerformance - Sector-wise performance cards
 * Shows sector name, change %, advance/decline counts
 */

import { BarChart3, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { WidgetCard } from './WidgetCard';
import { useDashboardStore } from '@/store/useDashboardStore';
import { formatPriceChangePercent } from '@/utils/formatters';
import type { SectorPerformance as SectorPerformanceType } from '@/types/dashboard';

interface SectorPerformanceProps {
  loading?: boolean;
}

// Mock data for demonstration
const MOCK_SECTORS: SectorPerformanceType[] = [
  { sector: 'IT', changePct: 2.34, marketCap: 2850000, advanceCount: 12, declineCount: 3, unchangedCount: 1, topGainer: { symbol: 'HCLTECH', changePct: 4.5 }, topLoser: { symbol: 'MPHASIS', changePct: -1.2 }, stocksCount: 16, timestamp: Date.now() },
  { sector: 'Banking', changePct: 1.87, marketCap: 12400000, advanceCount: 18, declineCount: 5, unchangedCount: 2, topGainer: { symbol: 'HDFCBANK', changePct: 2.8 }, topLoser: { symbol: 'INDUSINDBK', changePct: -0.9 }, stocksCount: 25, timestamp: Date.now() },
  { sector: 'Pharma', changePct: 1.23, marketCap: 560000, advanceCount: 8, declineCount: 4, unchangedCount: 1, topGainer: { symbol: 'SUNPHARMA', changePct: 3.1 }, topLoser: { symbol: 'AUROPHARMA', changePct: -1.8 }, stocksCount: 13, timestamp: Date.now() },
  { sector: 'Auto', changePct: 0.98, marketCap: 1890000, advanceCount: 10, declineCount: 6, unchangedCount: 0, topGainer: { symbol: 'TATAMOTORS', changePct: 3.4 }, topLoser: { symbol: 'M&M', changePct: -1.5 }, stocksCount: 16, timestamp: Date.now() },
  { sector: 'FMCG', changePct: -0.45, marketCap: 4200000, advanceCount: 4, declineCount: 9, unchangedCount: 2, topGainer: { symbol: 'NESTLEIND', changePct: 1.2 }, topLoser: { symbol: 'BRITANNIA', changePct: -2.8 }, stocksCount: 15, timestamp: Date.now() },
  { sector: 'Metal', changePct: -1.23, marketCap: 980000, advanceCount: 2, declineCount: 11, unchangedCount: 0, topGainer: { symbol: 'TATASTEEL', changePct: 0.8 }, topLoser: { symbol: 'HINDALCO', changePct: -3.5 }, stocksCount: 13, timestamp: Date.now() },
  { sector: 'Energy', changePct: -1.89, marketCap: 3400000, advanceCount: 3, declineCount: 12, unchangedCount: 1, topGainer: { symbol: 'RELIANCE', changePct: 0.5 }, topLoser: { symbol: 'NTPC', changePct: -4.2 }, stocksCount: 16, timestamp: Date.now() },
  { sector: 'Realty', changePct: 0.56, marketCap: 450000, advanceCount: 6, declineCount: 4, unchangedCount: 0, topGainer: { symbol: 'DLF', changePct: 2.1 }, topLoser: { symbol: 'OBEROIRLTY', changePct: -1.0 }, stocksCount: 10, timestamp: Date.now() },
];

export function SectorPerformance({ loading = false }: SectorPerformanceProps) {
  const { sectorPerformance } = useDashboardStore();
  const data = sectorPerformance.length > 0 ? sectorPerformance : MOCK_SECTORS;

  // Sort by change percentage descending
  const sortedData = [...data].sort((a, b) => b.changePct - a.changePct);

  return (
    <WidgetCard
      title="Sector Performance"
      subtitle="Today's sector heatmap"
      icon={<BarChart3 size={16} />}
      loading={loading}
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
          const isPositive = sector.changePct >= 0;
          const totalStocks = sector.advanceCount + sector.declineCount + sector.unchangedCount;
          const advancePercent = totalStocks > 0 ? (sector.advanceCount / totalStocks) * 100 : 50;

          return (
            <div
              key={sector.sector}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-accent/50 transition-colors"
            >
              {/* Sector name */}
              <div className="w-24 flex-shrink-0">
                <p className="font-medium text-sm text-foreground truncate">{sector.sector}</p>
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
                  {formatPriceChangePercent(sector.changePct)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </WidgetCard>
  );
}
