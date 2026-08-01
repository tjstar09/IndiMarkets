/**
 * WatchlistsPage - Watchlist management
 */

import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';

export function WatchlistsPage() {
  return (
    <div className="p-4 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Watchlists</h1>
        <span className="text-sm text-muted-foreground">Manage your watchlists</span>
      </div>
      <LoadingSkeleton type="watchlist" />
    </div>
  );
}