/**
 * HomePage - Dashboard with market overview
 * Main landing page with market indices, gainers/losers, sector performance
 */

import { MarketIndices, TopGainers, TopLosers, SectorPerformance } from '@/components/dashboard';

export function HomePage() {
  return (
    <div className="p-4 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Market overview and key metrics</p>
        </div>
        <span className="text-xs text-muted-foreground tabular-nums">
          {new Date().toLocaleDateString('en-IN', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </span>
      </div>

      {/* Market Indices - Full width */}
      <MarketIndices />

      {/* Gainers & Losers - Side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <TopGainers limit={10} />
        <TopLosers limit={10} />
      </div>

      {/* Sector Performance - Full width */}
      <SectorPerformance />
    </div>
  );
}
