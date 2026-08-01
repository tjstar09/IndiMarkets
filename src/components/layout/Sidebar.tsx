/**
 * Sidebar - Left navigation sidebar with menu items, watchlists, favorites
 */

import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Search,
  TrendingUp,
  Map,
  Newspaper,
  Calendar,
  Calculator,
  Settings,
  ChevronRight,
  ChevronLeft,
  Plus,
  Star,
  FolderOpen,
  HelpCircle,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { useAppStore } from '@/store/useAppStore';
import { useWatchlistStore } from '@/store/useWatchlistStore';
import { NAV_ITEMS, ROUTE_PATHS } from '@/config/routes';

export function Sidebar() {
  const {
    sidebarOpen,
    sidebarCollapsed,
    setSidebarOpen,
    setSidebarCollapsed,
  } = useAppStore();

  const { watchlists, activeWatchlistId, favorites, createWatchlist } = useWatchlistStore();
  const location = useLocation();
  const [showWatchlists, setShowWatchlists] = useState(true);
  const [showFavorites, setShowFavorites] = useState(true);

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const handleCreateWatchlist = () => {
    const name = prompt('Enter watchlist name:');
    if (name?.trim()) {
      createWatchlist(name.trim());
    }
  };

  if (!sidebarOpen && !sidebarCollapsed) {
    return null;
  }

  return (
    <aside
      className={cn(
        'fixed lg:static inset-y-0 left-0 z-40 flex flex-col transition-all duration-200 bg-card border-r border-border',
        sidebarCollapsed ? 'w-16' : 'w-64',
        !sidebarOpen && 'lg:hidden'
      )}
      aria-label="Main navigation"
    >
      {/* Sidebar header with collapse toggle (desktop) */}
      <div className="flex h-14 items-center justify-between px-3 border-b border-border">
        {!sidebarCollapsed && (
          <span className="font-semibold text-sm truncate">Menu</span>
        )}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className={cn(
            'p-1.5 rounded-md hover:bg-accent transition-colors',
            sidebarCollapsed && 'ml-auto'
          )}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {sidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {/* Navigation items */}
      <nav className="flex-1 overflow-y-auto p-2 space-y-1" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                active
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                sidebarCollapsed && 'justify-center px-2'
              )}
              title={sidebarCollapsed ? item.label : undefined}
              aria-current={active ? 'page' : undefined}
            >
              <item.icon size={18} aria-hidden="true" />
              {!sidebarCollapsed && (
                <>
                  <span className="truncate">{item.label}</span>
                  {item.shortcut && (
                    <kbd className="ml-auto text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                      {item.shortcut}
                    </kbd>
                  )}
                </>
              )}
            </Link>
          );
        })}

        {/* Watchlists section */}
        {!sidebarCollapsed && (
          <>
            <div className="flex items-center justify-between px-3 py-2 mt-4">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Watchlists
              </h3>
              <button
                onClick={() => setShowWatchlists(!showWatchlists)}
                className="p-1 hover:bg-accent rounded transition-colors"
                aria-label={showWatchlists ? 'Collapse watchlists' : 'Expand watchlists'}
                aria-expanded={showWatchlists}
              >
                <ChevronRight size={12} className={cn('transition-transform', showWatchlists && 'rotate-90')} />
              </button>
            </div>

            {showWatchlists && (
              <div className="space-y-1 px-2 pb-2">
                {watchlists.map((watchlist) => {
                  const active = activeWatchlistId === watchlist.id;
                  return (
                    <Link
                      key={watchlist.id}
                      to={ROUTE_PATHS.WATCHLISTS}
                      className={cn(
                        'flex items-center gap-2 px-2 py-1.5 rounded-md text-sm transition-colors',
                        active
                          ? 'bg-accent text-accent-foreground'
                          : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                      )}
                      onClick={(e) => {
                        e.preventDefault();
                      }}
                    >
                      <FolderOpen size={16} />
                      <span className="truncate">{watchlist.name}</span>
                      {active && <span className="ml-auto text-primary">●</span>}
                    </Link>
                  );
                })}
                <button
                  onClick={handleCreateWatchlist}
                  className="flex items-center gap-2 w-full px-2 py-1.5 rounded-md text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
                >
                  <Plus size={16} />
                  <span>New Watchlist</span>
                </button>
              </div>
            )}
          </>
        )}

        {/* Favorites section */}
        {!sidebarCollapsed && favorites.length > 0 && (
          <>
            <div className="flex items-center justify-between px-3 py-2 mt-2">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Favorites
              </h3>
              <button
                onClick={() => setShowFavorites(!showFavorites)}
                className="p-1 hover:bg-accent rounded transition-colors"
                aria-label={showFavorites ? 'Collapse favorites' : 'Expand favorites'}
                aria-expanded={showFavorites}
              >
                <ChevronRight size={12} className={cn('transition-transform', showFavorites && 'rotate-90')} />
              </button>
            </div>

            {showFavorites && (
              <div className="space-y-1 px-2 pb-4">
                {favorites.slice(0, 10).map((fav) => (
                  <Link
                    key={fav.id}
                    to={ROUTE_PATHS.STOCK(fav.symbol)}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-md text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
                  >
                    <Star size={16} className="text-warning" />
                    <span className="truncate font-medium">{fav.symbol}</span>
                  </Link>
                ))}
                {favorites.length > 10 && (
                  <Link
                    to={ROUTE_PATHS.WATCHLISTS}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-md text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
                  >
                    <span className="truncate">+{favorites.length - 10} more</span>
                  </Link>
                )}
              </div>
            )}
          </>
        )}
      </nav>

      {/* Bottom section - Settings, Help */}
      <div className="border-t border-border p-2 space-y-1">
        {!sidebarCollapsed ? (
          <>
            <Link
              to={ROUTE_PATHS.SETTINGS}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                isActive(ROUTE_PATHS.SETTINGS)
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              <Settings size={18} />
              <span>Settings</span>
            </Link>
            <Link
              to="/help"
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                isActive('/help')
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              <HelpCircle size={18} />
              <span>Help & Shortcuts</span>
            </Link>
          </>
        ) : (
          <>
            <Link
              to={ROUTE_PATHS.SETTINGS}
              className={cn(
                'p-2 rounded-md transition-colors justify-center',
                isActive(ROUTE_PATHS.SETTINGS)
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
              title="Settings (⌘,)"
            >
              <Settings size={18} />
            </Link>
            <Link
              to="/help"
              className={cn(
                'p-2 rounded-md transition-colors justify-center',
                isActive('/help')
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
              title="Help & Shortcuts (⌘/)"
            >
              <HelpCircle size={18} />
            </Link>
          </>
        )}
      </div>
    </aside>
  );
}