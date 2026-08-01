/**
 * IndiMarkets Route Configuration
 * Centralized routing for the entire application
 */

import { lazy, Suspense } from 'react';
import { RouteObject } from 'react-router-dom';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { Outlet } from 'react-router-dom';

// ============================================
// LAZY LOADED PAGES
// ============================================

const HomePage = lazy(() => import('@/pages/HomePage').then(m => ({ default: m.HomePage })));
const StockPage = lazy(() => import('@/pages/StockPage').then(m => ({ default: m.StockPage })));
const WatchlistsPage = lazy(() => import('@/pages/WatchlistsPage').then(m => ({ default: m.WatchlistsPage })));
const ScreenerPage = lazy(() => import('@/pages/ScreenerPage').then(m => ({ default: m.ScreenerPage })));
const SimulationPage = lazy(() => import('@/pages/SimulationPage').then(m => ({ default: m.SimulationPage })));
const NewsPage = lazy(() => import('@/pages/NewsPage').then(m => ({ default: m.NewsPage })));
const HeatmapPage = lazy(() => import('@/pages/HeatmapPage').then(m => ({ default: m.HeatmapPage })));
const IpoPage = lazy(() => import('@/pages/IpoPage').then(m => ({ default: m.IpoPage })));
const CalculatorsPage = lazy(() => import('@/pages/CalculatorsPage').then(m => ({ default: m.CalculatorsPage })));
const SettingsPage = lazy(() => import('@/pages/SettingsPage').then(m => ({ default: m.SettingsPage })));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })));

// ============================================
// LAYOUT COMPONENTS
// ============================================

const MainLayout = lazy(() => import('@/components/layout/MainLayout').then(m => ({ default: m.MainLayout })));

// ============================================
// ROUTE DEFINITIONS
// ============================================

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: (
          <Suspense fallback={<LoadingSkeleton type="page" />}>
            <HomePage />
          </Suspense>
        ),
      },
      {
        path: 'stock/:symbol',
        element: (
          <Suspense fallback={<LoadingSkeleton type="stock" />}>
            <StockPage />
          </Suspense>
        ),
      },
      {
        path: 'watchlists',
        element: (
          <Suspense fallback={<LoadingSkeleton type="watchlist" />}>
            <WatchlistsPage />
          </Suspense>
        ),
      },
      {
        path: 'screener',
        element: (
          <Suspense fallback={<LoadingSkeleton type="screener" />}>
            <ScreenerPage />
          </Suspense>
        ),
      },
      {
        path: 'simulation',
        element: (
          <Suspense fallback={<LoadingSkeleton type="simulation" />}>
            <SimulationPage />
          </Suspense>
        ),
      },
      {
        path: 'news',
        element: (
          <Suspense fallback={<LoadingSkeleton type="news" />}>
            <NewsPage />
          </Suspense>
        ),
      },
      {
        path: 'heatmap',
        element: (
          <Suspense fallback={<LoadingSkeleton type="heatmap" />}>
            <HeatmapPage />
          </Suspense>
        ),
      },
      {
        path: 'ipo',
        element: (
          <Suspense fallback={<LoadingSkeleton type="ipo" />}>
            <IpoPage />
          </Suspense>
        ),
      },
      {
        path: 'calculators',
        element: (
          <Suspense fallback={<LoadingSkeleton type="calculators" />}>
            <CalculatorsPage />
          </Suspense>
        ),
      },
      {
        path: 'settings',
        element: (
          <Suspense fallback={<LoadingSkeleton type="settings" />}>
            <SettingsPage />
          </Suspense>
        ),
      },
    ],
  },
  {
    path: '*',
    element: (
      <Suspense fallback={<LoadingSkeleton type="page" />}>
        <NotFoundPage />
      </Suspense>
    ),
  },
];

// ============================================
// ROUTE PATH CONSTANTS
// ============================================

export const ROUTE_PATHS = {
  HOME: '/',
  STOCK: (symbol: string) => `/stock/${symbol}`,
  WATCHLISTS: '/watchlists',
  SCREENER: '/screener',
  SIMULATION: '/simulation',
  NEWS: '/news',
  HEATMAP: '/heatmap',
  IPO: '/ipo',
  CALCULATORS: '/calculators',
  SETTINGS: '/settings',
} as const;

// ============================================
// NAVIGATION ITEMS (for sidebar/header)
// ============================================

import {
  LayoutDashboard,
  Search,
  TrendingUp,
  Newspaper,
  Map,
  Calendar,
  Calculator,
  Settings,
  BookOpen,
} from 'lucide-react';

export interface NavItem {
  path: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  shortcut?: string;
  badge?: string;
  children?: NavItem[];
}

export const NAV_ITEMS: NavItem[] = [
  {
    path: ROUTE_PATHS.HOME,
    label: 'Dashboard',
    icon: LayoutDashboard,
    shortcut: '⌘1',
  },
  {
    path: ROUTE_PATHS.WATCHLISTS,
    label: 'Watchlists',
    icon: BookOpen,
    shortcut: '⌘2',
  },
  {
    path: ROUTE_PATHS.SCREENER,
    label: 'Screener',
    icon: Search,
    shortcut: '⌘3',
  },
  {
    path: ROUTE_PATHS.SIMULATION,
    label: 'Paper Trading',
    icon: TrendingUp,
    shortcut: '⌘4',
  },
  {
    path: ROUTE_PATHS.HEATMAP,
    label: 'Heatmap',
    icon: Map,
    shortcut: '⌘5',
  },
  {
    path: ROUTE_PATHS.NEWS,
    label: 'News',
    icon: Newspaper,
  },
  {
    path: ROUTE_PATHS.IPO,
    label: 'IPO Calendar',
    icon: Calendar,
  },
  {
    path: ROUTE_PATHS.CALCULATORS,
    label: 'Calculators',
    icon: Calculator,
  },
  {
    path: ROUTE_PATHS.SETTINGS,
    label: 'Settings',
    icon: Settings,
    shortcut: '⌘,',
  },
];

// ============================================
// BREADCRUMB CONFIGURATION
// ============================================

export const BREADCRUMB_MAP: Record<string, { label: string; parent?: string }> = {
  '/': { label: 'Dashboard' },
  '/stock': { label: 'Stock', parent: '/' },
  '/watchlists': { label: 'Watchlists', parent: '/' },
  '/screener': { label: 'Screener', parent: '/' },
  '/simulation': { label: 'Paper Trading', parent: '/' },
  '/news': { label: 'News', parent: '/' },
  '/heatmap': { label: 'Heatmap', parent: '/' },
  '/ipo': { label: 'IPO Calendar', parent: '/' },
  '/calculators': { label: 'Calculators', parent: '/' },
  '/settings': { label: 'Settings', parent: '/' },
};

// ============================================
// ROUTE GUARDS (for future auth implementation)
// ============================================

export const PUBLIC_ROUTES = ['/login', '/register'];
export const PROTECTED_ROUTES = ['/settings', '/simulation'];

export const requiresAuth = (pathname: string): boolean => {
  return PROTECTED_ROUTES.some(route => pathname.startsWith(route));
};

export const isPublicRoute = (pathname: string): boolean => {
  return PUBLIC_ROUTES.some(route => pathname.startsWith(route));
};

// ============================================
// HELPER: Generate breadcrumbs from pathname
// ============================================

export const generateBreadcrumbs = (pathname: string) => {
  const segments = pathname.split('/').filter(Boolean);
  const breadcrumbs: Array<{ label: string; path: string }> = [
    { label: 'Dashboard', path: '/' },
  ];

  let currentPath = '';
  for (const segment of segments) {
    currentPath += `/${segment}`;
    const config = BREADCRUMB_MAP[currentPath] || BREADCRUMB_MAP[`/${segment}`];
    if (config) {
      breadcrumbs.push({ label: config.label, path: currentPath });
    }
  }

  return breadcrumbs;
};