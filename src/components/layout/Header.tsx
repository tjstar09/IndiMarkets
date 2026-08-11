/**
 * Header - Top navigation bar with logo, search, theme toggle, user menu
 */

import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  Search,
  Sun,
  Moon,
  Bell,
  User,
  ChevronDown,
  LayoutDashboard,
  Settings,
  HelpCircle,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { useThemeStore } from '@/store/useThemeStore';
import { SearchAutocomplete } from '@/components/common/SearchAutocomplete';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { ROUTE_PATHS } from '@/config/routes';

export function Header() {
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const searchRef = useRef<HTMLFormElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  
  const {
    sidebarOpen,
    sidebarCollapsed,
    toggleSidebar,
    setSidebarCollapsed,
    setCommandPaletteOpen,
    setShortcutsHelpOpen,
  } = useAppStore();

  // Real theme from the theme store (single source of truth)
  const themeMode = useThemeStore((s) => s.config.mode);
  const resolvedMode = useThemeStore((s) => s.resolvedMode);
  const toggleMode = useThemeStore((s) => s.toggleMode);
  
  const navigate = useNavigate();

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) {
        setShowSearch(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setShowUserMenu(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(target)) {
        setShowNotifications(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close search when clicking on autocomplete suggestion
  const handleSearchSelect = (symbol: string) => {
    navigate(ROUTE_PATHS.STOCK(symbol));
    setSearchQuery('');
    setShowSearch(false);
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Cmd/Ctrl + K for command palette
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault();
        setCommandPaletteOpen(true);
      }
      
      // Cmd/Ctrl + / for shortcuts help
      if ((event.metaKey || event.ctrlKey) && event.key === '/') {
        event.preventDefault();
        setShortcutsHelpOpen(true);
      }

      // Cmd/Ctrl + D to toggle theme
      if ((event.metaKey || event.ctrlKey) && event.key === 'd') {
        event.preventDefault();
        toggleMode();
      }

      // Escape to close dropdowns
      if (event.key === 'Escape') {
        setShowSearch(false);
        setShowUserMenu(false);
        setShowNotifications(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [setCommandPaletteOpen, setShortcutsHelpOpen, toggleMode]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(ROUTE_PATHS.STOCK(searchQuery.trim().toUpperCase()));
      setSearchQuery('');
      setShowSearch(false);
    }
  };

  const toggleTheme = () => {
    toggleMode();
  };

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-border/60 bg-background/80 backdrop-blur-xl transition-all duration-300">
      <div className="flex h-full items-center justify-between px-4 sm:px-6 gap-4">
        {/* Left side - Menu toggle, Logo, Search */}
        <div className="flex items-center gap-4 flex-1 min-w-0">
          {/* Mobile menu toggle */}
          <button
            className="lg:hidden p-2 rounded-xl hover:bg-accent/80 transition-all text-muted-foreground hover:text-foreground active:scale-95"
            onClick={toggleSidebar}
            aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 font-bold text-xl text-foreground group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary via-primary/90 to-primary/70 flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform">
              <LayoutDashboard size={18} className="text-primary-foreground" />
            </div>
            <span className="hidden sm:block font-extrabold tracking-tight bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
              Indi<span className="text-primary">Markets</span>
            </span>
          </Link>

          {/* Search */}
          <div className="relative flex-1 max-w-md hidden sm:block">
            <form onSubmit={handleSearchSubmit} ref={searchRef}>
              <div className="relative group">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors size-4" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setShowSearch(true)}
                  placeholder="Search stocks, indices, ETFs (⌘K)..."
                  aria-label="Search stocks"
                  className="w-full h-10 pl-10 pr-10 rounded-xl border border-border/80 bg-card/60 backdrop-blur-sm text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary shadow-sm transition-all"
                  autoComplete="off"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1 rounded-md hover:bg-accent transition-colors"
                    aria-label="Clear search"
                  >
                    <X size={14} />
                  </button>
                ) : (
                  <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden md:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground bg-muted/80 border border-border rounded-md shadow-xs">
                    <span>⌘</span><span>K</span>
                  </kbd>
                )}
              </div>
              {showSearch && (
                <ErrorBoundary fallback={null}>
                  <SearchAutocomplete
                    query={searchQuery}
                    onSelect={handleSearchSelect}
                  />
                </ErrorBoundary>
              )}
            </form>
          </div>

          {/* Mobile search button */}
          <button
            className="sm:hidden p-2 rounded-xl hover:bg-accent/80 transition-all text-muted-foreground hover:text-foreground active:scale-95"
            onClick={() => setShowSearch(true)}
            aria-label="Search"
          >
            <Search size={20} />
          </button>
        </div>

        {/* Right side - Theme, Notifications, User */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-xl hover:bg-accent/80 transition-all text-muted-foreground hover:text-foreground active:scale-95"
            aria-label={`Current theme: ${themeMode}. Click to cycle.`}
            title={`Theme: ${themeMode} (⌘D)`}
          >
            <span key={resolvedMode} className="theme-icon-swap">
              {resolvedMode === 'dark' ? <Moon size={20} className="text-amber-400" /> : <Sun size={20} className="text-amber-500" />}
            </span>
          </button>

          {/* Sidebar collapse toggle (desktop only) */}
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="hidden lg:flex p-2.5 rounded-xl hover:bg-accent/80 transition-all text-muted-foreground hover:text-foreground active:scale-95"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={sidebarCollapsed ? 'Expand sidebar (⌘B)' : 'Collapse sidebar (⌘B)'}
          >
            {sidebarCollapsed ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 3H3v6M21 3h-6v6M3 21l7-7M21 21l-7-7" />
              </svg>
            )}
          </button>

          {/* Notifications */}
          <div className="relative" ref={notificationsRef}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2.5 rounded-xl hover:bg-accent/80 transition-all text-muted-foreground hover:text-foreground relative active:scale-95"
              aria-label="Notifications"
              aria-expanded={showNotifications}
            >
              <Bell size={20} />
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-sm">
                3
              </span>
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-full mt-2 w-80 bg-card border border-border rounded-2xl shadow-xl p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-border/60">
                  <span className="font-semibold text-sm">Notifications</span>
                  <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">3 unread</span>
                </div>
                <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                  <div className="p-2.5 rounded-xl bg-accent/40 border border-border/40 text-xs space-y-1">
                    <div className="font-medium text-foreground">NIFTY 50 breakout alert</div>
                    <div className="text-muted-foreground">Index crossed 24,650 resistance level on high volume.</div>
                    <div className="text-[10px] text-muted-foreground/80">10 mins ago</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-accent/20 border border-border/40 text-xs space-y-1">
                    <div className="font-medium text-foreground">Market Open</div>
                    <div className="text-muted-foreground">NSE and BSE live feed streaming normally.</div>
                    <div className="text-[10px] text-muted-foreground/80">2 hours ago</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-accent/20 border border-border/40 text-xs space-y-1">
                    <div className="font-medium text-foreground">IPO Bidding Open</div>
                    <div className="text-primary font-medium">Upcoming mainboard IPOs open for subscription.</div>
                    <div className="text-[10px] text-muted-foreground/80">5 hours ago</div>
                  </div>
                </div>
                <button className="mt-3 w-full py-2 text-xs font-medium text-primary hover:bg-primary/5 rounded-lg transition-colors">
                  Mark all as read
                </button>
              </div>
            )}
          </div>

          {/* User menu */}
          <div className="relative ml-1" ref={userMenuRef}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-accent/80 transition-all border border-border/60 bg-card/40 shadow-xs"
              aria-label="User menu"
              aria-expanded={showUserMenu}
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-primary/80 flex items-center justify-center shadow-sm">
                <User size={15} className="text-primary-foreground" />
              </div>
              <div className="hidden md:block text-left pr-1">
                <p className="text-xs font-semibold leading-none">Guest User</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">Paper Trading</p>
              </div>
              <ChevronDown size={14} className="text-muted-foreground hidden md:block" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-card border border-border rounded-2xl shadow-xl py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="px-3 py-2.5 border-b border-border/60">
                  <p className="text-sm font-semibold text-foreground">Guest User</p>
                  <p className="text-xs text-muted-foreground">demo@indimarkets.in</p>
                </div>
                <div className="p-1">
                  <Link
                    to={ROUTE_PATHS.SETTINGS}
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl hover:bg-accent text-foreground/90 transition-colors"
                    onClick={() => setShowUserMenu(false)}
                  >
                    <Settings size={15} className="text-muted-foreground" />
                    Settings & Preferences
                  </Link>
                  <Link
                    to="/help"
                    className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-xl hover:bg-accent text-foreground/90 transition-colors"
                    onClick={() => setShowUserMenu(false)}
                  >
                    <HelpCircle size={15} className="text-muted-foreground" />
                    Help & Keyboard Shortcuts
                  </Link>
                </div>
                <div className="border-t border-border/60 my-1 p-1">
                  <button className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium w-full text-left rounded-xl hover:bg-red-500/10 text-red-500 transition-colors">
                    <LogOut size={15} />
                    Logout Session
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile search overlay */}
      {showSearch && (
        <div className="fixed inset-0 z-50 sm:hidden bg-background/95 backdrop-blur-2xl p-4 animate-in fade-in duration-200">
          <div className="flex items-center gap-2 mb-4">
            <button onClick={() => setShowSearch(false)} className="p-2 rounded-xl hover:bg-accent text-muted-foreground hover:text-foreground" aria-label="Close search">
              <X size={22} />
            </button>
            <form onSubmit={handleSearchSubmit} className="flex-1 relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground size-5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search stocks, indices, ETFs..."
                aria-label="Search stocks"
                className="w-full h-12 pl-11 pr-4 rounded-xl border border-border bg-card text-base focus:outline-none focus:ring-2 focus:ring-primary shadow-md"
                autoComplete="off"
                autoFocus
              />
            </form>
          </div>
          <ErrorBoundary fallback={null}>
            <SearchAutocomplete
              query={searchQuery}
              onSelect={handleSearchSelect}
            />
          </ErrorBoundary>
        </div>
      )}
    </header>
  );
}

// LogOut icon (not in lucide-react, using a simple path)
function LogOut({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" x2="9" y1="12" y2="12" />
    </svg>
  );
}