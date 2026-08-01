/**
 * LoadingSkeleton - Skeleton Screen Placeholders
 * Various skeleton shapes for different content types
 */

import { cn } from '@/utils/cn';

interface LoadingSkeletonProps {
  type?: 'page' | 'card' | 'table' | 'chart' | 'stock' | 'watchlist' | 'screener' | 'simulation' | 'news' | 'heatmap' | 'ipo' | 'calculators' | 'settings' | 'text' | 'avatar' | 'button';
  className?: string;
  rows?: number;
  width?: string;
  height?: string;
}

export function LoadingSkeleton({
  type = 'text',
  className,
  rows = 3,
  width,
  height,
}: LoadingSkeletonProps) {
  const baseClasses = 'skeleton animate-pulse rounded bg-muted';

  switch (type) {
    case 'page':
      return (
        <div className={cn('space-y-6 p-4', className)}>
          <div className="flex items-center justify-between">
            <div className={`${baseClasses} h-8 w-48`} />
            <div className={`${baseClasses} h-8 w-32`} />
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className={`${baseClasses} h-32`} />
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className={`${baseClasses} h-48`} />
            <div className={`${baseClasses} h-48`} />
          </div>
          <div className={`${baseClasses} h-64`} />
        </div>
      );

    case 'card':
      return (
        <div className={cn('space-y-3 p-4', className)}>
          <div className="flex items-center justify-between">
            <div className={`${baseClasses} h-5 w-32`} />
            <div className={`${baseClasses} h-5 w-20`} />
          </div>
          <div className={`${baseClasses} h-12 w-full`} />
          <div className="flex gap-2">
            <div className={`${baseClasses} h-4 w-16`} />
            <div className={`${baseClasses} h-4 w-16`} />
            <div className={`${baseClasses} h-4 w-16`} />
          </div>
        </div>
      );

    case 'table':
      return (
        <div className={cn('space-y-2', className)}>
          <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(6, 1fr)' }}>
            {[...Array(6)].map((_, i) => (
              <div key={i} className={`${baseClasses} h-4`} />
            ))}
          </div>
          {[...Array(5)].map((_, row) => (
            <div key={row} className="grid gap-4" style={{ gridTemplateColumns: 'repeat(6, 1fr)' }}>
              {[...Array(6)].map((_, col) => (
                <div key={col} className={`${baseClasses} h-8`} />
              ))}
            </div>
          ))}
        </div>
      );

    case 'chart':
      return (
        <div className={cn('relative', className)}>
          <div className={`${baseClasses} absolute inset-0`} style={{ height: height || '400px' }} />
          <div className="absolute bottom-4 left-4 right-4 flex gap-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className={`${baseClasses} h-6 w-16`} />
            ))}
          </div>
        </div>
      );

    case 'stock':
      return (
        <div className={cn('space-y-4 p-4', className)}>
          <div className="flex items-center justify-between">
            <div className={`${baseClasses} h-6 w-48`} />
            <div className={`${baseClasses} h-6 w-32`} />
          </div>
          <div className={`${baseClasses} relative`} style={{ height: height || '400px' }} />
          <div className="grid gap-4 md:grid-cols-2">
            <div className={`${baseClasses} h-40`} />
            <div className={`${baseClasses} h-40`} />
          </div>
        </div>
      );

    case 'watchlist':
      return (
        <div className={cn('space-y-2', className)}>
          <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(6, 1fr)' }}>
            {[...Array(6)].map((_, i) => (
              <div key={i} className={`${baseClasses} h-4 font-medium`} />
            ))}
          </div>
          {[...Array(8)].map((_, row) => (
            <div key={row} className="grid gap-4" style={{ gridTemplateColumns: 'repeat(6, 1fr)' }}>
              {[...Array(6)].map((_, col) => (
                <div key={col} className={`${baseClasses} h-8 ${col === 0 ? 'w-24' : ''}`} />
              ))}
            </div>
          ))}
        </div>
      );

    case 'screener':
      return (
        <div className={cn('space-y-4', className)}>
          <div className="grid gap-4 md:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className={`${baseClasses} h-24`} />
            ))}
          </div>
          <LoadingSkeleton type="table" rows={10} />
        </div>
      );

    case 'simulation':
      return (
        <div className={cn('space-y-6', className)}>
          <div className="grid gap-4 md:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className={`${baseClasses} h-24`} />
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className={`${baseClasses} h-64`} />
            <div className={`${baseClasses} h-64`} />
          </div>
          <LoadingSkeleton type="table" rows={5} />
        </div>
      );

    case 'news':
      return (
        <div className={cn('space-y-4', className)}>
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex gap-4">
              <div className={`${baseClasses} h-20 w-20 rounded-lg flex-shrink-0`} />
              <div className="flex-1 space-y-2">
                <div className={`${baseClasses} h-5 w-3/4`} />
                <div className={`${baseClasses} h-4 w-1/2`} />
                <div className={`${baseClasses} h-4 w-1/3`} />
              </div>
            </div>
          ))}
        </div>
      );

    case 'heatmap':
      return (
        <div className={cn(className)}>
          <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(10, 1fr)' }}>
            {[...Array(50)].map((_, i) => (
              <div key={i} className={`${baseClasses} aspect-square`} />
            ))}
          </div>
        </div>
      );

    case 'ipo':
      return (
        <div className={cn('space-y-3', className)}>
          <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
            {[...Array(4)].map((_, i) => (
              <div key={i} className={`${baseClasses} h-8`} />
            ))}
          </div>
          {[...Array(6)].map((_, row) => (
            <div key={row} className="grid gap-4" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
              {[...Array(4)].map((_, col) => (
                <div key={col} className={`${baseClasses} h-10`} />
              ))}
            </div>
          ))}
        </div>
      );

    case 'calculators':
      return (
        <div className={cn('space-y-6 max-w-2xl', className)}>
          <div className={`${baseClasses} h-8 w-48`} />
          <div className="grid gap-4 md:grid-cols-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className={`${baseClasses} h-12`} />
            ))}
          </div>
          <div className={`${baseClasses} h-64`} />
          <div className="grid gap-4 md:grid-cols-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className={`${baseClasses} h-20`} />
            ))}
          </div>
        </div>
      );

    case 'settings':
      return (
        <div className={cn('space-y-6 max-w-2xl', className)}>
          <div className={`${baseClasses} h-8 w-40`} />
          <div className="space-y-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className={`${baseClasses} h-5 w-40`} />
                <div className={`${baseClasses} h-8 w-32`} />
              </div>
            ))}
          </div>
        </div>
      );

    case 'text':
    default:
      return (
        <div className={cn('space-y-2', className)}>
          {[...Array(rows)].map((_, i) => (
            <div
              key={i}
              className={baseClasses}
              style={{
                width: i === rows - 1 ? width || '60%' : width || '100%',
                height: height || '1em',
              }}
            />
          ))}
        </div>
      );

    case 'avatar':
      return (
        <div
          className={cn(`${baseClasses} rounded-full`, className)}
          style={{ width: width || '40px', height: height || '40px' }}
        />
      );

    case 'button':
      return (
        <div
          className={cn(`${baseClasses} rounded-md`, className)}
          style={{ width: width || '100px', height: height || '36px' }}
        />
      );
  }
}