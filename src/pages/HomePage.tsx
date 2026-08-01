/**
 * HomePage - Dashboard with market overview
 */

import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';

export function HomePage() {
  return (
    <div className="p-4 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <span className="text-sm text-muted-foreground">Market Overview</span>
      </div>
      <LoadingSkeleton type="page" />
    </div>
  );
}