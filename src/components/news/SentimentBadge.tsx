import { cn } from '@/utils/cn';
import type { NewsSentiment } from '@/types/news';

interface SentimentBadgeProps {
  sentiment: NewsSentiment;
  score?: number;
  size?: 'sm' | 'md';
  className?: string;
}

const config: Record<NewsSentiment, { label: string; class: string }> = {
  BULLISH: { label: 'Bullish', class: 'bg-green-500/15 text-green-500 border-green-500/20' },
  BEARISH: { label: 'Bearish', class: 'bg-red-500/15 text-red-500 border-red-500/20' },
  NEUTRAL: { label: 'Neutral', class: 'bg-muted text-muted-foreground border-border' },
};

export function SentimentBadge({ sentiment, score, size = 'sm', className }: SentimentBadgeProps) {
  const { label, class: cls } = config[sentiment] || config.NEUTRAL;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border font-medium',
        size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs',
        cls,
        className
      )}
    >
      {label}
      {score !== undefined && (
        <span className="opacity-70">{score > 0 ? '+' : ''}{(score * 100).toFixed(0)}</span>
      )}
    </span>
  );
}
