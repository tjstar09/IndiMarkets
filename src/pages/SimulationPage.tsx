/**
 * SimulationPage - Paper trading simulation
 */

import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';

export function SimulationPage() {
  return (
    <div className="p-4 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Paper Trading</h1>
        <span className="text-sm text-muted-foreground">Virtual portfolio</span>
      </div>
      <LoadingSkeleton type="simulation" />
    </div>
  );
}