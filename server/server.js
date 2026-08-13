import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import YahooFinance from 'yahoo-finance2';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const INDIANAPI_KEY = process.env.INDIANAPI_KEY;
const INDIANAPI_BASE = process.env.INDIANAPI_BASE_URL || 'https://stock.indianapi.in';

if (!INDIANAPI_KEY) {
  console.error('[Server] INDIANAPI_KEY not set in .env');
}

const yahooFinance = new YahooFinance({ suppressNotices: ['yahooSurvey'] });

// ============================================
// INDIANAPI CLIENT
// ============================================

async function indianapi(path, options = {}) {
  const url = `${INDIANAPI_BASE}${path}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeout || 15000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'X-API-Key': INDIANAPI_KEY, 'Accept': 'application/json' },
      ...options,
    });
    clearTimeout(timeout);
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`IndianAPI ${res.status}: ${text.slice(0, 200)}`);
    }
    return await res.json();
  } catch (err) {
    clearTimeout(timeout);
    throw err;
  }
}

// ============================================
// PERSISTENT CACHE
// ============================================

const CACHE_DIR = join(process.cwd(), '.cache');
const CACHE_FILE = join(CACHE_DIR, 'server-cache.json');
const USAGE_FILE = join(CACHE_DIR, 'api-usage.json');

function ensureCacheDir() {
  if (!existsSync(CACHE_DIR)) {
    mkdirSync(CACHE_DIR, { recursive: true });
  }
}

function loadCache() {
  ensureCacheDir();
  if (existsSync(CACHE_FILE)) {
    try {
      const content = readFileSync(CACHE_FILE, 'utf-8');
      const parsed = JSON.parse(content);
      const now = Date.now();
      // Filter out expired entries
      const validEntries = {};
      for (const [key, entry] of Object.entries(parsed)) {
        if (entry.ttl && now - entry.ts < entry.ttl) {
          validEntries[key] = entry;
        }
      }
      console.log(`[Cache] Loaded ${Object.keys(validEntries).length} valid entries from disk`);
      return validEntries;
    } catch (e) {
      console.error('[Cache] Failed to load cache:', e.message);
    }
  }
  return {};
}

function saveCache(cacheData) {
  ensureCacheDir();
  try {
    writeFileSync(CACHE_FILE, JSON.stringify(cacheData, null, 2));
  } catch (e) {
    console.error('[Cache] Failed to save cache:', e.message);
  }
}

function loadUsage() {
  ensureCacheDir();
  if (existsSync(USAGE_FILE)) {
    try {
      const content = readFileSync(USAGE_FILE, 'utf-8');
      return JSON.parse(content);
    } catch (e) {
      console.error('[Usage] Failed to load usage:', e.message);
    }
  }
  return { total: 0, byEndpoint: {}, byDay: {}, lastReset: new Date().toISOString().split('T')[0] };
}

function saveUsage(usageData) {
  ensureCacheDir();
  try {
    writeFileSync(USAGE_FILE, JSON.stringify(usageData, null, 2));
  } catch (e) {
    console.error('[Usage] Failed to save usage:', e.message);
  }
}

// Initialize persistent cache
const persistentCache = loadCache();

// In-memory cache with TTL tracking
const cache = new Map();
for (const [key, entry] of Object.entries(persistentCache)) {
  cache.set(key, { data: entry.data, ts: entry.ts, ttl: entry.ttl });
}

// Usage tracking
let usageData = loadUsage();

function getCached(key, ttlMs = 60_000) {
  const entry = cache.get(key);
  if (entry && Date.now() - entry.ts < (entry.ttl || ttlMs)) return entry.data;
  return null;
}

function setCache(key, data, ttlMs = 60_000) {
  const entry = { data, ts: Date.now(), ttl: ttlMs };
  cache.set(key, entry);
  // Persist to disk
  const toSave = {};
  for (const [k, v] of cache.entries()) {
    toSave[k] = { data: v.data, ts: v.ts, ttl: v.ttl };
  }
  saveCache(toSave);
}

function trackUsage(endpoint, count = 1) {
  const now = new Date();
  const dayKey = now.toISOString().split('T')[0];
  
  // Reset daily counter if new day
  if (usageData.lastReset !== dayKey) {
    usageData.byDay = {};
    usageData.lastReset = dayKey;
  }
  
  usageData.total += count;
  usageData.byEndpoint[endpoint] = (usageData.byEndpoint[endpoint] || 0) + count;
  usageData.byDay[dayKey] = (usageData.byDay[dayKey] || 0) + count;
  saveUsage(usageData);
}

function getUsageStats() {
  return {
    total: usageData.total,
    byEndpoint: usageData.byEndpoint,
    byDay: usageData.byDay,
    limit: 500,
    remaining: Math.max(0, 500 - usageData.total),
    reset: 'monthly',
    lastReset: usageData.lastReset,
  };
}

// ============================================
// HELPERS
// ============================================

function stripNSE(symbol) {
  return String(symbol || '').replace(/\.(NS|BO)$/i, '').toUpperCase();
}

function parseNum(val) {
  if (val == null) return null;
  const n = typeof val === 'string' ? parseFloat(val.replace(/[,₹%\s]/g, '')) : Number(val);
  return isNaN(n) ? null : n;
}

function mapRange(range) {
  const map = { '1d': '1m', '5d': '1m', '1mo': '1m', '3mo': '6m', '6mo': '6m', '1y': '1yr', '2y': '3yr', '5y': '5yr', 'max': 'max' };
  return map[range] || '1yr';
}

function extractKeyMetric(keyMetrics, category, keySubstring) {
  if (!keyMetrics || !keyMetrics[category]) return null;
  const items = keyMetrics[category];
  for (const item of items) {
    if (item.key?.toLowerCase().includes(keySubstring.toLowerCase())) {
      return parseNum(item.value);
    }
  }
  return null;
}

function findMetric(keyMetrics, keySubstring) {
  if (!keyMetrics) return null;
  for (const category of Object.keys(keyMetrics)) {
    const items = keyMetrics[category];
    if (!Array.isArray(items)) continue;
    for (const item of items) {
      if (item.key?.toLowerCase().includes(keySubstring.toLowerCase())) {
        return parseNum(item.value);
      }
    }
  }
  return null;
}

// Global error handler
process.on('uncaughtException', (err) => {
  console.error('[Server] Uncaught exception:', err.message);
});
process.on('unhandledRejection', (err) => {
  console.error('[Server] Unhandled rejection:', err?.message || err);
});

// ============================================
// QUOTE — uses /stock?name=X (works on free plan)
// ============================================

async function fetchStockQuote(symbol) {
  const ticker = stripNSE(symbol);
  const cacheKey = `stock:${ticker}`;
  const cached = getCached(cacheKey, 60_000);
  if (cached) return cached;

  const data = await indianapi(`/stock?name=${encodeURIComponent(ticker)}`);
  const price = data.currentPrice || {};

  const result = {
    symbol: ticker,
    name: data.companyName || ticker,
    exchange: price.NSE != null ? 'NSE' : 'BSE',
    ltp: parseNum(price.NSE) || parseNum(price.BSE) || 0,
    change: parseNum(data.percentChange) || 0,
    changePercent: parseNum(data.percentChange) || 0,
    open: parseNum(data.open) || 0,
    high: parseNum(data.high) || 0,
    low: parseNum(data.low) || 0,
    prevClose: parseNum(data.prevClose) || 0,
    volume: parseNum(data.volume) || 0,
    marketCap: parseNum(data.marketCap) || 0,
    pe: findMetric(data.keyMetrics, 'pperEBasic') || findMetric(data.keyMetrics, 'pperEExcluding'),
    pb: extractKeyMetric(data.keyMetrics, 'valuation', 'priceToBook'),
    week52High: parseNum(data.yearHigh),
    week52Low: parseNum(data.yearLow),
    dividendYield: extractKeyMetric(data.keyMetrics, 'valuation', 'dividendYield'),
    beta: null,
  };

  setCache(cacheKey, result);
  return result;
}

app.get('/api/stock/quote', async (req, res) => {
  try {
    const { symbol } = req.query;
    if (!symbol) return res.status(400).json({ error: 'symbol required' });
    const quote = await fetchStockQuote(symbol);
    res.json(quote);
  } catch (err) {
    console.error('[API] quote error:', err.message);
    res.status(200).json({ error: err.message });
  }
});

app.get('/api/stock/quotes', async (req, res) => {
  try {
    const { symbols } = req.query;
    if (!symbols) return res.status(400).json({ error: 'symbols required' });

    const symbolList = String(symbols).split(',').map(stripNSE);
    const cacheKey = `quotes:${symbolList.sort().join(',')}`;
    const cached = getCached(cacheKey, 60_000);
    if (cached) return res.json(cached);

    const quotes = [];
    for (const sym of symbolList) {
      try {
        const quote = await fetchStockQuote(sym);
        if (quote.ltp) quotes.push(quote);
      } catch (e) {
        console.error(`[API] quote fetch failed for ${sym}:`, e.message);
      }
      await new Promise((r) => setTimeout(r, 200));
    }

    setCache(cacheKey, quotes);
    res.json(quotes);
  } catch (err) {
    console.error('[API] batch quotes error:', err.message);
    res.status(200).json([]);
  }
});

// ============================================
// HISTORICAL DATA — uses /historical_data (needs filter param)
// ============================================

app.get('/api/stock/history', async (req, res) => {
  try {
    const { symbol, range = '1y' } = req.query;
    if (!symbol) return res.status(400).json({ error: 'symbol required' });

    const ticker = stripNSE(symbol);
    const period = mapRange(range);
    const cacheKey = `history:${ticker}:${period}`;
    const cached = getCached(cacheKey, 300_000);
    if (cached) return res.json(cached);

    const data = await indianapi(`/historical_data?stock_name=${encodeURIComponent(ticker)}&period=${period}&filter=price`);

    let candles = [];
    if (data.datasets && data.datasets.length > 0) {
      const priceSet = data.datasets.find((d) => d.metric === 'Price') || data.datasets[0];
      if (priceSet && priceSet.values) {
        candles = priceSet.values
          .filter((v) => v && v[0] && v[1] != null)
          .map((v) => {
            const date = new Date(v[0]);
            const close = parseNum(v[1]);
            return {
              time: Math.floor(date.getTime() / 1000),
              open: close,
              high: close,
              low: close,
              close: close || 0,
              volume: 0,
            };
          });
      }
    }

    const result = { candles, meta: { symbol: ticker, period } };
    setCache(cacheKey, result);
    res.json(result);
  } catch (err) {
    console.error('[API] history error:', err.message);
    res.status(200).json({ candles: [], meta: {} });
  }
});

// ============================================
// FUNDAMENTALS — uses /stock?name=X
// ============================================

app.get('/api/stock/fundamentals', async (req, res) => {
  try {
    const { symbol } = req.query;
    if (!symbol) return res.status(400).json({ error: 'symbol required' });

    const ticker = stripNSE(symbol);
    const cacheKey = `fund:${ticker}`;
    const cached = getCached(cacheKey, 600_000);
    if (cached) return res.json(cached);

    const data = await indianapi(`/stock?name=${encodeURIComponent(ticker)}`);
    const km = data.keyMetrics || {};
    const _price = data.currentPrice || {};

    const result = {
      symbol: ticker,
      name: data.companyName || ticker,
      sector: data.industry || 'Unknown',
      industry: data.industry || 'Unknown',
      description: data.companyProfile?.companyProfile || '',
      marketCap: parseNum(data.marketCap) || 0,
        pe: findMetric(km, 'pperEBasic') || findMetric(km, 'pperEExcluding'),
      pb: extractKeyMetric(km, 'valuation', 'priceToBook'),
      roe: extractKeyMetric(km, 'mgmtEffectiveness', 'returnOnAverageEquity') || extractKeyMetric(km, 'mgmtEffectiveness', 'returnOnEquity'),
      roce: extractKeyMetric(km, 'mgmtEffectiveness', 'returnOnCapital'),
      dividendYield: extractKeyMetric(km, 'valuation', 'dividendYield'),
      debtToEquity: extractKeyMetric(km, 'financialstrength', 'debtToEquity'),
      revenue: null,
      profit: null,
      eps: extractKeyMetric(km, 'persharedata', 'eps') || extractKeyMetric(km, 'persharedata', 'earningPerShare'),
      bookValue: extractKeyMetric(km, 'persharedata', 'bookValuePerShare'),
      priceToSales: extractKeyMetric(km, 'valuation', 'priceToSales'),
      enterpriseValue: extractKeyMetric(km, 'valuation', 'enterpriseValue'),
      pegRatio: extractKeyMetric(km, 'valuation', 'pegRatio'),
      week52High: parseNum(data.yearHigh),
      week52Low: parseNum(data.yearLow),
      avgVolume: null,
      beta: null,
      exDividendDate: null,
      payoutRatio: null,
      freeCashflow: null,
      operatingCashflow: null,
    };

    setCache(cacheKey, result);
    res.json(result);
  } catch (err) {
    console.error('[API] fundamentals error:', err.message);
    res.status(200).json({ error: err.message });
  }
});

// ============================================
// SEARCH — uses /industry_search
// ============================================

app.get('/api/stock/search', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ error: 'q required' });

    const cacheKey = `search:${q}`;
    const cached = getCached(cacheKey, 300_000);
    if (cached) return res.json(cached);

    const data = await indianapi(`/industry_search?query=${encodeURIComponent(q)}`);
    const results = (Array.isArray(data) ? data : []).slice(0, 10).map((item) => ({
      symbol: item.exchangeCodeNsi || item.nseRic?.replace('.NS', '') || item.commonName,
      name: item.commonName || '',
      exchange: 'NSE',
      type: item.stockType || 'Equity',
    }));

    setCache(cacheKey, results);
    res.json(results);
  } catch (err) {
    console.error('[API] search error:', err.message);
    res.status(200).json([]);
  }
});

// ============================================
// INDICES — Yahoo Finance (IndianAPI /indices is blocked on free plan)
// ============================================

const INDEX_SYMBOLS = [
  { symbol: '^NSEI', name: 'NIFTY 50' },
  { symbol: '^BSESN', name: 'SENSEX' },
  { symbol: '^NSEBANK', name: 'NIFTY Bank' },
  { symbol: '^CNXIT', name: 'NIFTY IT' },
  { symbol: '^CNXFMCG', name: 'NIFTY FMCG' },
  { symbol: '^CNXPHARMA', name: 'NIFTY Pharma' },
  { symbol: '^CNXREALTY', name: 'NIFTY Realty' },
  { symbol: '^NSEMDCP50', name: 'NIFTY Midcap 100' },
];

app.get('/api/indices', async (_req, res) => {
  try {
    const cacheKey = 'indices';
    const cached = getCached(cacheKey, 60_000);
    if (cached) return res.json(cached);

    const results = [];
    for (const idx of INDEX_SYMBOLS) {
      try {
        const quote = await yahooFinance.quote(idx.symbol);
        results.push({
          symbol: idx.name,
          name: idx.name,
          ltp: quote.regularMarketPrice || 0,
          change: quote.regularMarketChange || 0,
          changePercent: quote.regularMarketChangePercent || 0,
          high: quote.regularMarketDayHigh || 0,
          low: quote.regularMarketDayLow || 0,
          open: quote.regularMarketOpen || 0,
          prevClose: quote.regularMarketPreviousClose || 0,
          volume: quote.regularMarketVolume || 0,
        });
      } catch (e) {
        console.error(`[API] index fetch failed for ${idx.symbol}:`, e.message);
      }
      await new Promise((r) => setTimeout(r, 150));
    }

    if (results.length > 0) setCache(cacheKey, results);
    res.json(results);
  } catch (err) {
    console.error('[API] indices error:', err.message);
    res.status(200).json([]);
  }
});

// ============================================
// NEWS — uses /news
// ============================================

app.get('/api/news', async (_req, res) => {
  try {
    const cacheKey = 'news:indianapi';
    const cached = getCached(cacheKey, 300_000);
    if (cached) return res.json(cached);

    const data = await indianapi('/news?size=50');
    const articles = (Array.isArray(data) ? data : []).map((item, i) => ({
      id: `news-${i}-${Date.now()}`,
      title: item.title || '',
      description: item.summary || '',
      content: '',
      url: item.url || '',
      imageUrl: item.image_url || undefined,
      source: item.source || 'Unknown',
      publishedAt: item.pub_date ? new Date(item.pub_date).getTime() : Date.now(),
      category: item.topics?.[0] || 'markets',
      symbols: [],
      sentiment: 'NEUTRAL',
      sentimentScore: 0,
      language: 'en',
    }));

    if (articles.length > 0) setCache(cacheKey, articles);
    res.json(articles);
  } catch (err) {
    console.error('[API] news error:', err.message);
    res.status(200).json([]);
  }
});

// ============================================
// TRENDING — uses /trending
// ============================================

app.get('/api/trending', async (_req, res) => {
  try {
    const cacheKey = 'trending';
    const cached = getCached(cacheKey, 60_000);
    if (cached) return res.json(cached);

    const data = await indianapi('/trending');
    setCache(cacheKey, data);
    res.json(data);
  } catch (err) {
    console.error('[API] trending error:', err.message);
    res.status(200).json({ trending_stocks: { top_gainers: [], top_losers: [] } });
  }
});

// ============================================
// SCREENER — fetches individual stocks via /stock
// ============================================

const SCREENER_UNIVERSE = [
  'RELIANCE', 'TCS', 'INFY', 'HDFCBANK', 'ICICIBANK', 'HINDUNILVR', 'ITC',
  'SBIN', 'BHARTIARTL', 'KOTAKBANK', 'LT', 'AXISBANK', 'WIPRO', 'ASIANPAINT',
  'MARUTI', 'HCLTECH', 'SUNPHARMA', 'TATAMOTORS', 'TATASTEEL', 'BAJFINANCE',
  'BAJAJFINSV', 'NTPC', 'POWERGRID', 'ONGC', 'TITAN', 'ULTRACEMCO', 'NESTLEIND',
  'TECHM', 'ADANIENT', 'ADANIPORTS', 'JSWSTEEL', 'TATACONSUM', 'HDFCLIFE',
  'SBILIFE', 'DIVISLAB', 'DRREDDY', 'CIPLA', 'BRITANNIA', 'EICHERMOT', 'HEROMOTOCO',
  'COALINDIA', 'GRASIM', 'HINDALCO', 'INDUSINDBK', 'BPCL', 'IOC', 'GAIL',
  'TRENT', 'BEL', 'HAL',
];

async function fetchScreenerData() {
  const cacheKey = 'screener:data';
  const cached = getCached(cacheKey, 600_000);
  if (cached) return cached;

  const results = [];
  for (const sym of SCREENER_UNIVERSE) {
    try {
      const data = await indianapi(`/stock?name=${encodeURIComponent(sym)}`);
      const price = data.currentPrice || {};
      const km = data.keyMetrics || {};
      const ltp = parseNum(price.NSE) || parseNum(price.BSE) || 0;
      if (!ltp) continue;

      const week52High = parseNum(data.yearHigh);
      const week52Low = parseNum(data.yearLow);
      const fromHigh = week52High ? ((week52High - ltp) / week52High) * 100 : null;
      const fromLow = week52Low ? ((ltp - week52Low) / week52Low) * 100 : null;

      results.push({
        symbol: sym,
        name: data.companyName || sym,
        exchange: 'NSE',
        sector: data.industry || 'Unknown',
        industry: data.industry || 'Unknown',
        marketCap: 0,
        ltp,
        changePercent: parseNum(data.percentChange) || 0,
        volume: parseNum(data.volume) || 0,
      pe: findMetric(km, 'pperEBasic') || findMetric(km, 'pperEExcluding'),
        pb: extractKeyMetric(km, 'valuation', 'priceToBook'),
        roe: extractKeyMetric(km, 'mgmtEffectiveness', 'returnOnAverageEquity'),
        roce: extractKeyMetric(km, 'mgmtEffectiveness', 'returnOnCapital'),
        debtEquity: extractKeyMetric(km, 'financialstrength', 'debtToEquity'),
        revenueGrowthYoy: extractKeyMetric(km, 'growth', 'revenueGrowth') || extractKeyMetric(km, 'growth', 'revenueGrowthThreeYear'),
        profitGrowthYoy: extractKeyMetric(km, 'growth', 'earningsGrowth') || extractKeyMetric(km, 'growth', 'earningsGrowthThreeYear'),
        dividendYield: extractKeyMetric(km, 'valuation', 'dividendYield') || 0,
        rsi: null,
        macdSignal: null,
        ps: extractKeyMetric(km, 'valuation', 'priceToSales'),
        evEbitda: extractKeyMetric(km, 'valuation', 'enterpriseToEbitda'),
        profitMargin: extractKeyMetric(km, 'margins', 'netIncomeMargin') || extractKeyMetric(km, 'margins', 'profitMargin'),
        operatingMargin: extractKeyMetric(km, 'margins', 'operatingMargin'),
        currentRatio: extractKeyMetric(km, 'financialstrength', 'currentRatio'),
        interestCoverage: extractKeyMetric(km, 'financialstrength', 'interestCoverage'),
        payoutRatio: null,
        week52High,
        week52Low,
        from52wHigh: fromHigh,
        from52wLow: fromLow,
        volumeRatio: null,
        near52wHigh: fromHigh != null && fromHigh <= 5,
        near52wLow: fromLow != null && fromLow <= 5,
        aboveSma50: null,
        aboveSma200: null,
        matches: [],
        score: 0,
      });
    } catch (e) {
      console.error(`[Screener] Failed for ${sym}:`, e.message);
    }
    await new Promise((r) => setTimeout(r, 250));
  }

  if (results.length > 0) setCache(cacheKey, results);
  return results;
}

function applyScreenerFilters(data, filters) {
  let filtered = data;

  if (filters.marketCapMin != null) filtered = filtered.filter((s) => s.marketCap >= filters.marketCapMin);
  if (filters.marketCapMax != null) filtered = filtered.filter((s) => s.marketCap <= filters.marketCapMax);
  if (filters.peMin != null) filtered = filtered.filter((s) => s.pe != null && s.pe >= filters.peMin);
  if (filters.peMax != null) filtered = filtered.filter((s) => s.pe != null && s.pe <= filters.peMax);
  if (filters.pbMin != null) filtered = filtered.filter((s) => s.pb != null && s.pb >= filters.pbMin);
  if (filters.pbMax != null) filtered = filtered.filter((s) => s.pb != null && s.pb <= filters.pbMax);
  if (filters.roeMin != null) filtered = filtered.filter((s) => s.roe != null && s.roe >= filters.roeMin);
  if (filters.roeMax != null) filtered = filtered.filter((s) => s.roe != null && s.roe <= filters.roeMax);
  if (filters.roceMin != null) filtered = filtered.filter((s) => s.roce != null && s.roce >= filters.roceMin);
  if (filters.debtEquityMax != null) filtered = filtered.filter((s) => s.debtEquity != null && s.debtEquity <= filters.debtEquityMax);
  if (filters.revenueGrowthYoyMin != null) filtered = filtered.filter((s) => s.revenueGrowthYoy != null && s.revenueGrowthYoy >= filters.revenueGrowthYoyMin);
  if (filters.profitGrowthYoyMin != null) filtered = filtered.filter((s) => s.profitGrowthYoy != null && s.profitGrowthYoy >= filters.profitGrowthYoyMin);
  if (filters.dividendYieldMin != null) filtered = filtered.filter((s) => s.dividendYield >= filters.dividendYieldMin);
  if (filters.near52wHigh) filtered = filtered.filter((s) => s.near52wHigh);
  if (filters.near52wLow) filtered = filtered.filter((s) => s.near52wLow);
  if (filters.sectors && filters.sectors.length > 0) filtered = filtered.filter((s) => filters.sectors.includes(s.sector));
  if (filters.exchanges && filters.exchanges.length > 0) filtered = filtered.filter((s) => filters.exchanges.includes(s.exchange));
  if (filters.industries && filters.industries.length > 0) filtered = filtered.filter((s) => filters.industries.includes(s.industry));

  return filtered;
}

function scoreScreenerResults(results, filters) {
  const activeKeys = Object.keys(filters).filter(
    (k) => filters[k] != null && filters[k] !== '' && filters[k] !== false
      && !(Array.isArray(filters[k]) && filters[k].length === 0)
  );

  if (activeKeys.length === 0) return results.map((s) => ({ ...s, score: 50, matches: [] }));

  return results.map((stock) => {
    const matches = [];
    let score = 0;
    for (const key of activeKeys) {
      const val = filters[key];
      let passed = false;
      if (key === 'marketCapMin' && stock.marketCap >= val) passed = true;
      else if (key === 'marketCapMax' && stock.marketCap <= val) passed = true;
      else if (key === 'peMin' && stock.pe != null && stock.pe >= val) passed = true;
      else if (key === 'peMax' && stock.pe != null && stock.pe <= val) passed = true;
      else if (key === 'pbMin' && stock.pb != null && stock.pb >= val) passed = true;
      else if (key === 'pbMax' && stock.pb != null && stock.pb <= val) passed = true;
      else if (key === 'roeMin' && stock.roe != null && stock.roe >= val) passed = true;
      else if (key === 'roeMax' && stock.roe != null && stock.roe <= val) passed = true;
      else if (key === 'roceMin' && stock.roce != null && stock.roce >= val) passed = true;
      else if (key === 'debtEquityMax' && stock.debtEquity != null && stock.debtEquity <= val) passed = true;
      else if (key === 'dividendYieldMin' && stock.dividendYield >= val) passed = true;
      else if (key === 'near52wHigh' && stock.near52wHigh) passed = true;
      else if (key === 'near52wLow' && stock.near52wLow) passed = true;
      else if (Array.isArray(val) && val.length > 0) {
        const field = key === 'sectors' ? 'sector' : key === 'exchanges' ? 'exchange' : 'industry';
        if (val.includes(stock[field])) passed = true;
      }
      if (passed) { matches.push(key); score += Math.round(100 / activeKeys.length); }
    }
    return { ...stock, matches, score: Math.min(score, 100) };
  });
}

app.post('/api/screener', async (req, res) => {
  try {
    const filters = req.body || {};
    const data = await fetchScreenerData();
    const filtered = applyScreenerFilters(data, filters);
    const scored = scoreScreenerResults(filtered, filters);
    scored.sort((a, b) => b.score - a.score);
    res.json({ results: scored, totalCount: scored.length, timestamp: Date.now() });
  } catch (err) {
    console.error('[API] screener error:', err.message);
    res.status(500).json({ results: [], totalCount: 0, timestamp: Date.now(), error: err.message });
  }
});

// ============================================
// HEATMAP — uses screener data
// ============================================

app.get('/api/heatmap', async (_req, res) => {
  try {
    const cacheKey = 'heatmap:live';
    const cached = getCached(cacheKey, 300_000);
    if (cached) return res.json(cached);

    const data = await fetchScreenerData();
    const sectorMap = new Map();

    for (const stock of data) {
      const sectorName = stock.sector && stock.sector !== 'Unknown' ? stock.sector : 'Other';
      if (!sectorMap.has(sectorName)) {
        sectorMap.set(sectorName, {
          name: sectorName, sector: sectorName, stocks: [],
          changePercentSum: 0, marketCapSum: 0,
          advanceCount: 0, declineCount: 0, unchangedCount: 0,
        });
      }
      const sec = sectorMap.get(sectorName);
      sec.stocks.push(stock);
      sec.changePercentSum += stock.changePercent || 0;
      sec.marketCapSum += stock.marketCap || 0;
      if ((stock.changePercent || 0) > 0) sec.advanceCount++;
      else if ((stock.changePercent || 0) < 0) sec.declineCount++;
      else sec.unchangedCount++;
    }

    const sectors = Array.from(sectorMap.values()).map((sec) => {
      const avgChange = sec.stocks.length > 0 ? sec.changePercentSum / sec.stocks.length : 0;
      const sortedStocks = [...sec.stocks].sort((a, b) => (b.marketCap || 0) - (a.marketCap || 0));
      const topGainer = sortedStocks.reduce((p, c) => (c.changePercent > (p?.changePercent || -999) ? c : p), null);
      const topLoser = sortedStocks.reduce((p, c) => (c.changePercent < (p?.changePercent || 999) ? c : p), null);

      return {
        name: sec.name, sector: sec.sector,
        changePercent: Number(avgChange.toFixed(2)), changePct: Number(avgChange.toFixed(2)),
        marketCap: sec.marketCapSum, stocksCount: sec.stocks.length,
        advanceCount: sec.advanceCount, declineCount: sec.declineCount, unchangedCount: sec.unchangedCount,
        topGainer: topGainer ? { symbol: topGainer.symbol, changePct: topGainer.changePercent } : undefined,
        topLoser: topLoser ? { symbol: topLoser.symbol, changePct: topLoser.changePercent } : undefined,
        stocks: sortedStocks,
      };
    });

    sectors.sort((a, b) => b.changePercent - a.changePercent);
    setCache(cacheKey, sectors);
    res.json(sectors);
  } catch (err) {
    console.error('[API] heatmap error:', err.message);
    res.status(200).json([]);
  }
});

// ============================================
// IPO — uses /ipo (v1, works on free plan)
// ============================================

app.get('/api/ipo', async (_req, res) => {
  try {
    const cacheKey = 'ipo:calendar';
    const cached = getCached(cacheKey, 600_000);
    if (cached) return res.json(cached);

    const data = await indianapi('/ipo');
    const allIpos = [
      ...(data.upcoming || []),
      ...(data.listed || []),
      ...(data.active || []),
      ...(data.closed || []),
    ];

    const ipos = allIpos.map((item, i) => {
      const status = (item.status || 'upcoming').toLowerCase();
      const mappedStatus = status === 'listed' ? 'listed'
        : status === 'open' || status === 'active' ? 'open'
        : status === 'closed' ? 'closed'
        : status === 'withdrawn' ? 'cancelled'
        : 'upcoming';

      const priceLow = parseNum(item.min_price) || 0;
      const priceHigh = parseNum(item.max_price) || parseNum(item.issue_price) || 0;
      const lotSize = parseNum(item.lot_size) || parseNum(item.market_lot) || 0;

      const parseDate = (val) => {
        if (!val) return Date.now();
        const d = new Date(val);
        return isNaN(d.getTime()) ? Date.now() : d.getTime();
      };

      return {
        id: `ipo-${i}-${item.symbol || i}`,
        name: item.name || 'Unknown',
        symbol: item.symbol || '',
        exchange: 'NSE',
        priceBandLow: priceLow,
        priceBandHigh: priceHigh,
        lotSize,
        issueSize: parseNum(item.issue_size) || 0,
        issueSizeUnit: 'Cr',
        openDate: parseDate(item.bidding_start_date),
        closeDate: parseDate(item.bidding_end_date),
        allotmentDate: parseDate(item.allotment_date),
        listingDate: parseDate(item.listing_date),
        status: mappedStatus,
        gmp: parseNum(item.gmp) || 0,
        subscription: parseNum(item.subscription) || 0,
        sector: item.sector || 'Other',
        companyDescription: item.additional_text || item.name || '',
        minInvestment: priceHigh > 0 && lotSize > 0 ? Math.round(priceHigh * lotSize) : 0,
        maxInvestment: priceHigh > 0 && lotSize > 0 ? Math.round(priceHigh * lotSize * 10) : 0,
      };
    });

    if (ipos.length > 0) setCache(cacheKey, ipos);
    res.json(ipos);
  } catch (err) {
    console.error('[API] ipo error:', err.message);
    res.status(200).json([]);
  }
});

// ============================================
// TRENDING TOP 5 — Top Gainers/Losers (5 each)
// Uses /trending endpoint (1 call) instead of 10 quote calls
// ============================================

app.get('/api/trending/top5', async (_req, res) => {
  try {
    const cacheKey = 'trending:top5';
    const cached = getCached(cacheKey, 300_000); // 5 min cache
    if (cached) return res.json(cached);

    // Use the trending endpoint which returns top_gainers and top_losers
    const data = await indianapi('/trending');
    trackUsage('/trending', 1);

    const topGainers = (data.trending_stocks?.top_gainers || []).slice(0, 5).map((g) => ({
      symbol: g.ric?.replace('.NS', '') || g.ticker_id || 'UNKNOWN',
      name: g.company_name || g.symbol || 'Unknown',
      exchange: g.exchange_type === 'NSI' ? 'NSE' : g.exchange_type === 'BSE' ? 'BSE' : 'NSE',
      ltp: parseNum(g.price) || 0,
      change: parseNum(g.net_change) || 0,
      changePercent: parseNum(g.percent_change) || 0,
      high: parseNum(g.high) || 0,
      low: parseNum(g.low) || 0,
      open: parseNum(g.open) || 0,
      prevClose: parseNum(g.close) || 0,
      volume: parseNum(g.volume) || 0,
    }));

    const topLosers = (data.trending_stocks?.top_losers || []).slice(0, 5).map((l) => ({
      symbol: l.ric?.replace('.NS', '') || l.ticker_id || 'UNKNOWN',
      name: l.company_name || l.symbol || 'Unknown',
      exchange: l.exchange_type === 'NSI' ? 'NSE' : l.exchange_type === 'BSE' ? 'BSE' : 'NSE',
      ltp: parseNum(l.price) || 0,
      change: parseNum(l.net_change) || 0,
      changePercent: parseNum(l.percent_change) || 0,
      high: parseNum(l.high) || 0,
      low: parseNum(l.low) || 0,
      open: parseNum(l.open) || 0,
      prevClose: parseNum(l.close) || 0,
      volume: parseNum(l.volume) || 0,
    }));

    const result = { topGainers, topLosers, timestamp: Date.now() };
    setCache(cacheKey, result);
    res.json(result);
  } catch (err) {
    console.error('[API] trending top5 error:', err.message);
    // Fallback to mock data
    res.status(200).json({
      topGainers: [],
      topLosers: [],
      timestamp: Date.now(),
    });
  }
});

// ============================================
// USAGE TRACKING ENDPOINT
// ============================================

app.get('/api/usage', async (_req, res) => {
  try {
    res.json(getUsageStats());
  } catch (err) {
    console.error('[API] usage error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// START
// ============================================

// Conditional pre-warm: only run if cache is stale/missing
const PREWARM_ENABLED = process.env.SCREENER_PREWARM !== 'off';
const cacheKey = 'screener:data';
const cachedScreener = getCached(cacheKey, 600_000);

app.listen(PORT, () => {
  console.log(`IndiMarkets API server running on http://localhost:${PORT}`);
  console.log(`[Server] Data source: IndianAPI (${INDIANAPI_BASE})`);

  if (PREWARM_ENABLED && !cachedScreener) {
    console.log('[Screener] No fresh cache found, starting pre-warm...');
    fetchScreenerData()
      .then((data) => console.log(`[Screener] Pre-warmed cache with ${data.length} stocks`))
      .catch((err) => console.error('[Screener] Pre-warm failed:', err.message));
  } else if (cachedScreener) {
    console.log('[Screener] Fresh cache found, skipping pre-warm');
  } else {
    console.log('[Screener] Pre-warm disabled via SCREENER_PREWARM=off');
  }
});
