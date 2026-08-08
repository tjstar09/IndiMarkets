import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/utils/cn';

interface SentimentOverviewProps {
  bullish: number;
  bearish: number;
  neutral: number;
  className?: string;
}

export function SentimentOverview({ bullish, bearish, neutral, className }: SentimentOverviewProps) {
  const total = bullish + bearish + neutral;
  if (total === 0) return null;

  const bullishPct = (bullish / total) * 100;
  const bearishPct = (bearish / total) * 100;
  const neutralPct = (neutral / total) * 100;

  const dominant = bullishPct > bearishPct ? 'bullish' : bearishPct > bullishPct ? 'bearish' : 'neutral';

  return (
    <div className={cn('p-4 rounded-xl border border-border', className)}>
      <h4 className="text-sm font-semibold text-foreground mb-3">Market Sentiment</h4>
      <div className="flex items-center gap-3 mb-3">
        {dominant === 'bullish' && <TrendingUp className="h-8 w-8 text-green-500" />}
        {dominant === 'bearish' && <TrendingDown className="h-8 w-8 text-red-500" />}
        {dominant === 'neutral' && <Minus className="h-8 w-8 text-muted-foreground" />}
        <div>
          <p className="text-2xl font-bold text-foreground">
            {dominant === 'bullish' ? 'Bullish' : dominant === 'bearish' ? 'Bearish' : 'Neutral'}
          </p>
          <p className="text-xs text-muted-foreground">{total} articles analyzed</p>
        </div>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden flex">
        <div className="bg-green-500 transition-[width]" style={{ width: `${bullishPct}%` }} />
        <div className="bg-red-500 transition-[width]" style={{ width: `${bearishPct}%` }} />
        <div className="bg-muted-foreground/30 transition-[width]" style={{ width: `${neutralPct}%` }} />
      </div>
      <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-green-500" /> {bullishPct.toFixed(0)}% Bullish
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-red-500" /> {bearishPct.toFixed(0)}% Bearish
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-muted-foreground/30" /> {neutralPct.toFixed(0)}% Neutral
        </span>
      </div>
    </div>
  );
}
