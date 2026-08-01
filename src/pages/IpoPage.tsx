/**
 * IpoPage - IPO calendar
 */

import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';

export function IpoPage() {
  return (
    <div className="p-4 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">IPO Calendar</h1>
        <span className="text-sm text-muted-foreground">Upcoming IPOs</span>
      </div>
      <LoadingSkeleton type="ipo" />
    </div>
  );
}