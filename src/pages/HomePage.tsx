/**
 * HomePage - Dashboard with market overview
 * Main landing page with market indices, gainers/losers, sector performance
 */

import { MarketIndices, TopGainers, TopLosers, SectorPerformance } from '@/components/dashboard';

export function HomePage() {
  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-xs font-medium text-green-500 uppercase tracking-widest">
              Market Open
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            Dashboard
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Market overview and key metrics</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground tabular-nums">
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
          <p className="text-[11px] text-muted-foreground/70 mt-0.5 tabular-nums">
            Last updated: {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
      </div>

      {/* Market Indices - Full width */}
      <MarketIndices />

      {/* Gainers & Losers - Side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TopGainers limit={10} />
        <TopLosers limit={10} />
      </div>

      {/* Sector Performance - Full width */}
      <SectorPerformance />
    </div>
  );
}
