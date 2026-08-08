/**
 * CommandPalette - Cmd+K quick action palette
 * Includes live stock search results when query matches stock symbols.
 */

import { useState, useEffect, useRef, useMemo } from 'react';
import React from 'react';
import { Search, Zap, BookOpen, Plus, HelpCircle, ChevronRight, TrendingUp } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useAppStore } from '@/store/useAppStore';
import { NAV_ITEMS, ROUTE_PATHS } from '@/config/routes';
import { useWatchlistStore } from '@/store/useWatchlistStore';
import { useNavigate } from 'react-router-dom';
import { useStockSearch } from '@/services/hooks';
import { useDebounce } from '@/hooks/useDebounce';

// Local fallback for instant stock results
const LOCAL_STOCKS = [
  { symbol: 'RELIANCE', name: 'Reliance Industries Ltd' },
  { symbol: 'TCS', name: 'Tata Consultancy Services Ltd' },
  { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd' },
  { symbol: 'INFY', name: 'Infosys Ltd' },
  { symbol: 'ICICIBANK', name: 'ICICI Bank Ltd' },
  { symbol: 'HINDUNILVR', name: 'Hindustan Unilever Ltd' },
  { symbol: 'ITC', name: 'ITC Ltd' },
  { symbol: 'SBIN', name: 'State Bank of India' },
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel Ltd' },
  { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank Ltd' },
  { symbol: 'LT', name: 'Larsen & Toubro Ltd' },
  { symbol: 'AXISBANK', name: 'Axis Bank Ltd' },
  { symbol: 'WIPRO', name: 'Wipro Ltd' },
  { symbol: 'TATAMOTORS', name: 'Tata Motors Ltd' },
  { symbol: 'BAJFINANCE', name: 'Bajaj Finance Ltd' },
];

interface CommandItem {
  id: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  shortcut?: string;
  action: () => void;
  keywords: string[];
  category: 'navigation' | 'watchlist' | 'action' | 'stocks' | 'settings';
}

export function CommandPalette() {
  const { commandPaletteOpen, setCommandPaletteOpen } = useAppStore();
  const navigate = useNavigate();
  const { watchlists, createWatchlist } = useWatchlistStore();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [items, setItems] = useState<CommandItem[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Stock search for live results
  const debouncedQuery = useDebounce(query, 200);
  const { data: apiStockResults } = useStockSearch(debouncedQuery, debouncedQuery.length >= 2);

  // Merge API results with local fallback
  const stockResults = useMemo(() => {
    const q = debouncedQuery.toLowerCase();
    if (q.length < 1) return [];

    // Try API results first
    if (apiStockResults && apiStockResults.length > 0) {
      return apiStockResults.slice(0, 5);
    }

    // Fall back to local data
    return LOCAL_STOCKS.filter(
      (s) =>
        s.symbol.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q)
    ).slice(0, 5);
  }, [debouncedQuery, apiStockResults]);

  // Build command items
  useEffect(() => {
    const commands: CommandItem[] = [
      // Navigation
      ...NAV_ITEMS.map((item) => ({
        id: `nav-${item.path}`,
        label: item.label,
        description: `Navigate to ${item.label}`,
        icon: React.createElement(item.icon, { size: 16 }),
        shortcut: item.shortcut,
        action: () => {
          navigate(item.path);
          setCommandPaletteOpen(false);
        },
        keywords: [item.label.toLowerCase(), item.path.replace('/', ''), ...(item.shortcut ? [item.shortcut.toLowerCase()] : [])],
        category: 'navigation' as const,
      })),

      // Actions
      {
        id: 'action-new-watchlist',
        label: 'Create New Watchlist',
        description: 'Create a new watchlist',
        icon: React.createElement(Plus, { size: 16 }),
        shortcut: '⌘N',
        action: () => {
          const name = prompt('Enter watchlist name:');
          if (name?.trim()) {
            createWatchlist(name.trim());
          }
          setCommandPaletteOpen(false);
        },
        keywords: ['create', 'new', 'watchlist', 'add'],
        category: 'action',
      },
      {
        id: 'action-toggle-theme',
        label: 'Toggle Theme',
        description: 'Switch between dark, light, and system theme',
        icon: React.createElement(Zap, { size: 16 }),
        shortcut: '⌘D',
        action: () => {
          const { theme, setTheme } = useAppStore.getState();
          const modes: ('dark' | 'light' | 'system')[] = ['dark', 'light', 'system'];
          const currentIndex = modes.indexOf(theme);
          const nextMode = modes[(currentIndex + 1) % modes.length];
          setTheme(nextMode);
          setCommandPaletteOpen(false);
        },
        keywords: ['theme', 'dark', 'light', 'toggle', 'mode'],
        category: 'action',
      },
      {
        id: 'action-toggle-sidebar',
        label: 'Toggle Sidebar',
        description: 'Show or hide the sidebar',
        icon: React.createElement(BookOpen, { size: 16 }),
        shortcut: '⌘B',
        action: () => {
          useAppStore.getState().toggleSidebar();
          setCommandPaletteOpen(false);
        },
        keywords: ['sidebar', 'toggle', 'hide', 'show', 'menu'],
        category: 'action',
      },
      {
        id: 'action-shortcuts',
        label: 'Keyboard Shortcuts',
        description: 'Show all keyboard shortcuts',
        icon: React.createElement(HelpCircle, { size: 16 }),
        shortcut: '⌘/',
        action: () => {
          useAppStore.getState().setShortcutsHelpOpen(true);
          setCommandPaletteOpen(false);
        },
        keywords: ['shortcut', 'keyboard', 'keys', 'help'],
        category: 'action',
      },

      // Watchlists
      ...watchlists.slice(0, 5).map((wl) => ({
        id: `watchlist-${wl.id}`,
        label: wl.name,
        description: `${wl.items.length} stocks`,
        icon: React.createElement(BookOpen, { size: 16 }),
        action: () => {
          navigate(ROUTE_PATHS.WATCHLISTS);
          setCommandPaletteOpen(false);
        },
        keywords: [wl.name.toLowerCase(), 'watchlist', 'list'],
        category: 'watchlist' as const,
      })),
    ];

    setItems(commands);
  }, [watchlists, navigate, setCommandPaletteOpen]);

  // Filter items based on query
  const filteredItems = useMemo(() => items.filter((item) => {
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      item.label.toLowerCase().includes(q) ||
      item.description?.toLowerCase().includes(q) ||
      item.keywords.some((k) => k.includes(q)) ||
      item.shortcut?.toLowerCase().includes(q)
    );
  }), [items, query]);

  // Build stock result items (appear at the top when query is active)
  const stockCommandItems = useMemo<CommandItem[]>(() => query.length >= 1
    ? stockResults.map((s) => ({
        id: `stock-${s.symbol}`,
        label: s.symbol,
        description: s.name,
        icon: React.createElement(TrendingUp, { size: 16 }),
        action: () => {
          navigate(ROUTE_PATHS.STOCK(s.symbol));
          setCommandPaletteOpen(false);
        },
        keywords: [s.symbol.toLowerCase(), s.name.toLowerCase(), 'stock'],
        category: 'stocks' as const,
      }))
    : [], [query, stockResults, navigate, setCommandPaletteOpen]);

  // Merge: stock results first, then filtered commands
  const allFilteredItems = useMemo(() => query.length >= 1
    ? [...stockCommandItems, ...filteredItems]
    : filteredItems, [query, stockCommandItems, filteredItems]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!commandPaletteOpen) return;

      switch (e.key) {
        case 'Escape':
          setCommandPaletteOpen(false);
          setQuery('');
          setSelectedIndex(0);
          break;
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex((prev) => Math.min(prev + 1, allFilteredItems.length - 1));
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex((prev) => Math.max(prev - 1, 0));
          break;
        case 'Enter':
          e.preventDefault();
          if (allFilteredItems[selectedIndex]) {
            allFilteredItems[selectedIndex].action();
            setQuery('');
            setSelectedIndex(0);
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [commandPaletteOpen, allFilteredItems, selectedIndex, setCommandPaletteOpen]);

  // Focus input on open
  useEffect(() => {
    if (commandPaletteOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
      setSelectedIndex(0);
    }
  }, [commandPaletteOpen]);

  // Scroll selected item into view
  useEffect(() => {
    if (listRef.current && allFilteredItems[selectedIndex]) {
      const item = listRef.current.children[selectedIndex] as HTMLElement;
      item?.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex, allFilteredItems]);

  if (!commandPaletteOpen) return null;

  return (
    <div className="fixed inset-0 z-[800] flex items-start justify-center pt-20">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => setCommandPaletteOpen(false)}
        aria-hidden="true"
      />

      {/* Palette */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative w-full max-w-2xl mx-4 bg-popover border border-border rounded-xl shadow-2xl overflow-hidden animate-scale-in"
  >
        {/* Input */}
        <div className="relative p-4 border-b border-border">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground size-5" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type a command or search..."
              aria-label="Search commands"
              className="w-full pl-10 pr-10 py-3 bg-background border border-input rounded-lg text-lg focus:outline-none focus:ring-2 focus:ring-ring"
              autoComplete="off"
              spellCheck={false}
            />
            <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
              ⌘K
            </kbd>
          </div>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto overscroll-contain">
          <ul ref={listRef} className="py-2" role="listbox" aria-label="Commands">
            {allFilteredItems.length === 0 ? (
              <li className="px-4 py-8 text-center text-muted-foreground">
                {query ? `No results for “${query}”` : 'Type a command or search...'}
              </li>
            ) : (
              <>
                {groupItemsByCategory(allFilteredItems).map((group) => (
                  <React.Fragment key={group.category}>
                    <li className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider border-t border-border first:border-0">
                      {group.category}
                    </li>
                    {group.items.map((item) => {
                      const index = allFilteredItems.indexOf(item);
                      const isSelected = index === selectedIndex;
                      return (
                        <li
                          key={item.id}
                          className={cn(
                            'flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-colors',
                            isSelected && 'bg-accent text-accent-foreground'
                          )}
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            item.action();
                            setQuery('');
                            setSelectedIndex(0);
                          }}
                          onMouseEnter={() => setSelectedIndex(index)}
                        >
                          {item.icon && <span className="size-5 flex-shrink-0">{item.icon}</span>}
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{item.label}</p>
                            {item.description && (
                              <p className="text-sm text-muted-foreground truncate">{item.description}</p>
                            )}
                          </div>
                          {item.shortcut && (
                            <kbd className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded flex-shrink-0">
                              {item.shortcut}
                            </kbd>
                          )}
                          <ChevronRight size={14} className="text-muted-foreground flex-shrink-0" />
                        </li>
                      );
                    })}
                  </React.Fragment>
                ))}
              </>
            )}
          </ul>
        </div>

        {/* Footer hint */}
        <div className="p-3 border-t border-border bg-muted/50">
          <p className="text-xs text-muted-foreground text-center">
            Use ↑↓ to navigate, Enter to select, Esc to close
          </p>
        </div>
      </div>
    </div>
  );
}

interface CommandGroup {
  category: string;
  items: CommandItem[];
}

function groupItemsByCategory(items: CommandItem[]): CommandGroup[] {
  const categories = ['stocks', 'navigation', 'watchlist', 'action', 'settings'] as const;
  const groups: CommandGroup[] = categories
    .map((category): CommandGroup => ({
      category: category.charAt(0).toUpperCase() + category.slice(1),
      items: items.filter((item) => item.category === category),
    }))
    .filter((group): group is CommandGroup => group.items.length > 0);
  return groups;
}
