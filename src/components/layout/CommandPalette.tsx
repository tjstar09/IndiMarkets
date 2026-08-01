/**
 * CommandPalette - Cmd+K quick action palette
 */

import { useState, useEffect, useRef } from 'react';
import React from 'react';
import { Search, Zap, BookOpen, Plus, HelpCircle, ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useAppStore } from '@/store/useAppStore';
import { NAV_ITEMS, ROUTE_PATHS } from '@/config/routes';
import { useWatchlistStore } from '@/store/useWatchlistStore';
import { useNavigate } from 'react-router-dom';

interface CommandItem {
  id: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
  shortcut?: string;
  action: () => void;
  keywords: string[];
  category: 'navigation' | 'watchlist' | 'action' | 'settings';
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

      // Quick stock search (placeholder - would integrate with search API)
      {
        id: 'search-stocks',
        label: 'Search Stocks',
        description: 'Search for a stock symbol or company name',
        icon: React.createElement(Search, { size: 16 }),
        shortcut: '⌘⇧S',
        action: () => {
          // Focus search input in header
          const searchInput = document.querySelector('header input[type="text"]') as HTMLInputElement;
          searchInput?.focus();
          setCommandPaletteOpen(false);
        },
        keywords: ['search', 'stock', 'symbol', 'find', 'company'],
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
  const filteredItems = items.filter((item) => {
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      item.label.toLowerCase().includes(q) ||
      item.description?.toLowerCase().includes(q) ||
      item.keywords.some((k) => k.includes(q)) ||
      item.shortcut?.toLowerCase().includes(q)
    );
  });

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
          setSelectedIndex((prev) => Math.min(prev + 1, filteredItems.length - 1));
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex((prev) => Math.max(prev - 1, 0));
          break;
        case 'Enter':
          e.preventDefault();
          if (filteredItems[selectedIndex]) {
            filteredItems[selectedIndex].action();
            setQuery('');
            setSelectedIndex(0);
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [commandPaletteOpen, filteredItems, selectedIndex, setCommandPaletteOpen]);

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
    if (listRef.current && filteredItems[selectedIndex]) {
      const item = listRef.current.children[selectedIndex] as HTMLElement;
      item?.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex, filteredItems]);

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
      <div className="relative w-full max-w-2xl mx-4 bg-popover border border-border rounded-xl shadow-2xl overflow-hidden animate-scale-in">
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
        <div className="max-h-96 overflow-y-auto">
          <ul ref={listRef} className="py-2" role="listbox" aria-label="Commands">
            {filteredItems.length === 0 ? (
              <li className="px-4 py-8 text-center text-muted-foreground">
                No commands found
              </li>
            ) : (
              <>
                {groupItemsByCategory(filteredItems).map((group, groupIndex) => (
                  <React.Fragment key={group.category}>
                    <li className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider border-t border-border first:border-0">
                      {group.category}
                    </li>
                    {group.items.map((item, itemIndex) => {
                      const index = groupIndex === 0 ? itemIndex : 
                        groupIndex > 0 ? itemIndex + filteredItems.slice(0, groupIndex).reduce((acc, g) => acc + g.items.length, 0) : itemIndex;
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

function groupItemsByCategory(items: CommandItem[]) {
  const categories = ['navigation', 'watchlist', 'action', 'settings'] as const;
  interface Group {
    category: string;
    items: CommandItem[];
  }
  const groups: Group[] = categories
    .map((category): Group => ({
      category: category.charAt(0).toUpperCase() + category.slice(1),
      items: items.filter((item) => item.category === category),
    }))
    .filter((group): group is Group => group.items.length > 0);
  return groups;
}
