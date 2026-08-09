import 'dotenv/config';
import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const INDIANAPI_KEY = process.env.INDIANAPI_KEY;
const INDIANAPI_BASE = process.env.INDIANAPI_BASE_URL || 'https://stock.indianapi.in';

if (!INDIANAPI_KEY) {
  console.error('[Server] INDIANAPI_KEY not set in .env — API calls will fail');
}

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
      headers: {
        'X-API-Key': INDIANAPI_KEY,
        'Accept': 'application/json',
      },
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

async function indianapiPost(path, body, options = {}) {
  return indianapi(path, {
    method: 'POST',
    headers: {
      'X-API-Key': INDIANAPI_KEY,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify(body),
    ...options,
  });
}

// ============================================
// CACHE
// ============================================

const cache = new Map();
function getCached(key, ttlMs = 60_000) {
  const entry = cache.get(key);
  if (entry && Date.now() - entry.ts < ttlMs) return entry.data;
  return null;
}
function setCache(key, data) {
  cache.set(key, { data, ts: Date.now() });
}

// ============================================
// HELPERS
// ============================================

function stripNSE(symbol) {
  return String(symbol || '').replace(/\.(NS|BO)$/i, '').toUpperCase();
}

function parseNum(val) {
  if (val == null) return null;
  const n = typeof val === 'string' ? parseFloat(val.replace(/[,₹%]/g, '')) : Number(val);
  return isNaN(n) ? null : n;
}

// Map IndianAPI range to our range param
function mapRange(range) {
  const map = { '1d': '1m', '5d': '1m', '1mo': '1m', '3mo': '6m', '6mo': '6m', '1y': '1yr', '2y': '3yr', '5y': '5yr', 'max': 'max' };
  return map[range] || '1yr';
}

// Global error handler
process.on('uncaughtException', (err) => {
  console.error('[Server] Uncaught exception (server still running):', err.message);
});
process.on('unhandledRejection', (err) => {
  console.error('[Server] Unhandled rejection (server still running):', err?.message || err);
});

// ============================================
// QUOTE ENDPOINTS
// ============================================

app.get('/api/stock/quote', async (req, res) => {
  try {
    const { symbol } = req.query;
    if (!symbol) return res.status(400).json({ error: 'symbol required' });

    const ticker = stripNSE(symbol);
    const cacheKey = `quote:${ticker}`;
    const cached = getCached(cacheKey);
    if (cached) return res.json(cached);

    const data = await indianapi(`/get_stock_data?stock_name=${encodeURIComponent(ticker)}`);

    const price = data.currentPrice || data.current_price || {};
    const formatted = {
      symbol: ticker,
      name: data.companyName || data.company_name || ticker,
      exchange: price.NSE != null ? 'NSE' : 'BSE',
      ltp: parseNum(price.NSE) || parseNum(price.BSE) || 0,
      change: parseNum(data.percentChange) != null ? parseNum(data.percentChange) : 0,
      changePercent: parseNum(data.percentChange) || 0,
      open: parseNum(data.open) || 0,
      high: parseNum(data.high) || 0,
      low: parseNum(data.low) || 0,
      prevClose: parseNum(data.prevClose) || parseNum(data.previousClose) || 0,
      volume: parseNum(data.volume) || 0,
      marketCap: parseNum(data.marketCap) || parseNum(data.market_cap) || 0,
      pe: parseNum(data.pe) || parseNum(data.PE) || null,
      pb: parseNum(data.pb) || parseNum(data.PB) || null,
      week52High: parseNum(data.yearHigh) || parseNum(data.year_high) || parseNum(data['52WeekHigh']),
      week52Low: parseNum(data.yearLow) || parseNum(data.year_low) || parseNum(data['52WeekLow']),
      dividendYield: parseNum(data.dividendYield) || parseNum(data.dividend_yield) || null,
      beta: parseNum(data.beta) || null,
    };

    setCache(cacheKey, formatted);
    res.json(formatted);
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

    const stockSymbols = symbolList.map((s) => s.toUpperCase());
    const data = await indianapiPost('/nse_stock_batch_live_price', { stock_symbols: stockSymbols });

    const quotes = [];
    for (const sym of symbolList) {
      const upper = sym.toUpperCase();
      const item = data[upper] || data[sym] || null;
      if (!item) continue;

      quotes.push({
        symbol: upper,
        name: item.company_name || item.companyName || upper,
        exchange: 'NSE',
        ltp: parseNum(item.ltp) || parseNum(item.last_price) || 0,
        change: parseNum(item.net_change) || parseNum(item.percent_change) || 0,
        changePercent: parseNum(item.percent_change) || 0,
        open: parseNum(item.open) || 0,
        high: parseNum(item.high) || 0,
        low: parseNum(item.low) || 0,
        prevClose: parseNum(item.close) || parseNum(item.prev_close) || 0,
        volume: parseNum(item.volume) || 0,
        marketCap: parseNum(item.market_cap) || 0,
        pe: parseNum(item.pe) || null,
        pb: parseNum(item.pb) || null,
        week52High: parseNum(item.year_high) || parseNum(item['52_week_high']),
        week52Low: parseNum(item.year_low) || parseNum(item['52_week_low']),
        dividendYield: parseNum(item.dividend_yield) || null,
        beta: parseNum(item.beta) || null,
      });
    }

    setCache(cacheKey, quotes);
    res.json(quotes);
  } catch (err) {
    console.error('[API] batch quotes error:', err.message);
    res.status(200).json([]);
  }
});

// ============================================
// HISTORICAL DATA
// ============================================

app.get('/api/stock/history', async (req, res) => {
  try {
    const { symbol, interval = '1d', range = '1y' } = req.query;
    if (!symbol) return res.status(400).json({ error: 'symbol required' });

    const ticker = stripNSE(symbol);
    const period = mapRange(range);
    const cacheKey = `history:${ticker}:${period}`;
    const cached = getCached(cacheKey, 300_000);
    if (cached) return res.json(cached);

    const data = await indianapi(`/historical_data?stock_name=${encodeURIComponent(ticker)}&period=${period}`);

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

    const meta = { symbol: ticker, period };
    const result = { candles, meta };
    setCache(cacheKey, result);
    res.json(result);
  } catch (err) {
    console.error('[API] history error:', err.message);
    res.status(200).json({ candles: [], meta: {} });
  }
});

// ============================================
// FUNDAMENTALS
// ============================================

app.get('/api/stock/fundamentals', async (req, res) => {
  try {
    const { symbol } = req.query;
    if (!symbol) return res.status(400).json({ error: 'symbol required' });

    const ticker = stripNSE(symbol);
    const cacheKey = `fundamentals:${ticker}`;
    const cached = getCached(cacheKey, 600_000);
    if (cached) return res.json(cached);

    const data = await indianapi(`/stock?name=${encodeURIComponent(ticker)}`);

    const price = data.currentPrice || {};
    const financials = data.financials || {};
    const keyMetrics = data.keyMetrics || {};
    const profile = data.companyProfile || {};

    const data2 = {
      symbol: ticker,
      name: data.companyName || ticker,
      sector: profile.sector || data.industry || 'Unknown',
      industry: profile.industry || data.industry || 'Unknown',
      description: profile.companyProfile || profile.description || '',
      marketCap: parseNum(data.marketCap) || parseNum(data.market_cap) || 0,
      pe: parseNum(data.pe) || parseNum(keyMetrics.PE) || null,
      pb: parseNum(data.pb) || parseNum(keyMetrics.PB) || null,
      roe: parseNum(keyMetrics.ROE) || parseNum(data.roe) || null,
      roce: parseNum(keyMetrics.ROCE) || parseNum(data.roce) || null,
      dividendYield: parseNum(data.dividendYield) || parseNum(keyMetrics.dividendYield) || null,
      debtToEquity: parseNum(keyMetrics.debtToEquity) || parseNum(data.debtToEquity) || null,
      revenue: parseNum(financials.revenue) || null,
      profit: parseNum(financials.netProfit) || parseNum(financials.net_profit) || null,
      eps: parseNum(data.eps) || parseNum(keyMetrics.EPS) || null,
      bookValue: parseNum(data.bookValue) || parseNum(keyMetrics.bookValue) || null,
      priceToSales: parseNum(keyMetrics.priceToSales) || parseNum(data.priceToSales) || null,
      enterpriseValue: parseNum(keyMetrics.enterpriseValue) || null,
      pegRatio: parseNum(keyMetrics.pegRatio) || null,
      week52High: parseNum(data.yearHigh) || parseNum(data.year_high) || parseNum(data['52WeekHigh']),
      week52Low: parseNum(data.yearLow) || parseNum(data.year_low) || parseNum(data['52WeekLow']),
      avgVolume: parseNum(data.avgVolume) || parseNum(data.averageVolume) || null,
      beta: parseNum(data.beta) || null,
      exDividendDate: null,
      payoutRatio: parseNum(keyMetrics.payoutRatio) || null,
      freeCashflow: parseNum(keyMetrics.freeCashFlow) || null,
      operatingCashflow: parseNum(keyMetrics.operatingCashFlow) || null,
    };

    setCache(cacheKey, data2);
    res.json(data2);
  } catch (err) {
    console.error('[API] fundamentals error:', err.message);
    res.status(200).json({ error: err.message });
  }
});

// ============================================
// SEARCH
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
      name: item.commonName || item.schemeName || '',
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
// INDICES
// ============================================

app.get('/api/indices', async (_req, res) => {
  try {
    const cacheKey = 'indices';
    const cached = getCached(cacheKey, 60_000);
    if (cached) return res.json(cached);

    const data = await indianapi('/indices');

    const indices = [];
    const items = data.indices || data || [];
    const arr = Array.isArray(items) ? items : [];

    for (const item of arr) {
      const name = item.name || item.index || item.indexName || '';
      if (!name) continue;

      indices.push({
        symbol: name,
        name,
        ltp: parseNum(item.last) || parseNum(item.ltp) || parseNum(item.currentValue) || 0,
        change: parseNum(item.percentChange) || parseNum(item.change) || 0,
        changePercent: parseNum(item.percentChange) || 0,
        high: parseNum(item.high) || 0,
        low: parseNum(item.low) || 0,
        open: parseNum(item.open) || 0,
        prevClose: parseNum(item.prevClose) || parseNum(item.previousClose) || 0,
        volume: parseNum(item.volume) || 0,
      });
    }

    if (indices.length > 0) setCache(cacheKey, indices);
    res.json(indices);
  } catch (err) {
    console.error('[API] indices error:', err.message);
    res.status(200).json([]);
  }
});

// ============================================
// NEWS — IndianAPI
// ============================================

app.get('/api/news', async (req, res) => {
  try {
    const cacheKey = 'news:indianapi';
    const cached = getCached(cacheKey, 300_000);
    if (cached) return res.json(cached);

    const data = await indianapi('/news?size=50');

    const articles = (data.articles || data || []).map((item, i) => ({
      id: `news-${i}-${Date.now()}`,
      title: item.title || '',
      description: item.summary || item.description || '',
      content: item.content || '',
      url: item.url || item.link || '',
      imageUrl: item.imageUrl || item.image || undefined,
      source: item.source || item.publisher || 'Unknown',
      publishedAt: item.publishedAt ? new Date(item.publishedAt).getTime() : Date.now(),
      category: 'markets',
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
// TRENDING (top gainers/losers)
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
// SCREENER — uses industry_search + batch prices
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

  const batchData = await indianapiPost('/nse_stock_batch_live_price', { stock_symbols: SCREENER_UNIVERSE });

  const results = [];
  for (const sym of SCREENER_UNIVERSE) {
    const item = batchData[sym] || null;
    if (!item) continue;

    const ltp = parseNum(item.ltp) || parseNum(item.last_price) || 0;
    if (!ltp) continue;

    const week52High = parseNum(item.year_high) || parseNum(item['52_week_high']);
    const week52Low = parseNum(item.year_low) || parseNum(item['52_week_low']);
    const fromHigh = week52High ? ((week52High - ltp) / week52High) * 100 : null;
    const fromLow = week52Low ? ((ltp - week52Low) / week52Low) * 100 : null;

    results.push({
      symbol: sym,
      name: item.company_name || item.companyName || sym,
      exchange: 'NSE',
      sector: item.sector || item.industry || 'Unknown',
      industry: item.industry || item.sector || 'Unknown',
      marketCap: parseNum(item.market_cap) ? Math.round(parseNum(item.market_cap) / 1e7) : 0,
      ltp,
      changePercent: parseNum(item.percent_change) || 0,
      volume: parseNum(item.volume) || 0,
      pe: parseNum(item.pe) || null,
      pb: parseNum(item.pb) || null,
      roe: parseNum(item.roe) || null,
      roce: parseNum(item.roce) || null,
      debtEquity: parseNum(item.debtToEquity) || null,
      revenueGrowthYoy: parseNum(item.revenueGrowth) || null,
      profitGrowthYoy: parseNum(item.profitGrowth) || null,
      dividendYield: parseNum(item.dividend_yield) || 0,
      rsi: parseNum(item.rsi) || null,
      macdSignal: null,
      ps: parseNum(item.priceToSales) || null,
      evEbitda: parseNum(item.evEbitda) || null,
      profitMargin: parseNum(item.profitMargin) || null,
      operatingMargin: parseNum(item.operatingMargin) || null,
      currentRatio: parseNum(item.currentRatio) || null,
      interestCoverage: parseNum(item.interestCoverage) || null,
      payoutRatio: parseNum(item.payoutRatio) || null,
      week52High,
      week52Low,
      from52wHigh: fromHigh,
      from52wLow: fromLow,
      volumeRatio: null,
      near52wHigh: fromHigh != null && fromHigh <= 5,
      near52wLow: fromLow != null && fromLow <= 5,
      aboveSma50: parseNum(item.shortTermTrends)?.includes?.('Bullish') ? true : null,
      aboveSma200: parseNum(item.longTermTrends)?.includes?.('Bullish') ? true : null,
      matches: [],
      score: 0,
    });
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
  if (filters.psMin != null) filtered = filtered.filter((s) => s.ps != null && s.ps >= filters.psMin);
  if (filters.psMax != null) filtered = filtered.filter((s) => s.ps != null && s.ps <= filters.psMax);
  if (filters.evEbitdaMin != null) filtered = filtered.filter((s) => s.evEbitda != null && s.evEbitda >= filters.evEbitdaMin);
  if (filters.evEbitdaMax != null) filtered = filtered.filter((s) => s.evEbitda != null && s.evEbitda <= filters.evEbitdaMax);
  if (filters.roeMin != null) filtered = filtered.filter((s) => s.roe != null && s.roe >= filters.roeMin);
  if (filters.roeMax != null) filtered = filtered.filter((s) => s.roe != null && s.roe <= filters.roeMax);
  if (filters.roceMin != null) filtered = filtered.filter((s) => s.roce != null && s.roce >= filters.roceMin);
  if (filters.roceMax != null) filtered = filtered.filter((s) => s.roce != null && s.roce <= filters.roceMax);
  if (filters.profitMarginMin != null) filtered = filtered.filter((s) => s.profitMargin != null && s.profitMargin >= filters.profitMarginMin);
  if (filters.profitMarginMax != null) filtered = filtered.filter((s) => s.profitMargin != null && s.profitMargin <= filters.profitMarginMax);
  if (filters.operatingMarginMin != null) filtered = filtered.filter((s) => s.operatingMargin != null && s.operatingMargin >= filters.operatingMarginMin);
  if (filters.operatingMarginMax != null) filtered = filtered.filter((s) => s.operatingMargin != null && s.operatingMargin <= filters.operatingMarginMax);
  if (filters.revenueGrowthYoyMin != null) filtered = filtered.filter((s) => s.revenueGrowthYoy != null && s.revenueGrowthYoy >= filters.revenueGrowthYoyMin);
  if (filters.revenueGrowthYoyMax != null) filtered = filtered.filter((s) => s.revenueGrowthYoy != null && s.revenueGrowthYoy <= filters.revenueGrowthYoyMax);
  if (filters.profitGrowthYoyMin != null) filtered = filtered.filter((s) => s.profitGrowthYoy != null && s.profitGrowthYoy >= filters.profitGrowthYoyMin);
  if (filters.profitGrowthYoyMax != null) filtered = filtered.filter((s) => s.profitGrowthYoy != null && s.profitGrowthYoy <= filters.profitGrowthYoyMax);
  if (filters.debtEquityMin != null) filtered = filtered.filter((s) => s.debtEquity != null && s.debtEquity >= filters.debtEquityMin);
  if (filters.debtEquityMax != null) filtered = filtered.filter((s) => s.debtEquity != null && s.debtEquity <= filters.debtEquityMax);
  if (filters.currentRatioMin != null) filtered = filtered.filter((s) => s.currentRatio != null && s.currentRatio >= filters.currentRatioMin);
  if (filters.currentRatioMax != null) filtered = filtered.filter((s) => s.currentRatio != null && s.currentRatio <= filters.currentRatioMax);
  if (filters.interestCoverageMin != null) filtered = filtered.filter((s) => s.interestCoverage != null && s.interestCoverage >= filters.interestCoverageMin);
  if (filters.dividendYieldMin != null) filtered = filtered.filter((s) => s.dividendYield >= filters.dividendYieldMin);
  if (filters.dividendYieldMax != null) filtered = filtered.filter((s) => s.dividendYield <= filters.dividendYieldMax);
  if (filters.payoutRatioMin != null) filtered = filtered.filter((s) => s.payoutRatio != null && s.payoutRatio >= filters.payoutRatioMin);
  if (filters.payoutRatioMax != null) filtered = filtered.filter((s) => s.payoutRatio != null && s.payoutRatio <= filters.payoutRatioMax);
  if (filters.near52wHigh) filtered = filtered.filter((s) => s.near52wHigh);
  if (filters.near52wLow) filtered = filtered.filter((s) => s.near52wLow);
  if (filters.from52wHighMin != null) filtered = filtered.filter((s) => s.from52wHigh != null && s.from52wHigh >= filters.from52wHighMin);
  if (filters.from52wHighMax != null) filtered = filtered.filter((s) => s.from52wHigh != null && s.from52wHigh <= filters.from52wHighMax);
  if (filters.from52wLowMin != null) filtered = filtered.filter((s) => s.from52wLow != null && s.from52wLow >= filters.from52wLowMin);
  if (filters.from52wLowMax != null) filtered = filtered.filter((s) => s.from52wLow != null && s.from52wLow <= filters.from52wLowMax);
  if (filters.macdSignal) filtered = filtered.filter((s) => s.macdSignal === filters.macdSignal);
  if (filters.bbPosition) filtered = filtered.filter((s) => s.bbPosition === filters.bbPosition);
  if (filters.volumeRatioMin != null) filtered = filtered.filter((s) => s.volumeRatio != null && s.volumeRatio >= filters.volumeRatioMin);
  if (filters.aboveSma50 === true) filtered = filtered.filter((s) => s.aboveSma50 === true);
  if (filters.belowSma50 === true) filtered = filtered.filter((s) => s.aboveSma50 === false);
  if (filters.aboveSma200 === true) filtered = filtered.filter((s) => s.aboveSma200 === true);
  if (filters.belowSma200 === true) filtered = filtered.filter((s) => s.aboveSma200 === false);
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
      else if (key === 'revenueGrowthYoyMin' && stock.revenueGrowthYoy != null && stock.revenueGrowthYoy >= val) passed = true;
      else if (key === 'profitGrowthYoyMin' && stock.profitGrowthYoy != null && stock.profitGrowthYoy >= val) passed = true;
      else if (key === 'dividendYieldMin' && stock.dividendYield >= val) passed = true;
      else if (key === 'near52wHigh' && stock.near52wHigh) passed = true;
      else if (key === 'near52wLow' && stock.near52wLow) passed = true;
      else if (Array.isArray(val) && val.length > 0) {
        const field = key === 'sectors' ? 'sector' : key === 'exchanges' ? 'exchange' : 'industry';
        if (val.includes(stock[field])) passed = true;
      }

      if (passed) {
        matches.push(key);
        score += Math.round(100 / activeKeys.length);
      }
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
// HEATMAP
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
      const topGainer = sortedStocks.reduce((prev, curr) => (curr.changePercent > (prev?.changePercent || -999) ? curr : prev), null);
      const topLoser = sortedStocks.reduce((prev, curr) => (curr.changePercent < (prev?.changePercent || 999) ? curr : prev), null);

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
// IPO — IndianAPI
// ============================================

app.get('/api/ipo', async (req, res) => {
  try {
    const exchangeFilter = (req.query.exchange || 'NSE').toUpperCase();
    const cacheKey = `ipo:calendar:${exchangeFilter}`;
    const cached = getCached(cacheKey, 600_000);
    if (cached) return res.json(cached);

    const data = await indianapi('/ipo');
    const rawIpos = data.ipo || data.ipoCalendar || data || [];
    const ipoList = Array.isArray(rawIpos) ? rawIpos : [];

    const ipos = ipoList.map((item, i) => {
      const status = (item.status || 'upcoming').toLowerCase();
      const mappedStatus = status === 'listed' ? 'listed'
        : status === 'open' ? 'open'
        : status === 'closed' ? 'closed'
        : status === 'withdrawn' ? 'cancelled'
        : 'upcoming';

      const priceStr = item.priceBand || item.price_band || item.price || '';
      let priceLow = 0;
      let priceHigh = 0;
      if (priceStr) {
        const parts = String(priceStr).split('-').map((s) => parseFloat(s.replace(/[^0-9.]/g, '')));
        if (parts.length >= 2) { priceLow = parts[0] || 0; priceHigh = parts[1] || 0; }
        else { priceLow = parts[0] || 0; priceHigh = parts[0] || 0; }
      }

      const exchange = String(item.exchange || item.exchangeType || '').includes('BSE') ? 'BSE' : 'NSE';

      return {
        id: item.id || `ipo-${i}-${item.symbol || i}`,
        name: item.name || item.companyName || 'Unknown',
        symbol: item.symbol || item.ticker || '',
        exchange,
        priceBandLow: priceLow,
        priceBandHigh: priceHigh,
        lotSize: parseNum(item.lotSize) || parseNum(item.lot_size) || 0,
        issueSize: parseNum(item.issueSize) || parseNum(item.issue_size) || 0,
        issueSizeUnit: 'Cr',
        openDate: item.biddingStarts || item.openDate ? new Date(item.biddingStarts || item.openDate).getTime() : Date.now(),
        closeDate: item.biddingEnds || item.closeDate ? new Date(item.biddingEnds || item.closeDate).getTime() : Date.now(),
        allotmentDate: item.allotmentDate ? new Date(item.allotmentDate).getTime() : Date.now(),
        listingDate: item.listingDate ? new Date(item.listingDate).getTime() : Date.now(),
        status: mappedStatus,
        gmp: parseNum(item.gmp) || parseNum(item.greyMarketPremium) || 0,
        subscription: parseNum(item.subscription) || 0,
        sector: item.sector || 'Other',
        companyDescription: item.companyDescription || item.about || item.name || '',
        minInvestment: priceHigh > 0 ? Math.round(priceHigh * (parseNum(item.lotSize) || 100)) : 0,
        maxInvestment: priceHigh > 0 ? Math.round(priceHigh * (parseNum(item.lotSize) || 100) * 10) : 0,
      };
    });

    const filtered = exchangeFilter === 'ALL'
      ? ipos
      : ipos.filter((ipo) => ipo.exchange === exchangeFilter);

    if (filtered.length > 0) setCache(cacheKey, filtered);
    res.json(filtered);
  } catch (err) {
    console.error('[API] ipo error:', err.message);
    res.status(200).json([]);
  }
});

// ============================================
// START
// ============================================

app.listen(PORT, () => {
  console.log(`IndiMarkets API server running on http://localhost:${PORT}`);
  console.log(`[Server] Data source: IndianAPI (${INDIANAPI_BASE})`);
  fetchScreenerData()
    .then((data) => console.log(`[Screener] Pre-warmed cache with ${data.length} stocks`))
    .catch((err) => console.error('[Screener] Pre-warm failed:', err.message));
});
