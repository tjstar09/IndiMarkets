/**
 * WatchlistsPage - Watchlist management
 * Full page with sidebar, header, and table
 */

import { useState } from 'react';
import {
  WatchlistSidebar,
  WatchlistHeader,
  WatchlistTable,
  CreateWatchlistDialog,
} from '@/components/watchlist';

export function WatchlistsPage() {
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      {/* Sidebar */}
      <WatchlistSidebar onCreateWatchlist={() => setShowCreateDialog(true)} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <WatchlistHeader
          onAddStock={() => {/* TODO: Add stock dialog */}}
          onSettings={() => {/* TODO: Settings panel */}}
        />

        {/* Table */}
        <div className="flex-1 overflow-y-auto">
          <WatchlistTable searchQuery="" />
        </div>
      </div>

      {/* Create Dialog */}
      <CreateWatchlistDialog
        open={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
      />
    </div>
  );
}
