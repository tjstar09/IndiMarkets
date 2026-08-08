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
    <header className="sticky top-0 z-30 h-14 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-full items-center justify-between px-4 gap-4">
        {/* Left side - Menu toggle, Logo, Search */}
        <div className="flex items-center gap-4 flex-1 min-w-0">
          {/* Mobile menu toggle */}
          <button
            className="lg:hidden p-2 rounded-md hover:bg-accent transition-colors"
            onClick={toggleSidebar}
            aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 font-bold text-xl text-foreground">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <LayoutDashboard size={16} className="text-primary-foreground" />
            </div>
            <span className="hidden sm:block">IndiMarkets</span>
          </Link>

          {/* Search */}
          <div className="relative flex-1 max-w-md hidden sm:block">
            <form onSubmit={handleSearchSubmit} ref={searchRef}>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground size-4" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setShowSearch(true)}
                  placeholder="Search stocks (⌘K)..."
                  aria-label="Search stocks"
                  className="w-full h-9 pl-9 pr-10 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  autoComplete="off"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label="Clear search"
                  >
                    <X size={14} />
                  </button>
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
            className="sm:hidden p-2 rounded-md hover:bg-accent transition-colors"
            onClick={() => setShowSearch(true)}
            aria-label="Search"
          >
            <Search size={20} />
          </button>
        </div>

        {/* Right side - Theme, Notifications, User */}
        <div className="flex items-center gap-1">
          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-md hover:bg-accent transition-colors"
            aria-label={`Current theme: ${themeMode}. Click to cycle.`}
            title={`Theme: ${themeMode} (⌘D)`}
          >
            <span key={resolvedMode} className="theme-icon-swap">
              {resolvedMode === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
            </span>
          </button>

          {/* Sidebar collapse toggle (desktop only) */}
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="hidden lg:flex p-2 rounded-md hover:bg-accent transition-colors"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={sidebarCollapsed ? 'Expand sidebar (⌘B)' : 'Collapse sidebar (⌘B)'}
          >
            {sidebarCollapsed ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 3H3v6M21 3h-6v6M3 21l7-7M21 21l-7-7" />
              </svg>
            )}
          </button>

          {/* Notifications */}
          <div className="relative" ref={notificationsRef}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 rounded-md hover:bg-accent transition-colors relative"
              aria-label="Notifications"
              aria-expanded={showNotifications}
            >
              <Bell size={20} />
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                3
              </span>
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-full mt-2 w-80 bg-popover border border-border rounded-lg shadow-lg p-4 z-50">
                <div className="font-medium mb-3">Notifications</div>
                <div className="space-y-3 max-h-60 overflow-y-auto">
                  <div className="p-2 text-sm text-muted-foreground">No new notifications</div>
                </div>
                <button className="mt-3 w-full text-sm text-primary hover:underline">View all</button>
              </div>
            )}
          </div>

          {/* Command palette shortcut hint */}
          <kbd className="hidden lg:inline-flex items-center gap-1 px-2 py-1 text-xs text-muted-foreground bg-muted rounded">
            <span>⌘</span><span>K</span>
          </kbd>

          {/* User menu */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 p-1.5 rounded-md hover:bg-accent transition-colors"
              aria-label="User menu"
              aria-expanded={showUserMenu}
            >
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                <User size={14} className="text-primary-foreground" />
              </div>
              <span className="hidden md:block text-sm font-medium">Guest</span>
              <ChevronDown size={16} className="text-muted-foreground" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 top-full mt-2 w-48 bg-popover border border-border rounded-lg shadow-lg py-1 z-50">
                <div className="px-3 py-2 border-b border-border">
                  <p className="text-sm font-medium">Guest User</p>
                  <p className="text-xs text-muted-foreground">Demo mode</p>
                </div>
                <Link
                  to={ROUTE_PATHS.SETTINGS}
                  className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent"
                  onClick={() => setShowUserMenu(false)}
                >
                  <Settings size={16} />
                  Settings
                </Link>
                <Link
                  to="/help"
                  className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent"
                  onClick={() => setShowUserMenu(false)}
                >
                  <HelpCircle size={16} />
                  Help & Shortcuts
                </Link>
                <hr className="my-1 border-border" />
                <button className="flex items-center gap-2 px-3 py-2 text-sm w-full text-left hover:bg-accent text-error">
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile search overlay */}
      {showSearch && (
        <div className="fixed inset-0 z-50 sm:hidden bg-background">
          <div className="p-4">
            <div className="flex items-center gap-2 mb-4">
              <button onClick={() => setShowSearch(false)} className="p-2" aria-label="Close search">
                <X size={24} />
              </button>
              <form onSubmit={handleSearchSubmit} className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground size-5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search stocks..."
                  aria-label="Search stocks"
                  className="w-full h-12 pl-10 pr-4 rounded-lg border border-input bg-background text-lg focus:outline-none focus:ring-2 focus:ring-ring"
                  autoComplete="off"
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