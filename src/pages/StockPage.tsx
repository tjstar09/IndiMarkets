/**
 * StockPage - Stock detail page
 */

import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { useParams } from 'react-router-dom';

export function StockPage() {
  const { symbol } = useParams<{ symbol: string }>();
  return (
    <div className="p-4 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{symbol || 'Stock'}</h1>
        <span className="text-sm text-muted-foreground">Stock Details</span>
      </div>
      <LoadingSkeleton type="stock" />
    </div>
  );
}