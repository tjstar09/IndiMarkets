/**
 * CalculatorsPage - Financial calculators
 */

import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';

export function CalculatorsPage() {
  return (
    <div className="p-4 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Calculators</h1>
        <span className="text-sm text-muted-foreground">Investment tools</span>
      </div>
      <LoadingSkeleton type="calculators" />
    </div>
  );
}