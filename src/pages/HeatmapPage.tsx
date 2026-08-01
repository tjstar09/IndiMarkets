/**
 * HeatmapPage - Sector heatmap
 */

import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';

export function HeatmapPage() {
  return (
    <div className="p-4 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Heatmap</h1>
        <span className="text-sm text-muted-foreground">Sector performance</span>
      </div>
      <LoadingSkeleton type="heatmap" />
    </div>
  );
}