---
name: run-frontend
description: Build, launch, and drive the IndiMarkets frontend app. Use when asked to start the frontend, build it, take a screenshot of the dashboard, or interact with the running app.
---

IndiMarkets is a React + TypeScript + Vite web app for Indian stock market tracking. Drive it via `driver.mjs` (Playwright-based) — it starts the dev server, launches headless Chromium, navigates the app, captures screenshots, and shuts down cleanly.

All paths below are relative to `frontend/`.

## Prerequisites

- **Node.js 20+** and **npm**.
- **Playwright Chromium** — the browser binary the driver uses for screenshots:

  ```bash
  npx playwright install chromium
  ```

  This downloads ~180MB to `~/.cache/ms-playwright/` (Windows: `%LOCALAPPDATA%\ms-playwright\`). The bundled Chromium includes everything needed on **Windows** and **macOS**.

  On **Linux** you may also need the system libraries Playwright's Chromium depends on (gtk, nss, etc.). On Debian/Ubuntu:

  ```bash
  sudo apt-get update
  sudo apt-get install -y libgtk-3-0 libgbm-dev libnss3 libatk1.0-0 \
      libatk-bridge2.0-0 libcups2 libdrm2 libxkbcommon0 libxcomposite1 \
      libxdamage1 libxrandr2 libgbm1 libpango-1.0-0 libcairo2 libasound2
  ```

  If the driver fails to launch the browser on Linux, that's the first thing to try.

## Setup

```bash
npm install
```

## Build

```bash
npm run build
```

Note: `npm run build` uses LightningCSS for minification which can fail on certain CSS patterns (see Gotchas). The dev server works reliably.

## Run (agent path)

The driver script handles everything — launch, navigate, screenshot, cleanup:

```bash
node .claude/skills/run-frontend/driver.mjs
```

This starts the Vite dev server, opens headless Chromium, navigates to the dashboard, clicks through to Watchlists and Stock pages, captures screenshots, checks for console errors, and shuts down cleanly.

Screenshots land in `.claude/skills/run-frontend/screenshot.png` (dashboard), `screenshot-watchlists.png`, and `screenshot-stock.png`. These are runtime outputs and are gitignored — the script regenerates them on every run.

| driver.mjs flag | what it does |
|---|---|
| _(none)_ | Start dev server, navigate, screenshot |
| `--port 5173` | Custom port (default 5173) |

## Run (human path)

```bash
npm run dev
```

Opens a Vite dev server at `http://localhost:5173`. Press `Ctrl+C` to stop. This is the standard developer path — not usable headless.

## Test

```bash
npx playwright test
```

## Gotchas

- **LightningCSS build failure** — `npm run build` can fail with `Invalid empty selector` from LightningCSS minification. The dev server (`npm run dev` or `driver.mjs`) works reliably. If you need a production build, the CSS issue is in the Tailwind v4 + LightningCSS interaction; use `vite build --minify` or skip CSS minification.
- **Port 5173 already in use** — Vite auto-increments to 5174, 5175, etc. The driver handles this automatically. Always check the actual port in the server output before navigating.
- **No backend required** — The app proxies `/api` and `/ws` to `localhost:3001` but ships with mock data. Pages render without a backend.
- **Playwright Chromium must be installed** — `npx playwright install chromium` is required before the driver works. The browser binary is ~180MB.
- **Cross-platform note** — The driver uses `npm exec` (not direct binary paths) so it works on Windows, macOS, and Linux. The `--host 0.0.0.0` flag binds to all interfaces, useful when running inside WSL or a container.

## Troubleshooting

- **`driver.mjs` fails to connect** — Make sure Playwright Chromium is installed: `npx playwright install chromium`.
- **Browser fails to launch on Linux** — Install the Playwright system dependencies (see Prerequisites).
- **Build fails with `Invalid empty selector`** — LightningCSS minification bug. Use the dev server (`npm run dev` or `driver.mjs`) instead of `npm run build` for testing.
- **Dev server hangs on start** — Check if port 5173 is already in use:
  - macOS/Linux: `lsof -ti:5173 -sTCP:LISTEN | xargs -r kill`
  - Windows (PowerShell): `Get-NetTCPConnection -LocalPort 5173 -State Listen | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }`
- **Screenshot is blank** — The app uses lazy-loaded routes; the driver waits for `#root` but some pages need extra time.
