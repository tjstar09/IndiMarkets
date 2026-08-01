import { cn } from '@/utils/cn';
import { formatINR } from '@/utils/formatters';
import { formatRelativeTime } from '@/utils/formatters';
import type { SimulationOrder } from '@/types/simulation';

interface OrdersTableProps {
  orders: SimulationOrder[];
  className?: string;
}

const statusColors: Record<string, string> = {
  FILLED: 'text-green-500 bg-green-500/10',
  PENDING: 'text-yellow-500 bg-yellow-500/10',
  CANCELLED: 'text-muted-foreground bg-muted',
  PARTIAL: 'text-blue-500 bg-blue-500/10',
  REJECTED: 'text-red-500 bg-red-500/10',
};

export function OrdersTable({ orders, className }: OrdersTableProps) {
  if (orders.length === 0) {
    return (
      <div className={cn('text-center py-8', className)}>
        <p className="text-sm text-muted-foreground">No orders yet</p>
      </div>
    );
  }

  return (
    <div className={cn('overflow-x-auto', className)}>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Symbol</th>
            <th className="px-3 py-2 text-center text-xs font-medium text-muted-foreground">Side</th>
            <th className="px-3 py-2 text-center text-xs font-medium text-muted-foreground">Type</th>
            <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Qty</th>
            <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Price</th>
            <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Charges</th>
            <th className="px-3 py-2 text-center text-xs font-medium text-muted-foreground">Status</th>
            <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Time</th>
          </tr>
        </thead>
        <tbody>
          {orders.slice().reverse().map((order) => (
            <tr key={order.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
              <td className="px-3 py-2.5">
                <span className="font-medium text-primary">{order.symbol}</span>
              </td>
              <td className="px-3 py-2.5 text-center">
                <span className={cn(
                  'px-1.5 py-0.5 text-xs rounded font-medium',
                  order.side === 'BUY' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'
                )}>
                  {order.side}
                </span>
              </td>
              <td className="px-3 py-2.5 text-center text-xs text-muted-foreground">{order.type}</td>
              <td className="px-3 py-2.5 text-right font-mono">{order.quantity}</td>
              <td className="px-3 py-2.5 text-right font-mono">
                {order.averageFillPrice > 0 ? formatINR(order.averageFillPrice) : order.price ? formatINR(order.price) : '-'}
              </td>
              <td className="px-3 py-2.5 text-right text-xs text-muted-foreground font-mono">
                {order.totalCharges > 0 ? formatINR(order.totalCharges) : '-'}
              </td>
              <td className="px-3 py-2.5 text-center">
                <span className={cn('px-2 py-0.5 text-xs rounded-full font-medium', statusColors[order.status] || '')}>
                  {order.status}
                </span>
              </td>
              <td className="px-3 py-2.5 text-xs text-muted-foreground">
                {formatRelativeTime(order.createdAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
