/**
 * SearchAutocomplete - Stock search with autocomplete suggestions
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useDebounce } from '@/hooks/useDebounce';
import { useStockSearch } from '@/services/hooks';
import type { SearchResult } from '@/services/stockService';

interface SearchAutocompleteProps {
  query: string;
  onSelect: (symbol: string) => void;
  className?: string;
}

export function SearchAutocomplete({ query, onSelect, className }: SearchAutocompleteProps) {
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [isOpen, setIsOpen] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  const debouncedQuery = useDebounce(query, 200);

  const { data: results, isLoading } = useStockSearch(debouncedQuery, debouncedQuery.length >= 2);

  const suggestions: SearchResult[] = results || [];

  useEffect(() => {
    if (debouncedQuery.length >= 2 && suggestions.length > 0) {
      setIsOpen(true);
      setSelectedIndex(-1);
    } else if (debouncedQuery.length < 2) {
      setIsOpen(false);
      setSelectedIndex(-1);
    }
  }, [debouncedQuery, suggestions.length]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (!isOpen) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, suggestions.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, -1));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && suggestions[selectedIndex]) {
          onSelect(suggestions[selectedIndex].symbol);
          setIsOpen(false);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        break;
    }
  }, [isOpen, suggestions, selectedIndex, onSelect]);

  useEffect(() => {
    if (selectedIndex >= 0 && listRef.current) {
      const item = listRef.current.children[selectedIndex] as HTMLElement;
      if (item) {
        item.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex]);

  if (!isOpen || debouncedQuery.length < 2) return null;

  return (
    <ul
      ref={listRef}
      className={cn(
        'absolute top-full left-0 right-0 z-50 mt-1 bg-popover border border-border rounded-lg shadow-lg overflow-hidden',
        className
      )}
      onKeyDown={handleKeyDown}
      role="listbox"
      aria-label="Stock suggestions"
    >
      {isLoading ? (
        <li className="px-3 py-3 text-center text-sm text-muted-foreground">
          Searching...
        </li>
      ) : suggestions.length > 0 ? (
        <>
          {suggestions.map((stock, index) => (
            <li
              key={stock.symbol}
              className={cn(
                'flex items-center justify-between px-3 py-2 hover:bg-accent cursor-pointer transition-colors',
                index === selectedIndex && 'bg-accent'
              )}
              role="option"
              aria-selected={index === selectedIndex}
              onClick={() => onSelect(stock.symbol)}
              onMouseEnter={() => setSelectedIndex(index)}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-foreground truncate">{stock.symbol}</span>
                  {stock.type === 'index' && (
                    <span className="text-xs px-1.5 py-0.5 bg-muted rounded text-muted-foreground">Index</span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground truncate">{stock.name}</p>
              </div>
              <ChevronRight size={16} className="text-muted-foreground flex-shrink-0 ml-2" />
            </li>
          ))}
          <li className="border-t border-border px-3 py-2 text-center text-sm text-muted-foreground">
            Press Enter to open stock page
          </li>
        </>
      ) : (
        <li className="px-3 py-3">
          <p className="text-sm text-muted-foreground">
            No results for &quot;{debouncedQuery}&quot;
          </p>
        </li>
      )}
    </ul>
  );
}
