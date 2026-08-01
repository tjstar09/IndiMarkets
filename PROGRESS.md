# IndiMarkets Frontend - Progress Tracker

## Completed Features

### Core Infrastructure
- [x] Project setup: React 19 + TypeScript + Vite 8 + Tailwind CSS 4
- [x] Path aliases (@components, @hooks, @store, etc.)
- [x] API proxy (/api → localhost:3001, /ws → ws://localhost:3001)
- [x] Dark/Light theme system with CSS variables (7 color schemes)
- [x] Router setup with lazy-loaded pages
- [x] Zustand stores (9 stores, all with persistence)
- [x] Comprehensive type system (11 type files, 5000+ lines)
- [x] Constants file (1145 lines - indices, indicators, tools, etc.)
- [x] Utility functions (formatters, cn, debounce)

### Layout Components
- [x] MainLayout - App shell with sidebar + header + outlet
- [x] Sidebar - Collapsible nav with watchlists section
- [x] Header - Search, theme toggle, notifications, user menu
- [x] CommandPalette - Cmd+K with fuzzy search

### Pages Completed
- [x] HomePage - Dashboard with MarketIndices, TopGainers, TopLosers, SectorPerformance
- [x] StockPage - Stock detail with header, chart, fundamentals, actions
- [x] NotFoundPage - 404 page

### Components Built
- [x] **Dashboard**: WidgetCard, StockQuoteRow, MarketIndices, TopGainers, TopLosers, SectorPerformance
- [x] **Stock**: StockHeader, StockChart, StockFundamentals, StockActions
- [x] **Common**: LoadingSkeleton (16 variants), SearchAutocomplete, ThemeProvider

---

## Remaining Pages (8 Placeholder Pages)

| # | Page | Store Ready | Types Ready | Priority |
|---|------|-------------|-------------|----------|
| 1 | **WatchlistsPage** | ✅ useWatchlistStore (481 lines) | ✅ watchlist.ts | HIGH |
| 2 | **NewsPage** | ✅ useNewsStore (245 lines) | ✅ news.ts | HIGH |
| 3 | **SimulationPage** | ✅ useSimulationStore (657 lines) | ✅ simulation.ts | MEDIUM |
| 4 | **ScreenerPage** | ⚠️ Store needed | ✅ screener.ts | MEDIUM |
| 5 | **CalculatorsPage** | ⚠️ Store needed | ✅ stock.ts (SIP types) | MEDIUM |
| 6 | **HeatmapPage** | ⚠️ Store needed | ✅ chart.ts (heatmap types) | LOW |
| 7 | **IpoPage** | ⚠️ Store needed | ⚠️ Types needed | LOW |
| 8 | **SettingsPage** | ✅ useThemeStore + useAppStore | ✅ theme.ts | LOW |

---

## Known Issues

### TypeScript Errors (Pre-existing)
- [ ] `CommandPalette.tsx:262` - Property 'items' does not exist on type 'CommandItem'
- [ ] `Header.tsx:39` - 'commandPaletteOpen' declared but never read
- [ ] `Header.tsx:41` - 'shortcutsHelpOpen' declared but never read
- [ ] `Header.tsx:48` - 'setColorScheme' declared but never read
- [ ] `MainLayout.tsx:5` - 'Navigate' imported but never used
- [ ] `Sidebar.tsx:8-15` - Multiple unused imports (LayoutDashboard, BookOpen, Search, etc.)
- [ ] `Sidebar.tsx:33` - 'setSidebarOpen' declared but never read
- [ ] `routes.tsx:9` - 'Outlet' imported but never used
- [ ] `NotFoundPage.tsx:6` - 'Search' imported but never used

### Missing Infrastructure
- [ ] **No API layer** - `src/services/` is empty (axios + react-query installed but unused)
- [ ] **No authentication** - User is always "Guest"
- [ ] **All data is mock** - Hardcoded in components or empty store arrays

### Minor Issues
- [ ] `useAlertStore` not exported from `store/index.ts` barrel file
- [ ] `SearchAutocomplete` uses hardcoded MOCK_SUGGESTIONS (16 stocks)

---

## Recommended Build Order

### Phase 1 - Core Features (Next)
1. **WatchlistsPage** - Store is complete, ties into existing favorites, core user feature
2. **NewsPage** - Store is complete, straightforward content page
3. **ScreenerPage** - Needs store creation, but types/presets are defined

### Phase 2 - Advanced Features
4. **SimulationPage** - Most complex store (657 lines), Indian brokerage calculations, unique differentiator
5. **CalculatorsPage** - SIP/Lumpsum/Returns calculators, types defined in stock.ts

### Phase 3 - Visual Features
6. **HeatmapPage** - Market heatmap visualization, types in chart.ts
7. **IpoPage** - IPO calendar/listing, needs types
8. **SettingsPage** - Theme + app settings, stores exist

### Phase 4 - Infrastructure
9. **API Layer** - Create services with axios + react-query
10. **Authentication** - Login/register flow
11. **Real Data Integration** - Replace mock data with API calls

---

## Git History

| Commit | Branch | Description |
|--------|--------|-------------|
| `1f7d978` | master | Initial commit: project scaffold |
| `1f1bad6` | master | fix: remove duplicate BrowserRouter |
| `1333742` → `9a9077a` | feat/dashboard-widgets → master | feat(dashboard): widget components |
| `4170f94` | feat/stock-page → master | feat(stock): stock detail page |
| `964a3cc` | master | Merge feat/stock-page |

---

## Tech Debt Notes

1. Mock data is scattered across components - should centralize in services
2. No error boundaries for graceful error handling
3. No loading states for page transitions (only component-level)
4. CommandPalette type mismatch needs investigation
5. Sidebar has many unused imports that should be cleaned up
