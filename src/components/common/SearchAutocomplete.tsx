/**
 * SearchAutocomplete - Stock search with autocomplete suggestions
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useDebounce } from '@/hooks/useDebounce';
import { findSimilarStocks } from '@/data/stocks';

interface StockSuggestion {
  symbol: string;
  name: string;
  exchange: 'NSE' | 'BSE';
  type: 'equity' | 'index' | 'etf' | 'mutual_fund';
  ltp?: number;
  change?: number;
  changePct?: number;
}

interface SearchAutocompleteProps {
  query: string;
  onSelect: (symbol: string) => void;
  className?: string;
}

// Mock data for demonstration - replace with actual API call
const MOCK_SUGGESTIONS: StockSuggestion[] = [
  { symbol: 'RELIANCE', name: 'Reliance Industries Ltd', exchange: 'NSE', type: 'equity', ltp: 2847.50, change: 23.45, changePct: 0.83 },
  { symbol: 'TCS', name: 'Tata Consultancy Services Ltd', exchange: 'NSE', type: 'equity', ltp: 3987.20, change: -12.30, changePct: -0.31 },
  { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd', exchange: 'NSE', type: 'equity', ltp: 1654.75, change: 8.90, changePct: 0.54 },
  { symbol: 'INFY', name: 'Infosys Ltd', exchange: 'NSE', type: 'equity', ltp: 1456.30, change: -5.67, changePct: -0.39 },
  { symbol: 'ICICIBANK', name: 'ICICI Bank Ltd', exchange: 'NSE', type: 'equity', ltp: 1089.45, change: 15.20, changePct: 1.42 },
  { symbol: 'HINDUNILVR', name: 'Hindustan Unilever Ltd', exchange: 'NSE', type: 'equity', ltp: 2567.80, change: -8.45, changePct: -0.33 },
  { symbol: 'ITC', name: 'ITC Ltd', exchange: 'NSE', type: 'equity', ltp: 445.60, change: 2.15, changePct: 0.48 },
  { symbol: 'SBIN', name: 'State Bank of India', exchange: 'NSE', type: 'equity', ltp: 789.30, change: -3.20, changePct: -0.40 },
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel Ltd', exchange: 'NSE', type: 'equity', ltp: 1234.50, change: 18.75, changePct: 1.54 },
  { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank Ltd', exchange: 'NSE', type: 'equity', ltp: 1789.20, change: 5.60, changePct: 0.31 },
  { symbol: 'LT', name: 'Larsen & Toubro Ltd', exchange: 'NSE', type: 'equity', ltp: 3456.70, change: -12.80, changePct: -0.37 },
  { symbol: 'AXISBANK', name: 'Axis Bank Ltd', exchange: 'NSE', type: 'equity', ltp: 1123.40, change: 7.25, changePct: 0.65 },
  { symbol: 'NIFTY 50', name: 'Nifty 50 Index', exchange: 'NSE', type: 'index', ltp: 22150.30, change: 145.60, changePct: 0.66 },
  { symbol: 'NIFTY BANK', name: 'Nifty Bank Index', exchange: 'NSE', type: 'index', ltp: 48750.20, change: -234.50, changePct: -0.48 },
  { symbol: 'SENSEX', name: 'S&P BSE Sensex', exchange: 'BSE', type: 'index', ltp: 73250.80, change: 456.70, changePct: 0.63 },
  { symbol: 'NIFTY IT', name: 'Nifty IT Index', exchange: 'NSE', type: 'index', ltp: 34560.40, change: -123.40, changePct: -0.36 },
];

export function SearchAutocomplete({ query, onSelect, className }: SearchAutocompleteProps) {
  const [suggestions, setSuggestions] = useState<StockSuggestion[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [isOpen, setIsOpen] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  const debouncedQuery = useDebounce(query, 150);

  // Filter suggestions based on query
  useEffect(() => {
    if (debouncedQuery.length >= 1) {
      const filtered = MOCK_SUGGESTIONS.filter(
        (stock) =>
          stock.symbol.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
          stock.name.toLowerCase().includes(debouncedQuery.toLowerCase())
      ).slice(0, 10);
      setSuggestions(filtered);
      setIsOpen(true);
      setSelectedIndex(-1);
    } else {
      setSuggestions([]);
      setIsOpen(false);
      setSelectedIndex(-1);
    }
  }, [debouncedQuery]);

  // Handle keyboard navigation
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

  // Scroll selected item into view
  useEffect(() => {
    if (selectedIndex >= 0 && listRef.current) {
      const item = listRef.current.children[selectedIndex] as HTMLElement;
      if (item) {
        item.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex]);

  // Don't render if closed or no query
  if (!isOpen || debouncedQuery.length < 1) return null;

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
      {suggestions.length > 0 ? (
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
              <div className="flex items-center gap-3 ml-3">
                {stock.ltp !== undefined && (
                  <div className="text-right">
                    <p className="font-mono text-sm font-medium">
                      ₹{stock.ltp.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                    {stock.change !== undefined && stock.changePct !== undefined && (
                      <p
                        className={cn(
                          'font-mono text-xs',
                          stock.change >= 0 ? 'text-green-500' : 'text-red-500'
                        )}
                      >
                        {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)} ({stock.changePct >= 0 ? '+' : ''}{stock.changePct.toFixed(2)}%)
                      </p>
                    )}
                  </div>
                )}
                <ChevronRight size={16} className="text-muted-foreground" />
              </div>
            </li>
          ))}
          <li className="border-t border-border px-3 py-2 text-center text-sm text-muted-foreground">
            Press Enter to open stock page
          </li>
        </>
      ) : (
        <li className="px-3 py-3">
          <p className="text-sm text-muted-foreground mb-2">
            No exact match for &quot;{debouncedQuery}&quot;
          </p>
          {(() => {
            const similar = findSimilarStocks(debouncedQuery, 3);
            if (similar.length > 0) {
              return (
                <div>
                  <p className="text-xs text-muted-foreground mb-2">Did you mean:</p>
                  <div className="space-y-1">
                    {similar.map((stock) => (
                      <button
                        key={stock.symbol}
                        onClick={() => onSelect(stock.symbol)}
                        className="flex items-center gap-2 w-full rounded px-2 py-1 text-left hover:bg-accent transition-colors"
                      >
                        <span className="font-mono text-xs font-medium text-foreground">{stock.symbol}</span>
                        <span className="text-xs text-muted-foreground truncate">{stock.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            }
            return (
              <p className="text-xs text-muted-foreground">Try a different symbol or company name</p>
            );
          })()}
        </li>
      )}
    </ul>
  );
}