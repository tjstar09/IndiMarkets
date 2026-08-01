import { Search, SlidersHorizontal, X } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useNewsStore } from '@/store/useNewsStore';
import { NEWS_SOURCES } from '@/config/constants';

interface NewsFilterBarProps {
  className?: string;
}

export function NewsFilterBar({ className }: NewsFilterBarProps) {
  const { filter, setFilter, selectedSources, resetFilter } = useNewsStore();
  const showFilters = selectedSources.length < NEWS_SOURCES.length || filter.query;

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={filter.query || ''}
            onChange={(e) => setFilter({ query: e.target.value })}
            placeholder="Search news..."
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
          />
        </div>
        <button
          onClick={resetFilter}
          className={cn(
            'flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg border border-border transition-colors',
            showFilters
              ? 'bg-primary/10 text-primary border-primary/30'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted'
          )}
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span className="hidden sm:inline">Filters</span>
        </button>
      </div>

      {showFilters && (
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => {
              // Reset sources to all
              const { setSources } = useNewsStore.getState();
              setSources([...NEWS_SOURCES]);
            }}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1"
          >
            All sources
          </button>
          <span className="text-muted-foreground">·</span>
          {selectedSources.length < NEWS_SOURCES.length && (
            <span className="text-xs text-primary">
              {selectedSources.length} of {NEWS_SOURCES.length} sources
            </span>
          )}
          {filter.query && (
            <button
              onClick={() => setFilter({ query: '' })}
              className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors"
            >
              <X className="h-3 w-3" />
              Clear search
            </button>
          )}
        </div>
      )}
    </div>
  );
}
