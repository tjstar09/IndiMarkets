# IndiMarkets Frontend - Progress Tracker

## Current Status: Production-ready frontend with live data

All 11 pages fully built. Hybrid backend API (IndianAPI primary + Yahoo Finance for indices/history). Multi-source news via IndianAPI. Stock autocomplete across the app. Graceful fallback when server is offline. Full UI/UX overhaul shipped (indigo design system, DM Sans, glassmorphic header/sidebar).

---

## Completed Features

### Core Infrastructure
- [x] Project setup: React 19 + TypeScript + Vite 8 + Tailwind CSS 4
- [x] Path aliases (@components, @hooks, @store, etc.)
- [x] API proxy (/api → localhost:3001, /ws → ws://localhost:3001)
- [x] Dark/Light theme system with CSS variables (10 color schemes: default + 6 accents + 3
      theme-factory-inspired presets: Modern Minimalist, Ocean Depths, Midnight Galaxy)
- [x] Header + CommandPalette theme toggle wired to the single theme store (⌘D shortcut)
- [x] Smooth animated theme transitions (theme-transitioning + icon swap, reduced-motion safe)
- [x] Router setup with lazy-loaded pages
- [x] Zustand stores (10 stores, all with persistence; 9 exported from barrel)
- [x] Comprehensive type system (11 type files, 5000+ lines)
- [x] Constants file (indices, indicators, tools, etc.)
- [x] Utility functions (formatters, cn, debounce)
- [x] ErrorBoundary component wrapping app and SearchAutocomplete
- [x] React Query configured with retry: false, no aggressive polling

### UI/UX Overhaul (`feat/ui-ux-overhaul`)
- [x] Design system refresh: indigo `#6366F1` primary (was `#007AFF`), emerald up / red down, zinc dark-first grays
- [x] Fonts: DM Sans (UI/display) + JetBrains Mono (tabular data)
- [x] Refined tokens: 16px card radius, softer layered shadows, 6px scrollbars, glow accents
- [x] Glassmorphic sticky header (blur, gradient logo, ⌘K hint, rich notifications/user dropdowns)
- [x] Sidebar with gradient active states, icon hover-scale, refined watchlist/favorites sections
- [x] Micro-interactions: press-scale, shimmer skeletons, animated modal/dropdown/tab entrances, price-change badges
- [x] Dashboard polish: hoverable index tiles, icon chips on widgets, market-status pill on Home page

### Backend API Server (`server/server.js`)
- [x] Express server on port 3001 with CORS
- [x] Hybrid data source: IndianAPI (quotes, news, trending, IPO, screener) + yahoo-finance2 v4 (indices, history)
- [x] Requires `INDIANAPI_KEY` in `server/.env` (gitignored)
- [x] Endpoints: `/api/stock/quote`, `/api/stock/quotes`, `/api/stock/history`, `/api/stock/fundamentals`, `/api/stock/search`, `/api/indices`, `/api/news`, `/api/trending`, `/api/heatmap`, `/api/ipo`, `/api/screener` (POST)
- [x] Sequential fetching with 150-250ms delay to avoid upstream rate limiting
- [x] In-memory cache (1min quotes/indices, 5min news/heatmap, 10min screener/IPO/fundamentals)
- [x] All endpoints return 200 with empty data on error (frontend shows mock)
- [x] Global uncaughtException/unhandledRejection handlers prevent crashes
- [x] History endpoint filters out null OHLC candles (Yahoo sparse data)
- [x] Screener pre-warms a 10-minute cache at server start (~15s first load)

### Market News (`server/server.js` → `/api/news`)
- [x] Aggregated Indian market news via IndianAPI `/news` (50 items)
- [x] Server-side normalization (title, summary, source, topics, timestamps)
- [x] 5-minute cache for aggregated news

### Frontend Service Layer (`src/services/`)
- [x] `api.ts` - Axios client with error interceptor
- [x] `stockService.ts` - getQuote, getQuotes, getHistory, getFundamentals, searchStocks, getIndices, getHeatmap, getIpoCalendar
- [x] `newsService.ts` - getGeneralNews
- [x] `screenerService.ts` - runScreener (POST with filters, server-side screening)
- [x] `hooks.ts` - All React Query hooks with retry: false, staleTime 5-10min (useStockQuote, useIndices, useNews, useHeatmap, useIpoCalendar, useScreenerQuery, ...)
- [x] Mock data fallback in every page (works without server)

### Layout Components
- [x] MainLayout - App shell with sidebar + header + outlet
- [x] Sidebar - Collapsible nav with watchlists section
- [x] Header - Search with autocomplete (desktop + mobile), theme toggle, notifications
- [x] CommandPalette - Cmd+K with live stock search results + commands

### Pages (all 11 complete)
- [x] **HomePage** - Dashboard with MarketIndices, TopGainers, TopLosers, SectorPerformance
- [x] **StockPage** - Stock detail with header, chart, fundamentals, actions (no mock data, clean error state)
- [x] **WatchlistsPage** - Watchlist management with sidebar, table, create dialog
- [x] **NewsPage** - Multi-source news via IndianAPI with category tabs, sentiment overview, source filter
- [x] **ScreenerPage** - Stock screener with live IndianAPI screening, filter panel, results table, bulk actions, mock fallback
- [x] **SimulationPage** - Paper trading with portfolio, trade form (with autocomplete), order history
- [x] **CalculatorsPage** - SIP, Lumpsum, Returns calculators
- [x] **HeatmapPage** - Market heatmap visualization
- [x] **IpoPage** - IPO calendar/listings
- [x] **SettingsPage** - Theme + app settings
- [x] **NotFoundPage** - 404 page

### Components Built
- [x] **Dashboard**: WidgetCard, StockQuoteRow, MarketIndices, TopGainers, TopLosers, SectorPerformance
- [x] **Stock**: StockHeader, StockChart, StockFundamentals, StockActions, StockNotFound
- [x] **Watchlist**: WatchlistHeader, WatchlistTable, CreateWatchlistDialog, WatchlistSidebar
- [x] **News**: NewsCard, NewsCategoryTabs, BreakingNewsBar, NewsFilterBar, SentimentOverview, SentimentBadge
- [x] **Simulation**: TradeForm (with autocomplete), PortfolioSummary, OrderHistory
- [x] **Screener**: ScreenerFilterPanel (with multiselect), ScreenerResultsTable (with sorting), ScreenerPresets
- [x] **Calculators**: SIPCalculator, LumpsumCalculator, ReturnsCalculator
- [x] **Common**: LoadingSkeleton (16 variants), SearchAutocomplete (3 variants), ErrorBoundary, ThemeProvider

### Stock Autocomplete (cross-app)
- [x] SearchAutocomplete with `variant` prop (default/compact/inline)
- [x] Header search (desktop + mobile) - default variant
- [x] Simulation TradeForm - compact variant with dropdown
- [x] CommandPalette - inline stock results as "Stocks" category
- [x] NewsFilterBar - quick stock symbol pill suggestions

### Web Interface Guidelines Compliance (feat/web-ui-guidelines)
- [x] No `transition: all` - explicit transition properties everywhere
- [x] Semantic links: StockQuoteRow rows, NewsCard cards, dashboard "View all" links use `<Link>`/`<a>` (no `div onClick`)
- [x] Native form controls: radio groups/toggles in SettingsPage replaced with real inputs
- [x] Label associations (`id`/`htmlFor`/`aria-label`) on all form fields
- [x] `aria-pressed`, `aria-activedescendant`, `role=dialog`/`aria-modal`, `role=alert` where appropriate
- [x] Removed mobile `autoFocus`; added `aria-labels` on icon-only buttons
- [x] `prefers-reduced-motion` + focus-visible rings maintained

### Theme Revamp & Modern Presets (feat/theme-revamp-modern-themes)
- [x] Header moon/sun toggle now drives `useThemeStore` (was writing to unused `useAppStore` state - did nothing)
- [x] CommandPalette "Toggle Theme" action + ⌘D shortcut route through the theme store with animated icon swap
- [x] 3 full-palette theme-factory-inspired presets added to `COLOR_SCHEMES`:
      Modern Minimalist (light grayscale), Ocean Depths (navy/teal), Midnight Galaxy (indigo/lavender)
- [x] `SCHEME_TONE` lets presets force their own resolved dark/light tone; Settings swatch picker + labels
- [x] Fixed missing shadcn/Tailwind v4 color tokens (`bg-background`, `text-foreground`, `bg-popover`, `ring-ring`, ...) so element/surface utilities actually resolve
- [x] Unified CSS var generation: legacy `themes.css` names + shadcn aliases + chart tokens emitted from one generator
- [x] Smooth animated theme transitions via `html.theme-transitioning` + `theme-icon-swap` (reduced-motion aware)
- [x] `ThemeProvider` subscribes to system theme change while mode === 'system'

---

## Known Issues

### BSE (.BO) Limitations
- [ ] BSE symbols work via direct URL (`/stock/INFY.BO`) but are not discoverable through search
- [ ] Yahoo Finance returns sparse/null OHLC data for BSE symbols (filtered server-side + client-side)

### Minor
- [ ] No authentication - User is always "Guest"
- [ ] No WebSocket real-time updates (planned in types but not implemented)
- [ ] `useAlertStore` not exported from `store/index.ts` barrel file

---

## Git History (Recent)

| Commit | Branch | Description |
|--------|--------|-------------|
| `599ab58` | feat/ui-ux-overhaul | feat(ui): complete UI/UX overhaul - indigo design system, DM Sans, glassmorphic header, refined sidebar and dashboard components |
| `4c495ce` | master | chore: update .gitignore (server/.env ignored) |
| `596a577` | master | fix(api): hybrid IndianAPI + Yahoo Finance, fix PE extraction, remove broken exchange filter, add /api/indices via Yahoo |
| `71292bb` | master | fix(api): rewrite all endpoints for IndianAPI free plan compatibility - use /stock, /trending, /news, /ipo, /industry_search, /historical_data |
| `ca23e57` | master | feat(api): replace Yahoo Finance + Finnhub with IndianAPI for all endpoints (quotes, indices, news, IPO, screener, heatmap, trending) |
| `3eee895` | master | Merge feat/dynamic-heatmap-ipo: live heatmap, IPO with Finnhub, exchange filter |
| `d6dbcc5` | feat/dynamic-heatmap-ipo | feat(ipo): add exchange filter (NSE/BSE/ALL) to IPO calendar endpoint and UI |
| `0895156` | feat/dynamic-heatmap-ipo | feat(ipo): integrate Finnhub IPO calendar API with live data and dotenv config |
| `ab7264e` | master | feat: integrate live Yahoo Finance heatmap and IPO endpoints, and remove mock data fallbacks |
| `3f7451e` | fix/screener-live-screening | fix(screener): live Yahoo Finance screening, backend API, fix presets/sorting/multiselect, null safety, abort controller, cache pre-warm |
| `2e0765e` | feat/theme-revamp-modern-themes | feat(theme): 3 theme-factory presets + fix header/toggle, smooth transitions |
| `16c2f28` | feat/web-ui-guidelines | fix(accessibility): Web Interface Guidelines compliance |
| `614b261` | feat/news-sources | feat: stock autocomplete across the app |
| `2ec74ab` | feat/news-sources | feat: multi-source RSS news aggregation |
| `a760cf8` | feat/news-sources | Fix: filter null OHLC values client-side in StockChart |
| `69b3a0c` | feat/news-sources | Fix: filter null OHLC candles from Yahoo Finance history |
| `77d202b` | master | Fix: BSE search filtering, remove mock data, fix search dropdown |
| `704d122` | master | Fix: remove duplicate search dropdown on tablet screens |
| `e86aaa2` | master | Fix: price change sign display + SearchAutocomplete key warning |
| `f33cbe0` | master | Fix: Upgrade yahoo-finance2 v2 -> v4 to fix Yahoo 429 rate limiting |
| `591c146` | master | Fix: Stop Yahoo Finance rate limiting from crashing the app |
| `4035bb4` | master | Fix: Add ErrorBoundary + StockPage mock data for all dashboard stocks |
| `6f8a286` | master | Fix: Add mock data fallbacks so app works without backend server |
| `98edf03` | master | Wire React Query hooks into pages to replace mock data with live API |
| `a0a8bc5` | master | feat(api): add Yahoo Finance backend proxy + frontend service layer |
| `ae735ae` | master | feat(pages): build CalculatorsPage, HeatmapPage, IpoPage, SettingsPage |
| `b2ff7c3` | master | feat(pages): build NewsPage, ScreenerPage, SimulationPage |
| `efd136d` | master | fix(ts): clear all pre-existing TSC errors |

---

## Tech Debt

1. Mock data is scattered across page components - should centralize in services
2. No pagination on news or screener results
3. No real sentiment analysis (all articles return NEUTRAL)
4. No stock symbol extraction from news articles on the client side
5. CommandPalette `createWatchlist` uses `prompt()` instead of a proper dialog
6. Calculators don't accept stock symbols (purely numerical)
7. Screener first-load takes ~15s (IndianAPI sequential fetch for 50 stocks), subsequent loads are cached 10min
8. Screener does not compute RSI, MACD, SMA (not available from IndianAPI/Yahoo quote APIs)
