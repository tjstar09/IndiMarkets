import { cn } from '@/utils/cn';
import { formatINR, formatPriceChangePercent } from '@/utils/formatters';
import type { SimulationPosition } from '@/types/simulation';

interface PositionsTableProps {
  positions: SimulationPosition[];
  onClosePosition?: (symbol: string) => void;
  className?: string;
}

export function PositionsTable({ positions, onClosePosition, className }: PositionsTableProps) {
  if (positions.length === 0) {
    return (
      <div className={cn('text-center py-8', className)}>
        <p className="text-sm text-muted-foreground">No open positions</p>
        <p className="text-xs text-muted-foreground/70 mt-1">Execute a trade to start building your portfolio</p>
      </div>
    );
  }

  return (
    <div className={cn('overflow-x-auto', className)}>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Symbol</th>
            <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Qty</th>
            <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Avg Price</th>
            <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">LTP</th>
            <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Mkt Value</th>
            <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">P&L</th>
            <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">P&L %</th>
            {onClosePosition && <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Action</th>}
          </tr>
        </thead>
        <tbody>
          {positions.map((pos) => {
            const pnlColor = pos.unrealizedPnl >= 0 ? 'text-green-500' : 'text-red-500';
            return (
              <tr key={pos.symbol} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                <td className="px-3 py-2.5">
                  <div>
                    <span className="font-medium text-primary">{pos.symbol}</span>
                    <span className="text-xs text-muted-foreground ml-1.5">{pos.exchange}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{pos.name}</p>
                </td>
                <td className="px-3 py-2.5 text-right font-mono">{pos.quantity}</td>
                <td className="px-3 py-2.5 text-right font-mono">{formatINR(pos.averagePrice)}</td>
                <td className="px-3 py-2.5 text-right font-mono">{formatINR(pos.currentPrice)}</td>
                <td className="px-3 py-2.5 text-right font-mono">{formatINR(pos.marketValue)}</td>
                <td className={cn('px-3 py-2.5 text-right font-mono', pnlColor)}>
                  {pos.unrealizedPnl >= 0 ? '+' : ''}{formatINR(pos.unrealizedPnl)}
                </td>
                <td className={cn('px-3 py-2.5 text-right font-mono', pnlColor)}>
                  {formatPriceChangePercent(pos.unrealizedPnlPercent)}
                </td>
                {onClosePosition && (
                  <td className="px-3 py-2.5 text-right">
                    <button
                      onClick={() => onClosePosition(pos.symbol)}
                      className="px-2 py-1 text-xs rounded bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors"
                    >
                      Close
                    </button>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
