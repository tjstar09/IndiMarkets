/**
 * NewsPage - News aggregation
 */

import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';

export function NewsPage() {
  return (
    <div className="p-4 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">News</h1>
        <span className="text-sm text-muted-foreground">Market news</span>
      </div>
      <LoadingSkeleton type="news" />
    </div>
  );
}