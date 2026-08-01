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
- [x] WatchlistsPage - Watchlist management with sidebar, table, create dialog
- [x] NotFoundPage - 404 page
- [x] StockNotFound - Stock not found with ASCII bull vs bear art and "Did you mean" suggestions

### Components Built
- [x] **Dashboard**: WidgetCard, StockQuoteRow, MarketIndices, TopGainers, TopLosers, SectorPerformance
- [x] **Stock**: StockHeader, StockChart, StockFundamentals, StockActions, StockNotFound
- [x] **Watchlist**: WatchlistHeader, WatchlistTable, CreateWatchlistDialog, WatchlistSidebar
- [x] **Common**: LoadingSkeleton (16 variants), SearchAutocomplete, ThemeProvider

---

## Remaining Pages (7 Placeholder Pages)

| # | Page | Store Ready | Types Ready | Priority |
|---|------|-------------|-------------|----------|
| 1 | **NewsPage** | ✅ useNewsStore (245 lines) | ✅ news.ts | HIGH |
| 2 | **SimulationPage** | ✅ useSimulationStore (657 lines) | ✅ simulation.ts | MEDIUM |
| 3 | **ScreenerPage** | ⚠️ Store needed | ✅ screener.ts | MEDIUM |
| 4 | **CalculatorsPage** | ⚠️ Store needed | ✅ stock.ts (SIP types) | MEDIUM |
| 5 | **HeatmapPage** | ⚠️ Store needed | ✅ chart.ts (heatmap types) | LOW |
| 6 | **IpoPage** | ⚠️ Store needed | ⚠️ Types needed | LOW |
| 7 | **SettingsPage** | ✅ useThemeStore + useAppStore | ✅ theme.ts | LOW |

---

## Known Issues

### TypeScript Errors — FIXED in `efd136d`
- [x] `CommandPalette.tsx:262` - Property 'items' does not exist on type 'CommandItem'
- [x] `Header.tsx:39` - 'commandPaletteOpen' declared but never read
- [x] `Header.tsx:41` - 'shortcutsHelpOpen' declared but never read
- [x] `Header.tsx:48` - 'setColorScheme' declared but never read
- [x] `MainLayout.tsx:5` - 'Navigate' imported but never used
- [x] `Sidebar.tsx:8-15` - Multiple unused imports (LayoutDashboard, BookOpen, Search, etc.)
- [x] `Sidebar.tsx:33` - 'setSidebarOpen' declared but never read
- [x] `routes.tsx:9` - 'Outlet' imported but never used
- [x] `NotFoundPage.tsx:6` - 'Search' imported but never used

### Build Issue (Pre-existing, unfixed)
- [ ] `npm run build` fails with `Invalid empty selector` from LightningCSS minification
  in `src/styles/animations.css:1014` (the `*` / `*::before` / `*::after` selectors
  inside `@media (prefers-reduced-motion: reduce)`). Dev server works fine. Documented
  in `.claude/skills/run-frontend/SKILL.md` Gotchas section.

### Missing Infrastructure
- [ ] **No API layer** - `src/services/` is empty (axios + react-query installed but unused)
- [ ] **No authentication** - User is always "Guest"
- [ ] **All data is mock** - Hardcoded in components or empty store arrays

### Minor Issues
- [ ] `useAlertStore` not exported from `store/index.ts` barrel file
- [ ] `SearchAutocomplete` uses hardcoded MOCK_SUGGESTIONS (16 stocks)

### Known UX Issues
- [ ] **Search suggestions break after hitting error page** - After navigating to an invalid stock URL (e.g., `/stock/XYZ123`), the search autocomplete dropdown stops appearing for subsequent searches. Requires page refresh to restore functionality. Root cause: likely related to React Router navigation clearing component state or lazy-loaded component not re-mounting properly.
- [ ] **"Did you mean" suggestions use basic fuzzy matching** - The `findSimilarStocks` function uses character sequence matching which can produce unexpected results for very short queries (1-2 chars). Needs tuning or a proper fuzzy search library.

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
| `5c7405e` | feat/watchlists-page | feat(watchlists): watchlist management page |
| `6a74827` | feat/watchlists-page | docs: add progress tracking file |
| `3b6cf09` | feat/watchlists-page | fix(search): add autocomplete to desktop search |
| `418c875` | feat/watchlists-page | feat(stock): stock not-found page with ASCII art |
| `1d280fb` | feat/watchlists-page | fix(search): autocomplete dropdown closing prematurely |
| `9012d3a` | feat/watchlists-page | fix: add missing mock stocks and fix search state |
| `20d561c` | feat/watchlists-page | feat(search): add "Did you mean" fuzzy matching |
| `a09864c` | master | docs: update progress with known search issue and recent commits |
| `efd136d` | feat/add-claude-skill-fix-tsc-errors | fix(ts): clear all pre-existing TSC errors + add run-frontend Claude skill |
| `9765232` | feat/add-claude-skill-fix-tsc-errors → master | chore(skill): clean up skill (remove stray screenshot, gitignore runtime outputs, cross-platform SKILL.md) |

---

## Tech Debt Notes

1. Mock data is scattered across components - should centralize in services
2. No error boundaries for graceful error handling
3. No loading states for page transitions (only component-level)
4. CommandPalette type mismatch needs investigation
5. Sidebar has many unused imports that should be cleaned up
