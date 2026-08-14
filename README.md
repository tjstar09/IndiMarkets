# IndiMarkets Frontend

Indian stock market dashboard — live quotes, indices, news, screener, IPO calendar, market heatmap, paper trading, and investment calculators. React 19 + TypeScript + Vite + Tailwind CSS 4, with an Express backend that combines **IndianAPI** (primary data source) and **Yahoo Finance** (indices, history, fallback).

![Stack](https://img.shields.io/badge/React-19-blue) ![Stack](https://img.shields.io/badge/Vite-8-purple) ![Stack](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8) ![Stack](https://img.shields.io/badge/TypeScript-6-3178c6)

## Features

- **11 pages**: Dashboard, Stock detail, Watchlists, News, Screener, Simulation (paper trading), Calculators (SIP / Lumpsum / Returns), Market Heatmap, IPO Calendar, Settings, 404
- **Live data**: NSE/BSE quotes, indices (NIFTY 50, SENSEX, NIFTY Bank, ...), multi-source news, top gainers/losers, sector heatmap
- **Stock screener**: 50-stock NSE universe, server-side filtering (PE, PB, ROE, ROCE, debt-equity, growth, 52-week proximity, sectors, exchanges), preset filters, bulk actions
- **IPO calendar**: upcoming / open / closed / listed issues with price band, lot size, GMP, subscription
- **Paper trading**: watchlists, favorites, portfolio simulation with trade form + order history
- **Graceful fallback**: every page works with mock data when the backend is offline
- **Theme system**: dark / light / system modes, 10 color schemes, 3 full presets (Minimal, Ocean, Galaxy), smooth animated transitions, reduced-motion safe
- **Search**: stock autocomplete in the header, command palette (⌘K), and the trade form
- **Keyboard shortcuts**: ⌘K command palette, ⌘D theme toggle, ⌘/ shortcuts help, ⌘B sidebar collapse

## Tech Stack

| Layer | Tech |
|-------|------|
| UI | React 19, React Router 7, Tailwind CSS 4, Framer Motion |
| State | Zustand 5 (10 stores, persisted) |
| Data | TanStack React Query, Axios |
| Charts | Lightweight Charts (stock), Recharts (dashboard/calculators) |
| Backend | Express (`server/server.js`), IndianAPI (`stock.indianapi.in`), yahoo-finance2 v4 |
| Fonts | DM Sans (UI) + JetBrains Mono (numeric data) |

## Getting Started

### Prerequisites

- Node.js 20+
- An [IndianAPI](https://stock.indianapi.in) API key (free plan works)

### Setup

```bash
# 1. Install frontend + backend dependencies
npm install
cd server && npm install && cd ..

# 2. Configure the backend API key
# Create server/.env with your IndianAPI key:
#   INDIANAPI_KEY=your-key-here
#   INDIANAPI_BASE_URL=https://stock.indianapi.in   # optional override

# 3. Start frontend + backend together
npm run dev:all
```

> **Note**: The following are auto-generated and should not be committed:
> - `server/node_modules/` — backend dependencies
> - `server/.cache/` — backend in-memory cache persistence
> - `.cache/` — Vite build cache

Open http://localhost:5173.

## Scripts

```bash
npm run dev          # Vite dev server (port 5173) — frontend only
npm run dev:all      # Frontend + backend concurrently
npm run server       # Backend only (port 3001)
npm run build        # TypeScript check + Vite production build
npm run lint         # OxLint (primary linter)
npm run preview      # Preview the production build
```

**No test scripts are configured.** Vitest and Playwright are in devDependencies but unused.

## Backend API

`server/server.js` — Express on port 3001, proxied from the frontend via `/api`.

| Endpoint | Method | Source | Description |
|----------|--------|--------|-------------|
| `/api/stock/quote` | GET | IndianAPI | Single stock quote |
| `/api/stock/quotes` | GET | IndianAPI | Multiple stock quotes |
| `/api/stock/history` | GET | Yahoo Finance | OHLC history (sparse candles filtered) |
| `/api/stock/fundamentals` | GET | IndianAPI | Valuation / management / growth metrics |
| `/api/stock/search` | GET | IndianAPI | Symbol search (NSE only) |
| `/api/indices` | GET | Yahoo Finance | Index quotes with 150ms pacing |
| `/api/news` | GET | IndianAPI | Aggregated market news |
| `/api/trending` | GET | IndianAPI | Trending stocks |
| `/api/heatmap` | GET | Screener data | Sector-level advance/decline aggregation |
| `/api/ipo` | GET | IndianAPI | IPO calendar |
| `/api/screener` | POST | Screener data | Server-side screening + scoring |

Backend behavior:

- **Caching**: in-memory cache (1 min quotes/indices, 5 min news/heatmap, 10 min screener/IPO/fundamentals)
- **Rate limiting**: 150–250ms delays between upstream calls to avoid throttling
- **Resilience**: endpoints return `200` with empty data on upstream failure so the frontend falls back to mocks; global `uncaughtException`/`unhandledRejection` handlers prevent crashes
- **Pre-warm**: screener data is fetched once at server start

## Theme System

- Single source of truth: `useThemeStore` (`src/store/useThemeStore.ts`) — mode + color scheme + `applyTheme()`
- `applyTheme()` writes all `--color-*` tokens plus shadcn/Tailwind aliases (`--color-background`, `--color-foreground`, `--color-popover`, ...) to `<html>` inline styles
- 10 color schemes in `COLOR_SCHEMES`; 3 full presets (minimal, ocean, galaxy) force their own resolved tone via `SCHEME_TONE`
- Header moon/sun toggle, ⌘D, and the Command Palette action all call the theme store — never `useAppStore` directly
- Default palette: **indigo** (`#6366F1`) primary, **emerald** up / **red** down (Indian market convention), dark-first with zinc grays

## Project Structure

```
src/
├── main.tsx → App.tsx → config/router.tsx   # Entry
├── pages/            # 11 route pages
├── components/       # layout, dashboard, stock, watchlist, news,
│                     # screener, simulation, calculators, common
├── store/            # 10 Zustand stores (9 exported via barrel)
├── services/         # api.ts, stockService, newsService, screenerService, hooks.ts
├── types/            # theme, stock, news, screener, simulation, chart, ...
├── config/           # router, routes, constants, env
├── styles/           # themes.css (CSS variable design tokens)
└── index.css         # Tailwind entry + shadcn tokens + component utilities
server/
└── server.js         # Express API (IndianAPI + Yahoo Finance)
```

## Known Limitations

- BSE symbols (`.BO`) work via direct URL (`/stock/INFY.BO`) but are not discoverable through search
- Yahoo Finance returns sparse/null OHLC data for some BSE symbols (filtered server-side and client-side)
- Screener first load takes ~15s (50 sequential upstream calls); subsequent loads are served from a 10-minute cache
- No authentication — the user is always "Guest"
- No WebSocket real-time updates (types exist but not implemented)
