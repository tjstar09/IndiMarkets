import { ExternalLink, Clock, BookOpen } from 'lucide-react';
import { cn } from '@/utils/cn';
import { formatRelativeTime } from '@/utils/formatters';
import { SentimentBadge } from './SentimentBadge';
import type { NewsArticle } from '@/types/news';

interface NewsCardProps {
  article: NewsArticle;
  variant?: 'default' | 'compact' | 'featured';
  onClick?: (article: NewsArticle) => void;
  className?: string;
}

export function NewsCard({ article, variant = 'default', onClick, className }: NewsCardProps) {
  const isLink = !!article.url;

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) {
      e.preventDefault();
      onClick(article);
    }
  };

  const linkOverlay = isLink ? (
    <a
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleAnchorClick}
      className="absolute inset-0 z-10 rounded-xl"
      aria-label={`Read article: ${article.title}`}
    />
  ) : onClick ? (
    <button
      type="button"
      onClick={() => onClick(article)}
      className="absolute inset-0 z-10 rounded-xl"
      aria-label={article.title}
    />
  ) : null;

  if (variant === 'compact') {
    return (
      <article
        className={cn(
          'relative flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors group',
          className
        )}
      >
        {linkOverlay}
        <div className="min-w-0 flex-1">
          <h4 className="text-sm font-medium text-foreground line-clamp-2 group-hover:text-primary transition-colors">
            {article.title}
          </h4>
          <div className="flex items-center gap-2 mt-1.5 text-xs text-muted-foreground">
            <span>{article.source}</span>
            <span>·</span>
            <span>{formatRelativeTime(article.publishedAt)}</span>
          </div>
        </div>
        <SentimentBadge sentiment={article.sentiment} />
      </article>
    );
  }

  if (variant === 'featured') {
    return (
      <article
        className={cn(
          'relative rounded-xl overflow-hidden border border-border hover:border-primary/50 transition-colors group',
          className
        )}
      >
        {linkOverlay}
        {article.imageUrl && (
          <div className="aspect-video overflow-hidden bg-muted">
            <img
              src={article.imageUrl}
              alt={article.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        )}
        <div className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] font-medium text-primary uppercase tracking-wider">
              {article.category}
            </span>
            <SentimentBadge sentiment={article.sentiment} size="sm" />
          </div>
          <h3 className="text-base font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
            {article.title}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-2 mt-1.5">
            {article.description}
          </p>
          <div className="flex items-center justify-between mt-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="font-medium">{article.source}</span>
              <span>·</span>
              <Clock className="h-3 w-3" />
              <span>{formatRelativeTime(article.publishedAt)}</span>
            </div>
            {article.readTime && (
              <div className="flex items-center gap-1">
                <BookOpen className="h-3 w-3" />
                <span>{article.readTime}m</span>
              </div>
            )}
          </div>
          {article.symbols.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {article.symbols.slice(0, 5).map((sym) => (
                <span key={sym} className="px-1.5 py-0.5 text-[10px] rounded bg-muted text-muted-foreground">
                  {sym}
                </span>
              ))}
            </div>
          )}
        </div>
      </article>
    );
  }

  // Default variant
  return (
    <article
      className={cn(
        'relative flex gap-4 p-4 rounded-xl border border-border hover:border-primary/50 transition-colors group',
        className
      )}
    >
      {linkOverlay}
      {article.imageUrl && (
        <div className="w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-muted">
          <img
            src={article.imageUrl}
            alt={article.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-[10px] font-medium text-primary uppercase tracking-wider">
            {article.category}
          </span>
          <SentimentBadge sentiment={article.sentiment} size="sm" />
          <ExternalLink className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
        <h3 className="text-sm font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
          {article.title}
        </h3>
        <p className="text-xs text-muted-foreground line-clamp-1 mt-1">
          {article.description}
        </p>
        <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
          <span className="font-medium">{article.source}</span>
          <span>·</span>
          <span>{formatRelativeTime(article.publishedAt)}</span>
          {article.readTime && (
            <>
              <span>·</span>
              <span>{article.readTime} min read</span>
            </>
          )}
        </div>
        {article.symbols.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1.5">
            {article.symbols.slice(0, 4).map((sym) => (
              <span key={sym} className="px-1.5 py-0.5 text-[10px] rounded bg-muted text-muted-foreground">
                {sym}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}