import { Wallet, TrendingUp, TrendingDown, IndianRupee } from 'lucide-react';
import { cn } from '@/utils/cn';
import { formatINR, formatPriceChangePercent } from '@/utils/formatters';
import type { SimulationPortfolio } from '@/types/simulation';

interface PortfolioSummaryProps {
  portfolio: SimulationPortfolio | null;
  className?: string;
}

export function PortfolioSummary({ portfolio, className }: PortfolioSummaryProps) {
  if (!portfolio) return null;

  const pnlColor = portfolio.totalPnl >= 0 ? 'text-green-500' : 'text-red-500';
  const dayPnlColor = portfolio.dayPnl >= 0 ? 'text-green-500' : 'text-red-500';

  return (
    <div className={cn('grid grid-cols-2 sm:grid-cols-4 gap-4', className)}>
      <div className="p-4 rounded-xl border border-border">
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
          <Wallet className="h-3.5 w-3.5" />
          Total Value
        </div>
        <p className="text-xl font-bold">{formatINR(portfolio.totalValue)}</p>
        <p className="text-xs text-muted-foreground mt-0.5">
          Cash: {formatINR(portfolio.cash)}
        </p>
      </div>

      <div className="p-4 rounded-xl border border-border">
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
          <IndianRupee className="h-3.5 w-3.5" />
          Invested
        </div>
        <p className="text-xl font-bold">{formatINR(portfolio.totalInvested)}</p>
        <p className="text-xs text-muted-foreground mt-0.5">
          {formatINR(portfolio.totalValue - portfolio.cash)} at market
        </p>
      </div>

      <div className="p-4 rounded-xl border border-border">
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
          {portfolio.totalPnl >= 0 ? (
            <TrendingUp className="h-3.5 w-3.5 text-green-500" />
          ) : (
            <TrendingDown className="h-3.5 w-3.5 text-red-500" />
          )}
          Total P&L
        </div>
        <p className={cn('text-xl font-bold', pnlColor)}>
          {portfolio.totalPnl >= 0 ? '+' : ''}{formatINR(portfolio.totalPnl)}
        </p>
        <p className={cn('text-xs mt-0.5', pnlColor)}>
          {formatPriceChangePercent(portfolio.totalPnlPercent)}
        </p>
      </div>

      <div className="p-4 rounded-xl border border-border">
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
          Day P&L
        </div>
        <p className={cn('text-xl font-bold', dayPnlColor)}>
          {portfolio.dayPnl >= 0 ? '+' : ''}{formatINR(portfolio.dayPnl)}
        </p>
        <p className={cn('text-xs mt-0.5', dayPnlColor)}>
          {formatPriceChangePercent(portfolio.dayPnlPercent)}
        </p>
      </div>
    </div>
  );
}
