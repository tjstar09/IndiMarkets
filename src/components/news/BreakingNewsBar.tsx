import { AlertTriangle, Zap } from 'lucide-react';
import { cn } from '@/utils/cn';
import { formatRelativeTime } from '@/utils/formatters';
import type { NewsArticle } from '@/types/news';

interface BreakingNewsBarProps {
  articles: NewsArticle[];
  loading?: boolean;
  onArticleClick?: (article: NewsArticle) => void;
  className?: string;
}

export function BreakingNewsBar({ articles, loading, onArticleClick, className }: BreakingNewsBarProps) {
  if (loading) {
    return (
      <div className={cn('flex items-center gap-2 px-4 py-2 bg-red-500/10 border border-red-500/20 rounded-lg', className)}>
        <AlertTriangle className="h-4 w-4 text-red-500 animate-pulse" />
        <span className="text-xs text-red-500">Loading breaking news...</span>
      </div>
    );
  }

  if (articles.length === 0) return null;

  return (
    <div className={cn('rounded-lg border border-red-500/20 bg-red-500/5 overflow-hidden', className)}>
      <div className="flex items-center gap-2 px-4 py-2 bg-red-500/10 border-b border-red-500/20">
        <Zap className="h-3.5 w-3.5 text-red-500 fill-red-500" />
        <span className="text-xs font-semibold text-red-500 uppercase tracking-wider">Breaking</span>
      </div>
      <div className="divide-y divide-red-500/10 max-h-[200px] overflow-y-auto">
        {articles.slice(0, 5).map((article) => (
          <button
            key={article.id}
            onClick={() => {
              if (onArticleClick) onArticleClick(article);
              else if (article.url) window.open(article.url, '_blank', 'noopener,noreferrer');
            }}
            className="w-full flex items-start gap-3 px-4 py-2.5 hover:bg-red-500/5 transition-colors text-left"
          >
            <span className="flex-shrink-0 mt-1 h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-foreground line-clamp-1">{article.title}</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {article.source} · {formatRelativeTime(article.publishedAt)}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
