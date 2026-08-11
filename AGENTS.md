# AGENTS.md

## Project Overview

IndiMarkets frontend: React 19 + TypeScript 6 + Vite 8 + Tailwind CSS 4. Indian stock market dashboard with 11 pages, a hybrid **IndianAPI + Yahoo Finance** backend, and mock data fallback.

## Commands

```bash
npm run dev          # Vite dev server on port 5173
npm run dev:all      # Frontend + backend concurrently
npm run server       # Backend only (port 3001)
npm run build        # TypeScript + Vite build
npm run lint         # OxLint (primary linter)
npm run preview      # Preview the production build
```

**No test scripts configured.** Vitest and Playwright are in devDeps but unused.

## Backend Setup

The backend (`server/server.js`) requires an IndianAPI key. Before running the server, create `server/.env` (gitignored):

```
INDIANAPI_KEY=your-key-here
INDIANAPI_BASE_URL=https://stock.indianapi.in   # optional
```

Without the key, the server logs an error and all IndianAPI-backed endpoints return empty data (frontend shows mock fallback).

## Theme System

Single source of truth is `useThemeStore` (mode + color scheme + `applyTheme()`).
- `applyTheme()` writes all `--color-*` Tokens plus shadcn/tailwind aliases (`--color-background`, `--color-foreground`, `--color-popover`, ...) to `<html>` inline styles.
- Header moon/sun toggle, ⌘D shortcut, and CommandPalette action all call the theme store — never `useAppStore.setTheme` directly.
- 10 color schemes in `COLOR_SCHEMES`; 3 full presets (minimal, ocean, galaxy) set their own tone via `SCHEME_TONE`.
- Theme changes animate via `html.theme-transitioning` + `theme-icon-swap` (respects reduced motion).
- System preference changes are subscribed in `ThemeProvider` while `config.mode === 'system'`.
- Default palette: indigo `#6366F1` primary, emerald up / red down (Indian convention), dark-first zinc grays.

## Architecture

- **Entry**: `src/main.tsx` → `src/App.tsx` → `src/config/router.tsx`
- **Backend**: `server/server.js` - Express on port 3001; IndianAPI primary data source (quotes, news, trending, IPO, screener) + yahoo-finance2 v4 for indices and history
- **Path aliases**: `@`, `@components`, `@hooks`, `@store`, `@types`, `@utils`, `@services`, `@pages`, `@config`
- **API proxy**: `/api` → `http://localhost:3001`, `/ws` → `ws://localhost:3001`
- **State**: 10 Zustand stores with persistence in `src/store/` (9 exported from the barrel; `useAlertStore` is not)
- **Data fetching**: React Query with `retry: false`, staleTime 1-10min
- **Mock fallback**: Every page works without backend (mock data embedded)

## Key Conventions

- **Linting**: OxLint is primary (`.oxlintrc.json`). ESLint also present but not in scripts.
- **Formatting**: Prettier installed, no config file found.
- **Fonts**: DM Sans (UI) + JetBrains Mono (numeric/tabular data).
- **Theme**: Dark/light via `useThemeStore` + `data-theme` attribute + runtime CSS variables (see Theme System above)
- **CSS variables**: Extensive custom property system in `src/styles/themes.css` + shadcn tokens in `src/index.css`
- **No auth**: User is always "Guest"
- **No tests**: No test files exist yet

## Gotchas

- Backend must be running separately for live data (`npm run server` or `npm run dev:all`)
- `INDIANAPI_KEY` must be set in `server/.env` for real data (BSE/.BO symbols work via direct URL only, not search)
- Server paces upstream calls with 150-250ms delays; screener pre-warms a 10-minute cache at startup (~15s first load)
- BSE symbols (`.BO`) work via direct URL but not in search
- `useAlertStore` not exported from `src/store/index.ts` barrel file
