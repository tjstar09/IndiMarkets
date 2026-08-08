/**
 * SearchAutocomplete - Stock search with autocomplete suggestions
 * Reusable across header, trade forms, and command palette.
 * Falls back to local data when API is unavailable.
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useDebounce } from '@/hooks/useDebounce';
import { useStockSearch } from '@/services/hooks';
import type { SearchResult } from '@/services/stockService';

type AutocompleteVariant = 'default' | 'compact' | 'inline';

interface SearchAutocompleteProps {
  query: string;
  onSelect: (symbol: string) => void;
  className?: string;
  /** Visual variant: default (header), compact (trade form), inline (command palette) */
  variant?: AutocompleteVariant;
  /** Text shown in the footer row */
  footerText?: string;
  /** Max suggestions to show */
  maxResults?: number;
  /** Whether to show the footer hint */
  showFooter?: boolean;
  /** Whether the dropdown is open (controlled) */
  open?: boolean;
}

// Local fallback data for when API is unavailable
const LOCAL_STOCKS: SearchResult[] = [
  { symbol: 'RELIANCE', name: 'Reliance Industries Ltd', exchange: 'NSE', type: 'equity' },
  { symbol: 'TCS', name: 'Tata Consultancy Services Ltd', exchange: 'NSE', type: 'equity' },
  { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd', exchange: 'NSE', type: 'equity' },
  { symbol: 'INFY', name: 'Infosys Ltd', exchange: 'NSE', type: 'equity' },
  { symbol: 'ICICIBANK', name: 'ICICI Bank Ltd', exchange: 'NSE', type: 'equity' },
  { symbol: 'HINDUNILVR', name: 'Hindustan Unilever Ltd', exchange: 'NSE', type: 'equity' },
  { symbol: 'ITC', name: 'ITC Ltd', exchange: 'NSE', type: 'equity' },
  { symbol: 'SBIN', name: 'State Bank of India', exchange: 'NSE', type: 'equity' },
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel Ltd', exchange: 'NSE', type: 'equity' },
  { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank Ltd', exchange: 'NSE', type: 'equity' },
  { symbol: 'LT', name: 'Larsen & Toubro Ltd', exchange: 'NSE', type: 'equity' },
  { symbol: 'AXISBANK', name: 'Axis Bank Ltd', exchange: 'NSE', type: 'equity' },
  { symbol: 'WIPRO', name: 'Wipro Ltd', exchange: 'NSE', type: 'equity' },
  { symbol: 'TATAMOTORS', name: 'Tata Motors Ltd', exchange: 'NSE', type: 'equity' },
  { symbol: 'BAJFINANCE', name: 'Bajaj Finance Ltd', exchange: 'NSE', type: 'equity' },
  { symbol: 'SUNPHARMA', name: 'Sun Pharmaceutical Industries Ltd', exchange: 'NSE', type: 'equity' },
  { symbol: 'TATASTEEL', name: 'Tata Steel Ltd', exchange: 'NSE', type: 'equity' },
  { symbol: 'HCLTECH', name: 'HCL Technologies Ltd', exchange: 'NSE', type: 'equity' },
  { symbol: 'ADANIENT', name: 'Adani Enterprises Ltd', exchange: 'NSE', type: 'equity' },
  { symbol: 'TECHM', name: 'Tech Mahindra Ltd', exchange: 'NSE', type: 'equity' },
  { symbol: 'NIFTY 50', name: 'Nifty 50 Index', exchange: 'NSE', type: 'index' },
  { symbol: 'SENSEX', name: 'S&P BSE Sensex', exchange: 'BSE', type: 'index' },
];

export function SearchAutocomplete({
  query,
  onSelect,
  className,
  variant = 'default',
  footerText = 'Press Enter to open stock page',
  maxResults = 10,
  showFooter = true,
  open: controlledOpen,
}: SearchAutocompleteProps) {
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [internalOpen, setInternalOpen] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  const debouncedQuery = useDebounce(query, 200);

  // Allow controlled or uncontrolled open state
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;

  const { data: apiResults, isLoading } = useStockSearch(debouncedQuery, debouncedQuery.length >= 2);

  // Fall back to local data when API fails or returns empty
  // Deduplicate by symbol to avoid React key warnings
  const suggestions: SearchResult[] = (apiResults && apiResults.length > 0)
    ? apiResults.filter((s, i, arr) => arr.findIndex((x) => x.symbol === s.symbol) === i)
    : LOCAL_STOCKS.filter(
        (s) =>
          debouncedQuery.length >= 1 &&
          (s.symbol.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
           s.name.toLowerCase().includes(debouncedQuery.toLowerCase()))
      ).slice(0, maxResults);

  const visibleSuggestions = suggestions.slice(0, maxResults);

  useEffect(() => {
    if (controlledOpen !== undefined) return; // Don't control internal state if externally controlled
    if (debouncedQuery.length >= 1 && visibleSuggestions.length > 0) {
      setInternalOpen(true);
      setSelectedIndex(-1);
    } else if (debouncedQuery.length < 1) {
      setInternalOpen(false);
      setSelectedIndex(-1);
    }
  }, [debouncedQuery, visibleSuggestions.length, controlledOpen]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (!isOpen) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, visibleSuggestions.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, -1));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && visibleSuggestions[selectedIndex]) {
          onSelect(visibleSuggestions[selectedIndex].symbol);
          setInternalOpen(false);
        }
        break;
      case 'Escape':
        setInternalOpen(false);
        break;
    }
  }, [isOpen, visibleSuggestions, selectedIndex, onSelect]);

  useEffect(() => {
    if (selectedIndex >= 0 && listRef.current) {
      const item = listRef.current.children[selectedIndex] as HTMLElement;
      if (item) {
        item.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex]);

  if (!isOpen || debouncedQuery.length < 1) return null;

  // Compact variant: smaller padding, no index badges
  const isCompact = variant === 'compact';
  // Inline variant: minimal styling for embedding in other lists
  const isInline = variant === 'inline';

  return (
    <ul
      ref={listRef}
      className={cn(
        'absolute z-50 bg-background border border-border shadow-lg overflow-hidden',
        // Positioning varies by context
        isInline
          ? 'left-0 right-0 mt-1 rounded-lg'
          : 'top-full left-0 right-0 mt-1 rounded-lg',
        className
      )}
      onKeyDown={handleKeyDown}
      role="listbox"
      aria-label="Stock suggestions"
      aria-activedescendant={selectedIndex >= 0 ? `search-option-${visibleSuggestions[selectedIndex]?.symbol}` : undefined}
    >
      {isLoading && visibleSuggestions.length === 0 ? (
        <li className={cn(
          'text-center text-muted-foreground',
          isCompact ? 'px-3 py-2 text-xs' : 'px-3 py-3 text-sm'
        )}>
          Searching…
        </li>
      ) : visibleSuggestions.length > 0 ? (
        <>
          {visibleSuggestions.map((stock, index) => (
            <li
              key={stock.symbol}
              id={`search-option-${stock.symbol}`}
              className={cn(
                'flex items-center justify-between cursor-pointer transition-colors',
                isCompact
                  ? 'px-2.5 py-1.5 hover:bg-accent'
                  : 'px-3 py-2 hover:bg-accent',
                index === selectedIndex && 'bg-accent'
              )}
              role="option"
              aria-selected={index === selectedIndex}
              onClick={() => {
                onSelect(stock.symbol);
                setInternalOpen(false);
              }}
              onMouseEnter={() => setSelectedIndex(index)}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className={cn(
                    'font-medium text-foreground truncate',
                    isCompact ? 'text-xs' : 'text-sm'
                  )}>{stock.symbol}</span>
                  {!isCompact && stock.type === 'index' && (
                    <span className="text-xs px-1.5 py-0.5 bg-muted rounded text-muted-foreground">Index</span>
                  )}
                </div>
                {!isCompact && (
                  <p className="text-sm text-muted-foreground truncate">{stock.name}</p>
                )}
                {isCompact && (
                  <p className="text-xs text-muted-foreground truncate">{stock.name}</p>
                )}
              </div>
              {!isCompact && (
                <ChevronRight size={16} className="text-muted-foreground flex-shrink-0 ml-2" />
              )}
            </li>
          ))}
          {showFooter && (
            <li className={cn(
              'border-t border-border text-center text-muted-foreground',
              isCompact ? 'px-3 py-1.5 text-[10px]' : 'px-3 py-2 text-sm'
            )}>
              {footerText}
            </li>
          )}
        </>
      ) : (
        <li className={cn(
          'text-center text-muted-foreground',
          isCompact ? 'px-3 py-2 text-xs' : 'px-3 py-3 text-sm'
        )}>
          No results for “{debouncedQuery}”
        </li>
      )}
    </ul>
  );
}
