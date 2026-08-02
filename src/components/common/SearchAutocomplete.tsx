/**
 * SearchAutocomplete - Stock search with autocomplete suggestions
 * Falls back to local data when API is unavailable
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

export function SearchAutocomplete({ query, onSelect, className }: SearchAutocompleteProps) {
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [isOpen, setIsOpen] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  const debouncedQuery = useDebounce(query, 200);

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
      ).slice(0, 10);

  useEffect(() => {
    if (debouncedQuery.length >= 1 && suggestions.length > 0) {
      setIsOpen(true);
      setSelectedIndex(-1);
    } else if (debouncedQuery.length < 1) {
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

  if (!isOpen || debouncedQuery.length < 1) return null;

  return (
    <ul
      ref={listRef}
      className={cn(
        'absolute top-full left-0 right-0 z-50 mt-1 bg-background border border-border rounded-lg shadow-lg overflow-hidden',
        className
      )}
      onKeyDown={handleKeyDown}
      role="listbox"
      aria-label="Stock suggestions"
    >
      {isLoading && suggestions.length === 0 ? (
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
          <li key="search-footer" className="border-t border-border px-3 py-2 text-center text-sm text-muted-foreground">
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
