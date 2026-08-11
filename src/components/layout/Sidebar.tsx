/**
 * Sidebar - Left navigation sidebar with menu items, watchlists, favorites
 */

import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ChevronRight,
  ChevronLeft,
  Plus,
  Star,
  FolderOpen,
  HelpCircle,
  Settings,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { useAppStore } from '@/store/useAppStore';
import { useWatchlistStore } from '@/store/useWatchlistStore';
import { NAV_ITEMS, ROUTE_PATHS } from '@/config/routes';

export function Sidebar() {
  const {
    sidebarOpen,
    sidebarCollapsed,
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
        'fixed lg:static inset-y-0 left-0 z-40 flex flex-col transition-[width] duration-300 bg-card/95 backdrop-blur-xl border-r border-border/60',
        sidebarCollapsed ? 'w-[72px]' : 'w-64',
        !sidebarOpen && 'lg:hidden'
      )}
      aria-label="Main navigation"
    >
      {/* Sidebar header with collapse toggle (desktop) */}
      <div className="flex h-16 items-center justify-between px-3 border-b border-border/60">
        {!sidebarCollapsed && (
          <span className="font-bold text-sm bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">Menu</span>
        )}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className={cn(
            'p-1.5 rounded-lg hover:bg-accent/80 transition-all text-muted-foreground hover:text-foreground',
            sidebarCollapsed && 'mx-auto'
          )}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {sidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {/* Navigation items */}
      <nav className="flex-1 overflow-y-auto p-2.5 space-y-1 scrollbar-hide" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                'group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                active
                  ? 'bg-gradient-to-r from-primary/15 to-primary/5 text-primary shadow-sm shadow-primary/5 border border-primary/20'
                  : 'text-muted-foreground hover:bg-accent/70 hover:text-foreground border border-transparent',
                sidebarCollapsed && 'justify-center px-2'
              )}
              title={sidebarCollapsed ? item.label : undefined}
              aria-current={active ? 'page' : undefined}
            >
              <item.icon
                size={18}
                aria-hidden="true"
                className={cn(
                  'shrink-0 transition-transform duration-200 group-hover:scale-110',
                  active && 'text-primary'
                )}
              />
              {!sidebarCollapsed && (
                <>
                  <span className="truncate">{item.label}</span>
                  {item.shortcut && (
                    <kbd className="ml-auto text-[10px] text-muted-foreground bg-muted/80 border border-border px-1.5 py-0.5 rounded font-mono">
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
            <div className="flex items-center justify-between px-3 py-2.5 mt-4">
              <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                Watchlists
              </h3>
              <button
                onClick={() => setShowWatchlists(!showWatchlists)}
                className="p-1 hover:bg-accent rounded-lg transition-colors text-muted-foreground"
                aria-label={showWatchlists ? 'Collapse watchlists' : 'Expand watchlists'}
                aria-expanded={showWatchlists}
              >
                <ChevronRight size={12} className={cn('transition-transform duration-200', showWatchlists && 'rotate-90')} />
              </button>
            </div>

            {showWatchlists && (
              <div className="space-y-0.5 px-2 pb-2">
                {watchlists.map((watchlist) => {
                  const active = activeWatchlistId === watchlist.id;
                  return (
                    <Link
                      key={watchlist.id}
                      to={ROUTE_PATHS.WATCHLISTS}
                      className={cn(
                        'group flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm transition-all duration-200',
                        active
                          ? 'bg-accent/60 text-foreground'
                          : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
                      )}
                      onClick={(e) => {
                        e.preventDefault();
                      }}
                    >
                      <FolderOpen size={15} className="shrink-0 text-muted-foreground group-hover:text-primary transition-colors" />
                      <span className="truncate">{watchlist.name}</span>
                      {active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />}
                    </Link>
                  );
                })}
                <button
                  onClick={handleCreateWatchlist}
                  className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-lg text-sm text-muted-foreground hover:bg-accent/50 hover:text-foreground transition-all duration-200"
                >
                  <Plus size={15} className="shrink-0" />
                  <span>New Watchlist</span>
                </button>
              </div>
            )}
          </>
        )}

        {/* Favorites section */}
        {!sidebarCollapsed && favorites.length > 0 && (
          <>
            <div className="flex items-center justify-between px-3 py-2.5 mt-2">
              <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                Favorites
              </h3>
              <button
                onClick={() => setShowFavorites(!showFavorites)}
                className="p-1 hover:bg-accent rounded-lg transition-colors text-muted-foreground"
                aria-label={showFavorites ? 'Collapse favorites' : 'Expand favorites'}
                aria-expanded={showFavorites}
              >
                <ChevronRight size={12} className={cn('transition-transform duration-200', showFavorites && 'rotate-90')} />
              </button>
            </div>

            {showFavorites && (
              <div className="space-y-0.5 px-2 pb-4">
                {favorites.slice(0, 10).map((fav) => (
                  <Link
                    key={fav.id}
                    to={ROUTE_PATHS.STOCK(fav.symbol)}
                    className="group flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm text-muted-foreground hover:bg-accent/50 hover:text-foreground transition-all duration-200"
                  >
                    <Star size={15} className="shrink-0 text-amber-400 fill-amber-400/80 group-hover:scale-110 transition-transform" />
                    <span className="truncate font-medium">{fav.symbol}</span>
                  </Link>
                ))}
                {favorites.length > 10 && (
                  <Link
                    to={ROUTE_PATHS.WATCHLISTS}
                    className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm text-muted-foreground hover:bg-accent/50 hover:text-foreground transition-all duration-200"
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
      <div className="border-t border-border/60 p-2.5 space-y-1">
        {!sidebarCollapsed ? (
          <>
            <Link
              to={ROUTE_PATHS.SETTINGS}
              className={cn(
                'group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 border border-transparent',
                isActive(ROUTE_PATHS.SETTINGS)
                  ? 'bg-gradient-to-r from-primary/15 to-primary/5 text-primary border-primary/20'
                  : 'text-muted-foreground hover:bg-accent/70 hover:text-foreground'
              )}
            >
              <Settings size={18} className="shrink-0 group-hover:scale-110 transition-transform" />
              <span>Settings</span>
            </Link>
            <Link
              to="/help"
              className={cn(
                'group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 border border-transparent',
                isActive('/help')
                  ? 'bg-gradient-to-r from-primary/15 to-primary/5 text-primary border-primary/20'
                  : 'text-muted-foreground hover:bg-accent/70 hover:text-foreground'
              )}
            >
              <HelpCircle size={18} className="shrink-0 group-hover:scale-110 transition-transform" />
              <span>Help & Shortcuts</span>
            </Link>
          </>
        ) : (
          <>
            <Link
              to={ROUTE_PATHS.SETTINGS}
              className={cn(
                'p-2.5 rounded-xl transition-all duration-200 flex justify-center',
                isActive(ROUTE_PATHS.SETTINGS)
                  ? 'bg-primary/15 text-primary'
                  : 'text-muted-foreground hover:bg-accent/70 hover:text-foreground'
              )}
              title="Settings (⌘,)"
            >
              <Settings size={18} />
            </Link>
            <Link
              to="/help"
              className={cn(
                'p-2.5 rounded-xl transition-all duration-200 flex justify-center',
                isActive('/help')
                  ? 'bg-primary/15 text-primary'
                  : 'text-muted-foreground hover:bg-accent/70 hover:text-foreground'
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