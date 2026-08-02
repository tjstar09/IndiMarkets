# AGENTS.md

## Project Overview

IndiMarkets frontend: React 19 + TypeScript 6 + Vite 8 + Tailwind CSS 4. Indian stock market dashboard with 11 pages, Yahoo Finance backend, and mock data fallback.

## Commands

```bash
npm run dev          # Vite dev server on port 5173
npm run dev:all      # Frontend + backend concurrently
npm run server       # Backend only (port 3001)
npm run build        # TypeScript + Vite build (KNOWN BROKEN - see below)
npm run lint         # OxLint (primary linter)
```

**No test scripts configured.** Vitest and Playwright are in devDeps but unused.

## Build Issue (Pre-existing)

`npm run build` fails with `Invalid empty selector` from LightningCSS in `src/styles/animations.css`. Dev server works fine. See PROGRESS.md for details.

## Architecture

- **Entry**: `src/main.tsx` → `src/App.tsx` → `src/config/router.tsx`
- **Backend**: `server/server.js` - Express + yahoo-finance2 v4, port 3001
- **Path aliases**: `@`, `@components`, `@hooks`, `@store`, `@types`, `@utils`, `@services`, `@pages`, `@config`
- **API proxy**: `/api` → `http://localhost:3001`, `/ws` → `ws://localhost:3001`
- **State**: 9 Zustand stores with persistence (all in `src/store/`)
- **Data fetching**: React Query with `retry: false`, staleTime 1-10min
- **Mock fallback**: Every page works without backend (mock data embedded)

## Key Conventions

- **Linting**: OxLint is primary (`.oxlintrc.json`). ESLint also present but not in scripts.
- **Formatting**: Prettier installed, no config file found.
- **Theme**: Dark/light via CSS class (`darkMode: 'class'` in tailwind.config.js)
- **CSS variables**: Extensive custom property system in `src/styles/themes.css`
- **No auth**: User is always "Guest"
- **No tests**: No test files exist yet

## Gotchas

- Backend must be running separately for live data (`npm run server` or `npm run dev:all`)
- Yahoo Finance rate limits: server adds 150-200ms delays between requests
- BSE symbols (`.BO`) work via direct URL but not in search
- `useAlertStore` not exported from `src/store/index.ts` barrel file
