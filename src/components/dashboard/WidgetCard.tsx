/**
 * WidgetCard - Reusable card wrapper for dashboard widgets
 * Provides consistent header, loading state, and action area
 */

import { ReactNode } from 'react';
import { cn } from '@/utils/cn';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';

interface WidgetCardProps {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  action?: ReactNode;
  loading?: boolean;
  error?: string | null;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  skeletonType?: 'card' | 'table' | 'chart';
  maxHeight?: string;
}

export function WidgetCard({
  title,
  subtitle,
  icon,
  action,
  loading = false,
  error = null,
  children,
  className,
  contentClassName,
  skeletonType = 'card',
  maxHeight,
}: WidgetCardProps) {
  return (
    <div className={cn('card overflow-hidden group/widget', className)}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border/60">
        <div className="flex items-center gap-2.5 min-w-0">
          {icon && (
            <span className="text-primary flex-shrink-0 bg-primary/10 w-7 h-7 rounded-lg flex items-center justify-center transition-transform duration-200 group-hover/widget:scale-110">
              {icon}
            </span>
          )}
          <div className="min-w-0">
            <h3 className="font-semibold text-sm text-foreground truncate tracking-tight">{title}</h3>
            {subtitle && (
              <p className="text-xs text-muted-foreground truncate">{subtitle}</p>
            )}
          </div>
        </div>
        {action && <div className="flex-shrink-0 ml-2">{action}</div>}
      </div>

      {/* Content */}
      <div
        className={cn('overflow-auto', contentClassName)}
        style={maxHeight ? { maxHeight } : undefined}
      >
        {loading ? (
          <div className="p-4">
            <LoadingSkeleton type={skeletonType} />
          </div>
        ) : error ? (
          <div className="p-4 flex items-center justify-center min-h-[120px]">
            <div className="text-center space-y-2">
              <p className="text-sm text-destructive">{error}</p>
              <p className="text-xs text-muted-foreground">Try refreshing the widget</p>
            </div>
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  );
}
