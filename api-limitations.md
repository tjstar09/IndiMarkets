# IndianAPI Rate Limit — Usage Analysis

> **Plan:** The optimization plan lives in [`plan-to-optimize-api.md`](./plan-to-optimize-api.md).

## The Limit

The project's primary data provider is **IndianAPI** (`https://stock.indianapi.in`), authenticated via `INDIANAPI_KEY` in `server/.env`.

| Plan | Monthly request allowance |
|------|---------------------------|
| Current (free) plan | **500 requests per month** |

> Note: Yahoo Finance (yahoo-finance2 v4) has **no such monthly cap** — it is used only for `/api/indices` and `/api/stock/history`. Every request counted below is an **IndianAPI** upstream call, which is what consumes the 500/month allowance.

---

## How the API is consumed

Two layers matter:

1. **Frontend → backend**: the browser calls our Express server (`/api/*`), one request per React Query hook.
2. **Backend → IndianAPI**: the server makes the upstream calls. **This is what consumes the quota.**

The backend has an in-memory cache (`server/server.js`, `getCached`/`setCache`). When a cache entry is still fresh, the server returns cached data and makes **zero** upstream calls.

### Upstream cost per backend endpoint (on cache miss)

| Backend endpoint | IndianAPI endpoint called | Upstream calls per miss | Server cache TTL |
|---|---|---|---|
| `GET /api/stock/quote` | `/stock?name=<symbol>` | **1** | 60 s |
| `GET /api/stock/quotes` | `/stock?name=<symbol>` per symbol | **N** (1 per symbol) | 60 s |
| `GET /api/stock/history` | `/historical_data?stock_name=...&period=...` | **1** | 300 s |
| `GET /api/stock/fundamentals` | `/stock?name=<symbol>` | **1** | 600 s |
| `GET /api/stock/search` | `/industry_search?query=<q>` | **1** | 300 s |
| `GET /api/news` | `/news?size=50` | **1** | 300 s |
| `GET /api/trending` | `/trending` | **1** | 60 s |
| `POST /api/screener` | `/stock?name=<symbol>` × 50 (via `fetchScreenerData`) | **50** | 600 s (shares `screener:data`) |
| `GET /api/heatmap` | `/stock?name=<symbol>` × 50 (via `fetchScreenerData`) | **50** | 300 s (shares `screener:data`) |
| `GET /api/ipo` | `/ipo` | **1** | 600 s |
| `GET /api/indices` | — (Yahoo Finance, not IndianAPI) | **0** | 60 s |

**Key fact:** `/api/screener`, `/api/heatmap`, and the server-start **pre-warm** all share `fetchScreenerData()`, which fetches the full 50-stock `SCREENER_UNIVERSE` one call at a time (250 ms pacing → ~12.5 s per full run) and caches it under `screener:data` (10 min TTL).

---

## Requests made per page on a single full browser refresh

Numbers assume a **cold server cache** (server restarted, or caches expired — worst case). React Query deduplicates hooks with identical keys, and the SPA cache is lost on a full browser refresh.

| Page | Hooks fired | Backend endpoints | IndianAPI calls | Notes |
|---|---|---|---|---|
| **Home** (`/`) | `useIndices`<br>`useStockQuotes(POPULAR_STOCKS)`<br>`useHeatmap` | `/api/indices`<br>`/api/stock/quotes`<br>`/api/heatmap` | **60**<br><sub>0 + 10 + 50</sub> | Quotes = 10 symbols (`POPULAR_STOCKS`). Heatmap pulls the 50-stock screener universe. `TopGainers` + `TopLosers` share the same `useStockQuotes` key → deduped to one request. Indices are Yahoo-only. |
| **Stock detail** (`/stock/:symbol`) | `useStockQuote`<br>`useStockHistory`<br>`useStockFundamentals` | `/api/stock/quote`<br>`/api/stock/history`<br>`/api/stock/fundamentals` | **3** | One quote, one history, one fundamentals per symbol. |
| **News** (`/news`) | `useNews` | `/api/news` | **1** | — |
| **IPO** (`/ipo`) | `useIpoCalendar` | `/api/ipo` | **1** | — |
| **Heatmap** (`/heatmap`) | `useHeatmap` | `/api/heatmap` | **50** | Full screener universe — same 50 calls as Home's heatmap. |
| **Screener** (`/screener`) | none on load; `runScreener` on button click | `POST /api/screener` | **0 on load, 50 per run** | Uses the cached `screener:data` if fresh, else re-fetches all 50 stocks. |
| **Watchlists** (`/watchlists`) | — | — | **0** | Store + mock data only. |
| **Simulation** (`/simulation`) | — | — | **0** | Store only. |
| **Calculators** (`/calculators`) | — | — | **0** | No API. |
| **Settings** (`/settings`) | — | — | **0** | No API. |
| **404** | — | — | **0** | — |

### Global (any page)

| Feature | Hook | IndianAPI calls |
|---|---|---|
| Header search / Command Palette autocomplete | `useStockSearch` (debounced, ≥2 chars) | **1 per unique search query** (300 s server cache) |

### Server startup (not a page)

| Action | IndianAPI calls |
|---|---|
| `fetchScreenerData()` pre-warm on `app.listen` | **50** |

---

## Total request counts

### One cold browser refresh of each page (one visit each)

| Scenario | IndianAPI calls |
|---|---|
| Home | 60 |
| Stock detail | 3 |
| News | 1 |
| IPO | 1 |
| Heatmap | 50 |
| Screener (on click) | 50 |
| Watchlists / Simulation / Calculators / Settings | 0 |
| **Visiting every page once, cold** | **165** |

### Server cold start + first page visit

| Scenario | IndianAPI calls |
|---|---|
| Pre-warm (startup) | 50 |
| Home refresh (right after, caches warm from pre-warm) | 10 (quotes only; heatmap served from `screener:data`) |
| **Total after start + Home** | **60** |

### Realistic monthly burn (how fast the 500 quota goes)

| Usage pattern | Approx. calls | Verdict |
|---|---|---|
| Server restart | 50 / restart | 10 restarts = whole quota |
| One Home refresh with fully-expired caches | 60 | 8 cold Home loads ≈ whole quota |
| One Home refresh with warm `screener:data` (≤10 min) | 10 | 50 refreshes ≈ whole quota |
| Browsing Home every ~15 min all day | ~40/day | **~1200/month — 2.4× over quota** |
| One Heatmap page visit per session + one Home + one Stock + News + IPO | ~115/session | 4 sessions/month = quota gone |

**Conclusion:** with a 500/month allowance, casual daily use **will exhaust the quota within a week or two**. The dominant consumers are (1) the 50-call screener/heatmap universe, (2) the 10-symbol dashboard quotes, and (3) server restarts. See `plan-to-optimize-api.md` for the mitigation plan.

---

## Why the quota burns faster than it looks

1. **No persistent cache** — the backend cache is in-memory only. Every server restart loses it, and the startup pre-warm alone costs 50 calls.
2. **50-stock fan-out** — screener and heatmap each map to 50 sequential upstream calls with no batching (IndianAPI has no bulk endpoint in use).
3. **10-symbol quotes every 60 s** — the dashboard `POPULAR_STOCKS` list re-fetches when the 60 s quote cache expires, even if nothing changed.
4. **Browser refresh resets React Query** — the in-memory frontend cache dies on refresh, so each refresh re-hits the server.
5. **Search adds calls** — every unique autocomplete query ≥2 chars costs one upstream call (cached 5 min server-side).
