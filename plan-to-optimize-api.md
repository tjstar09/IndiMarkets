# Plan — Optimize IndianAPI Usage

**Context:** Usage analysis in [`api-limitations.md`](./api-limitations.md). The free IndianAPI plan allows **500 requests/month**; current usage patterns can exhaust it within 1–2 weeks. This plan lists concrete, prioritized actions to stay under quota without breaking functionality.

---

## Goal

Reduce IndianAPI consumption from ~**165 calls per cold visit-every-page session** (50 on server restart) to a sustainable level (target **< 150 calls/month** for normal use), while keeping live-data behavior intact.

---

## Current consumption (recap)

| Consumer | Calls | Server cache TTL |
|---|---|---|
| Screener universe (`fetchScreenerData`) — used by heatmap, screener, pre-warm | **50** | 10 min |
| Dashboard quotes (`POPULAR_STOCKS` × 10) | **10** | 60 s |
| Stock detail (quote + history + fundamentals) | **3** | 60 s / 300 s / 600 s |
| News / IPO / trending / search | 1 each | 300 s / 600 s / 60 s / 300 s |

Worst-case single session: Home (60) + Stock (3) + Heatmap (50) + Screener (50) + News (1) + IPO (1) = **165**.

---

## Strategy 1 — Persistent cache (biggest win)

The in-memory `Map` cache in `server/server.js` dies on restart, and the startup **pre-warm alone costs 50 calls per restart**.

**Actions:**

- [ ] Replace the in-memory `cache` Map with a persistent store:
  - Option A: `better-sqlite3` (single table `cache(key, value, expires_at)`) — simplest, no extra server.
  - Option B: `node-cache` + periodic flush to a JSON file on `process.exit` / `SIGINT`.
  - Option C: a tiny file-based store (JSON with TTL pruning) — zero dependencies.
- [ ] Persist the `screener:data` cache (10 min) so **restarts do not re-fetch 50 stocks**.
- [ ] On startup, load the persisted cache and **skip the pre-warm if `screener:data` is still fresh**. Only pre-warm when stale (or better — pre-warm lazily on first `/api/heatmap` or `/api/screener` call).

**Expected saving:** ~50 calls per server restart eliminated; full warm cache surviving restarts also eliminates the 60-call cold Home load after every restart.

---

## Strategy 2 — Raise cache TTLs (near-zero risk)

Current TTLs are far shorter than the app's real freshness needs (data is end-of-day, not tick-by-tick).

| Key | Current | Proposed | Rationale |
|---|---|---|---|
| `screener:data` | 10 min | **60 min** (or 24 h outside market hours) | Screening is end-of-day data; 1 h staleness is fine |
| Dashboard quotes | 60 s | **5 min** | Reduces dashboard 10-call fetch from 10×/hour to 2×/hour |
| `heatmap:live` | 5 min | **30 min** | Heatmap aggregates screener data; 30 min is acceptable |
| News | 5 min | **15 min** | News freshness > 15 min is acceptable for this app |
| History | 5 min | **60 min** | Historical data does not change intraday |
| Fundamentals | 10 min | **24 h** | Fundamentals change daily at most |
| IPO | 10 min | **24 h** | IPO calendar changes rarely |
| Search | 5 min | **60 min** | Search results are stable |

**Expected saving:** dashboard quote calls drop ~5×; heatmap/screener refetch drops 6× per session; history/IPO/fundamentals become effectively one call per day.

---

## Strategy 3 — Reduce the 50-stock fan-out

Screener + heatmap both iterate `SCREENER_UNIVERSE` (50 stocks × 1 call each, 250 ms pacing). No bulk endpoint is currently used.

**Actions (in order of preference):**

- [ ] **Check IndianAPI for a bulk endpoint.** If `/stock?name=A,B,C` or a `/market_snapshot`-style endpoint exists, replace the loop with one batched call. This would turn 50 calls into 1 and is the single biggest structural win.
- [ ] If no bulk endpoint exists, **shrink `SCREENER_UNIVERSE`** from 50 to ~20 high-liquidity NSE names (RELIANCE, TCS, HDFCBANK, INFY, ICICIBANK, ...). Screener/heatmap then cost 20 calls.
- [ ] Derive **Top Gainers / Top Losers from screener data** instead of a separate `useStockQuotes(POPULAR_STOCKS)` call — the screener payload already contains price + change for every universe stock. (Frontend: reuse the `/api/heatmap` or `/api/screener` response; drop the 10-symbol quote call on Home.)

**Expected saving:** Home page heatmap+gainers/losers combined drops from 60 → 20 calls (or 1–2 with batching); Heatmap page 50 → 20 (or 1–2).

---

## Strategy 4 — Frontend caching alignment

React Query currently has `gcTime: 5 min` while hooks set `staleTime: 5–10 min`. A cache that is garbage-collected before it goes stale is useless, and a **browser refresh clears the in-memory cache entirely**, forcing server hits.

**Actions:**

- [ ] Set `gcTime` ≥ max `staleTime` (e.g., `gcTime: 30 min`, `staleTime` per-hook 5–30 min). This makes client-side caching actually effective during a session.
- [ ] Add a `persistQueryClient` (or `createSyncStoragePersister` + localStorage) so the client cache survives browser refreshes.
- [ ] Confirm `refetchOnWindowFocus: false` stays (it is already set).
- [ ] Keep `retry: false` so upstream failures fall back to mock data without retrying (already the case).

**Expected saving:** repeated visits / refreshes within the same session stop re-hitting the server; refresh-after-refresh within TTL = 0 upstream calls.

---

## Strategy 5 — Add usage tracking and guardrails

You cannot optimize what you cannot measure.

**Actions:**

- [ ] Add a lightweight **request counter** in `server/server.js` inside the `indianapi()` helper: total calls, per-endpoint, and per-day (in-memory counter is fine; reset on restart or persist with Strategy 1).
- [ ] Expose `GET /api/usage` returning `{ total: n, byEndpoint: {...}, limit: 500, remaining: 500 - n, reset: 'monthly' }`.
- [ ] In the frontend **Settings page**, show "IndianAPI usage: 137 / 500 this month" with a warning color at ≥ 75% and a hard-stop notice at 100%.
- [ ] Add a **circuit-breaker**: if `total >= 480` (96%), start returning cached/mock data instead of hitting upstream, and log a clear warning.
- [ ] Add a per-hour throttle on the screener run (e.g., max 1 full `fetchScreenerData` rebuild per hour) to prevent rapid repeated runs.

**Expected saving:** visibility + hard guardrails prevent accidental quota exhaustion from heavy debugging sessions or repeated screener runs.

---

## Strategy 6 — Reduce server restarts during development

Pre-warm runs on every `npm run server` / `npm run dev:all` start (50 calls each). During active development, this alone can drain the quota.

**Actions:**

- [ ] Make pre-warm **conditional**: only run if the persisted `screener:data` cache is absent/stale (ties into Strategy 1).
- [ ] Add an env flag `SCREENER_PREWARM=off` to skip pre-warm entirely for short-lived dev sessions.
- [ ] Document in `README.md` / `AGENTS.md`: avoid restarting the server repeatedly; the screener works without pre-warm (first run just takes ~12 s).

**Expected saving:** each dev restart = 0 calls instead of 50.

---

## Strategy 7 — Use Yahoo Finance more (zero-quota provider)

Yahoo Finance is already wired for indices + history and has no monthly cap.

**Actions:**

- [ ] Move **screener fundamentals (PE, PB, ROE, ROCE, market cap, 52-week)** from IndianAPI to `yahooFinance.quoteSummary` (already used in earlier commits; `defaultKeyStatistics`, `financialData`, `summaryDetail` provide all screener fields).
- [ ] Keep IndianAPI only for the few endpoints Yahoo cannot cover (news, IPO, search) — ~3 calls/page instead of 50.
- [ ] This makes the 50-stock screener/heatmap **free** (Yahoo), leaving IndianAPI for news (1) + IPO (1) + search (≤1) per session.

> Risk: Yahoo `quoteSummary` is rate-limited per minute; keep the existing 150–250 ms pacing and a 5–10 min cache so 50 stocks = 1–2 Yahoo calls/min. Validate that `quoteSummary` coverage exists for all 50 NSE symbols before switching.

**Expected saving:** screener + heatmap cost drops from 50 to 0 IndianAPI calls; typical session drops from 165 → ~4.

---

## Strategy 8 — Last resort: upgrade the plan

If the above still isn't enough for the product's needs, the IndianAPI paid plan removes/raises the 500/month cap. App-level optimizations (Strategies 1–7) should be done regardless — they also reduce latency and upstream load.

---

## Implementation order (recommended)

1. **Strategy 1 + 6** — persistent cache + conditional pre-warm (kills the 50/restart tax). *Highest ROI, lowest risk.*
2. **Strategy 2** — TTL tuning (one-line changes per cache key).
3. **Strategy 5** — `/api/usage` + Settings meter + circuit breaker (so every subsequent change is measurable).
4. **Strategy 4** — frontend `gcTime`/persistence alignment.
5. **Strategy 3** — bulk endpoint check → universe shrink → derive gainers/losers from screener data.
6. **Strategy 7** — move screener fundamentals to Yahoo Finance (biggest structural change; validate symbol coverage first).
7. **Strategy 8** — only if still short.

---

## Validation / acceptance criteria

- [ ] `/api/usage` reports correct per-endpoint counts and total.
- [ ] Server restart with fresh persisted cache = **0** IndianAPI calls on boot.
- [ ] Cold Home page load ≤ **20** calls (was 60).
- [ ] Heatmap page ≤ **20** calls (was 50) — or 1–2 with batching / Yahoo.
- [ ] Screener run after first load = **0** calls (cache served).
- [ ] Normal 30-day simulation of usage stays **< 150 calls/month**.
- [ ] No visible data staleness regressions on any page (UI still updates within reasonable time).
- [ ] `npm run build` and `npm run lint` pass.

---

## Open questions to resolve before implementing

1. Does IndianAPI support bulk/multi-symbol requests (`/stock?name=A,B,C`) on the free plan? → *Determines Strategy 3 vs 7.*
2. Does Yahoo `quoteSummary` return reliable fundamentals for all 50 `SCREENER_UNIVERSE` symbols? → *Determines Strategy 7 feasibility.*
3. Is a paid IndianAPI upgrade acceptable as a fallback? → *Determines whether Strategy 8 is needed.*
