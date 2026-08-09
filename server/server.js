import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import YahooFinance from 'yahoo-finance2';
import { parseStringPromise } from 'xml2js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const yahooFinance = new YahooFinance({ suppressNotices: ['yahooSurvey'] });

// Simple in-memory cache to avoid hammering Yahoo
const cache = new Map();
function getCached(key, ttlMs = 60_000) {
  const entry = cache.get(key);
  if (entry && Date.now() - entry.ts < ttlMs) return entry.data;
  return null;
}
function setCache(key, data) {
  cache.set(key, { data, ts: Date.now() });
}

// Sequential fetch with delay to avoid rate limiting
async function fetchSequentially(items, delayMs = 200) {
  const results = [];
  for (const item of items) {
    try {
      results.push({ status: 'fulfilled', value: await item() });
    } catch (err) {
      results.push({ status: 'rejected', reason: err });
    }
    if (delayMs > 0) await new Promise((r) => setTimeout(r, delayMs));
  }
  return results;
}

// Global error handler — never crash the server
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

    const ticker = formatSymbol(symbol);
    const cacheKey = `quote:${ticker}`;
    const cached = getCached(cacheKey);
    if (cached) return res.json(cached);

    const result = await yahooFinance.quote(ticker);
    const formatted = formatQuote(result);
    setCache(cacheKey, formatted);
    res.json(formatted);
  } catch (err) {
    // Return 200 with empty object so frontend falls back to mock
    console.error('[API] quote error:', err.message);
    res.status(200).json({ error: err.message });
  }
});

// Batch quotes — fetch sequentially with delay to avoid rate limiting
app.get('/api/stock/quotes', async (req, res) => {
  try {
    const { symbols } = req.query;
    if (!symbols) return res.status(400).json({ error: 'symbols required' });

    const symbolList = String(symbols).split(',').map(formatSymbol);

    // Check cache first
    const cacheKey = `quotes:${symbolList.sort().join(',')}`;
    const cached = getCached(cacheKey, 60_000);
    if (cached) return res.json(cached);

    // Fetch sequentially with 150ms delay between requests
    const results = await fetchSequentially(
      symbolList.map((s) => () => yahooFinance.quote(s)),
      150
    );

    const quotes = results
      .filter((r) => r.status === 'fulfilled')
      .map((r) => formatQuote(r.value));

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

    const ticker = formatSymbol(symbol);
    const cacheKey = `history:${ticker}:${interval}:${range}`;
    const cached = getCached(cacheKey, 300_000); // 5 min cache for history
    if (cached) return res.json(cached);

    const period1 = getPeriod1(String(range || '1y'));
    const result = await yahooFinance.chart(ticker, {
      period1,
      interval: String(interval || '1d'),
    });

    const candles = result.quotes
      .filter((q) => q.open != null && q.high != null && q.low != null && q.close != null)
      .map((q) => ({
        time: q.date instanceof Date ? q.date.getTime() / 1000 : q.date,
        open: q.open,
        high: q.high,
        low: q.low,
        close: q.close,
        volume: q.volume,
      }));

    const data = { candles, meta: result.meta };
    setCache(cacheKey, data);
    res.json(data);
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

    const ticker = formatSymbol(symbol);
    const cacheKey = `fundamentals:${ticker}`;
    const cached = getCached(cacheKey, 600_000); // 10 min cache
    if (cached) return res.json(cached);

    const [quote, summary] = await Promise.all([
      yahooFinance.quote(ticker),
      yahooFinance.quoteSummary(ticker, {
        modules: ['defaultKeyStatistics', 'financialData', 'summaryDetail', 'assetProfile'],
      }),
    ]);

    const data = {
      symbol: quote.symbol,
      name: quote.shortName || quote.longName,
      sector: summary.assetProfile?.sector,
      industry: summary.assetProfile?.industry,
      description: summary.assetProfile?.longBusinessSummary,
      marketCap: quote.marketCap,
      pe: quote.trailingPE,
      pb: summary.summaryDetail?.priceToBook,
      roe: summary.defaultKeyStatistics?.returnOnEquity,
      roce: summary.defaultKeyStatistics?.returnOnCapital,
      dividendYield: summary.summaryDetail?.dividendYield,
      debtToEquity: summary.defaultKeyStatistics?.debtToEquity,
      eps: summary.defaultKeyStatistics?.trailingEps,
      bookValue: summary.defaultKeyStatistics?.bookValue,
      priceToSales: summary.defaultKeyStatistics?.priceToSalesTrailing12Months,
      pegRatio: summary.defaultKeyStatistics?.pegRatio,
      week52High: summary.summaryDetail?.fiftyTwoWeekHigh,
      week52Low: summary.summaryDetail?.fiftyTwoWeekLow,
      avgVolume: summary.summaryDetail?.averageVolume,
      beta: summary.summaryDetail?.beta,
      payoutRatio: summary.defaultKeyStatistics?.payoutRatio,
    };
    setCache(cacheKey, data);
    res.json(data);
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

    const result = await yahooFinance.search(String(q), { quotesCount: 10 });

    const results = result.quotes
      .filter((q) => q.exchange === 'NSI' || q.exchange === 'NSE')
      .map((q) => ({
        symbol: q.symbol,
        name: q.shortname || q.longname,
        exchange: 'NSE',
        type: q.quoteType,
      }));

    const data = results.length > 0
      ? results
      : result.quotes
          .filter((q) => q.exchange === 'NSI' || q.exchange === 'NSE')
          .slice(0, 10)
          .map((q) => ({
            symbol: q.symbol,
            name: q.shortname || q.longname,
            exchange: 'NSE',
            type: q.quoteType,
          }));

    setCache(cacheKey, data);
    res.json(data);
  } catch (err) {
    console.error('[API] search error:', err.message);
    res.status(200).json([]);
  }
});

// ============================================
// INDICES
// ============================================

const DEFAULT_INDICES = [
  { symbol: '^NSEI', name: 'NIFTY 50' },
  { symbol: '^BSESN', name: 'SENSEX' },
  { symbol: '^NSEBANK', name: 'NIFTY Bank' },
  { symbol: '^CNXIT', name: 'NIFTY IT' },
];

app.get('/api/indices', async (_req, res) => {
  try {
    const cacheKey = 'indices';
    const cached = getCached(cacheKey, 60_000);
    if (cached) return res.json(cached);

    // Fetch sequentially with delay
    const results = await fetchSequentially(
      DEFAULT_INDICES.map((idx) => async () => {
        const quote = await yahooFinance.quote(idx.symbol);
        return {
          symbol: idx.name,
          name: idx.name,
          ltp: quote.regularMarketPrice,
          change: quote.regularMarketChange,
          changePercent: quote.regularMarketChangePercent,
          high: quote.regularMarketDayHigh,
          low: quote.regularMarketDayLow,
          open: quote.regularMarketOpen,
          prevClose: quote.regularMarketPreviousClose,
          volume: quote.regularMarketVolume,
        };
      }),
      200
    );

    const indices = results
      .filter((r) => r.status === 'fulfilled')
      .map((r) => r.value);

    if (indices.length > 0) setCache(cacheKey, indices);
    res.json(indices);
  } catch (err) {
    console.error('[API] indices error:', err.message);
    res.status(200).json([]);
  }
});

// ============================================
// NEWS — Multi-source RSS aggregation
// ============================================

const RSS_FEEDS = [
  { name: 'CNBC-TV18', url: 'https://www.cnbctv18.com/commonfeeds/v1/cne/rss/market.xml', category: 'markets' },
  { name: 'Economic Times', url: 'https://economictimes.indiatimes.com/rssfeeds/13352306.cms', category: 'markets' },
  { name: 'LiveMint', url: 'https://www.livemint.com/rss/markets', category: 'markets' },
  { name: 'MoneyControl', url: 'https://www.moneycontrol.com/rss/mc_topnews.xml', category: 'markets' },
  { name: 'Business Standard', url: 'https://www.business-standard.com/rss/markets-702.rss', category: 'markets' },
  { name: 'NDTV Profit', url: 'https://feeds.feedburner.com/ndtvprofit-market', category: 'markets' },
];

async function fetchRSSFeed(feed) {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const res = await fetch(feed.url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/rss+xml, application/xml, text/xml',
      },
    });
    clearTimeout(timeout);

    if (!res.ok) return [];

    const xml = await res.text();
    const parsed = await parseStringPromise(xml, { explicitArray: false });

    const channel = parsed?.rss?.channel || parsed?.feed;
    if (!channel) return [];

    let items = channel.item || channel.entry || [];
    if (!Array.isArray(items)) items = [items];

    return items.slice(0, 15).map((item) => {
      // RSS 2.0 uses <title>, <description>, <link>, <pubDate>
      // Atom uses <title>, <summary>, <link rel="alternate" href="...">, <published>
      const title = typeof item.title === 'object' ? item.title._ : item.title || '';
      const description = item.description || item.summary || item['content:encoded'] || '';
      const link = typeof item.link === 'object'
        ? (item.link.$?.href || item.link.href || '')
        : (item.link || item.guid || '');
      const pubDate = item.pubDate || item.published || item['dc:date'] || '';

      // Strip HTML tags from description
      const cleanDesc = String(description).replace(/<[^>]+>/g, '').trim().slice(0, 300);

      // Extract image from media:content or enclosure
      let imageUrl = '';
      if (item['media:content']?.$?.url) {
        imageUrl = item['media:content'].$.url;
      } else if (item.enclosure?.$.url) {
        imageUrl = item.enclosure.$.url;
      } else {
        const imgMatch = String(description).match(/<img[^>]+src="([^"]+)"/);
        if (imgMatch) imageUrl = imgMatch[1];
      }

      const publishedAt = pubDate ? new Date(pubDate).getTime() : Date.now();

      return {
        title: title.trim(),
        description: cleanDesc,
        url: link,
        imageUrl,
        source: feed.name,
        publishedAt,
        category: feed.category,
      };
    }).filter((a) => a.title && a.url);
  } catch (err) {
    console.error(`[RSS] ${feed.name} fetch failed:`, err.message);
    return [];
  }
}

app.get('/api/news', async (_req, res) => {
  try {
    const cacheKey = 'news:rss';
    const cached = getCached(cacheKey, 300_000);
    if (cached) return res.json(cached);

    // Fetch all feeds in parallel
    const feedResults = await Promise.allSettled(
      RSS_FEEDS.map((feed) => fetchRSSFeed(feed))
    );

    let articles = [];
    for (const result of feedResults) {
      if (result.status === 'fulfilled') {
        articles.push(...result.value);
      }
    }

    // Deduplicate by similar titles (fuzzy match after stripping punctuation/case)
    const seen = new Set();
    articles = articles.filter((a) => {
      const key = a.title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 50);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    // Sort by date, newest first
    articles.sort((a, b) => b.publishedAt - a.publishedAt);

    // Normalize to frontend format
    const normalized = articles.map((a, i) => ({
      id: `rss-${i}-${Date.now()}`,
      title: a.title,
      description: a.description,
      content: '',
      url: a.url,
      imageUrl: a.imageUrl || undefined,
      source: a.source,
      publishedAt: a.publishedAt,
      category: a.category,
      symbols: extractSymbols(a.title + ' ' + a.description),
      sentiment: 'NEUTRAL',
      sentimentScore: 0,
      language: 'en',
    }));

    if (normalized.length > 0) setCache(cacheKey, normalized);
    res.json(normalized);
  } catch (err) {
    console.error('[API] news error:', err.message);
    res.status(200).json([]);
  }
});

// Extract stock symbols from text (NSE tickers are uppercase 2-10 chars)
function extractSymbols(text) {
  const matches = text.match(/\b[A-Z]{2,10}\b/g) || [];
  const known = ['RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'ICICIBANK', 'HINDUNILVR', 'ITC',
    'SBIN', 'BHARTIARTL', 'KOTAKBANK', 'LT', 'AXISBANK', 'WIPRO', 'ASIANPAINT',
    'MARUTI', 'HCLTECH', 'SUNPHARMA', 'TATAMOTORS', 'TATASTEEL', 'BAJFINANCE',
    'BAJAJFINSV', 'NTPC', 'POWERGRID', 'ONGC', 'TITAN', 'ULTRACEMCO', 'NESTLEIND',
    'TECHM', 'ADANIENT', 'ADANIPORTS', 'JSWSTEEL', 'TATACONSUM', 'HDFCLIFE',
    'SBILIFE', 'DIVISLAB', 'DRREDDY', 'CIPLA', 'BRITANNIA', 'EICHERMOT', 'HEROMOTOCO',
    'BAJAJ-AUTO', 'COALINDIA', 'GRASIM', 'HINDALCO', 'INDUSINDBK', 'BPCL', 'IOC',
    'CoalIndia', 'GAIL', 'NIFTY', 'SENSEX', 'NIFTY50'];
  return [...new Set(matches.filter((m) => known.includes(m)))].slice(0, 5);
}

// ============================================
// SCREENER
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
  const cached = getCached(cacheKey, 600_000); // 10 min cache
  if (cached) return cached;

  const symbols = SCREENER_UNIVERSE.map(formatSymbol);

  // Fetch quotes sequentially
  const quoteResults = await fetchSequentially(
    symbols.map((s) => () => yahooFinance.quote(s)),
    150
  );

  const quotes = {};
  for (const r of quoteResults) {
    if (r.status === 'fulfilled' && r.value) {
      const q = r.value;
      quotes[q.symbol] = {
        symbol: q.symbol?.replace('.NS', ''),
        name: q.shortName || q.longName || q.symbol?.replace('.NS', ''),
        exchange: q.exchange === 'NSI' || q.exchange === 'NSE' ? 'NSE' : 'BSE',
        ltp: q.regularMarketPrice,
        changePercent: q.regularMarketChangePercent,
        volume: q.regularMarketVolume,
        marketCap: q.marketCap,
        pe: q.trailingPE,
        pb: q.priceToBook,
        week52High: q.fiftyTwoWeekHigh,
        week52Low: q.fiftyTwoWeekLow,
        dividendYield: q.dividendYield,
        avgVolume: q.averageDailyVolume3Month || q.regularMarketVolume,
      };
    }
  }

  // Fetch fundamentals for stocks that have quotes
  const fetchedSymbols = Object.keys(quotes);
  const fundResults = await fetchSequentially(
    fetchedSymbols.map((s) => () =>
      yahooFinance.quoteSummary(`${s}.NS`, {
        modules: ['defaultKeyStatistics', 'financialData', 'summaryDetail', 'assetProfile'],
      })
    ),
    150
  );

  const fundamentals = {};
  for (let i = 0; i < fetchedSymbols.length; i++) {
    const r = fundResults[i];
    if (r.status === 'fulfilled' && r.value) {
      const f = r.value;
      fundamentals[fetchedSymbols[i]] = {
        sector: f.assetProfile?.sector || 'Unknown',
        industry: f.assetProfile?.industry || 'Unknown',
        roe: f.defaultKeyStatistics?.returnOnEquity != null
          ? f.defaultKeyStatistics.returnOnEquity * 100
          : null,
        roce: f.defaultKeyStatistics?.returnOnCapital != null
          ? f.defaultKeyStatistics.returnOnCapital * 100
          : null,
        debtEquity: f.defaultKeyStatistics?.debtToEquity != null
          ? f.defaultKeyStatistics.debtToEquity / 100
          : null,
        profitMargin: f.financialData?.profitMargins != null
          ? f.financialData.profitMargins * 100
          : null,
        operatingMargin: f.financialData?.operatingMargins != null
          ? f.financialData.operatingMargins * 100
          : null,
        revenueGrowthYoy: f.financialData?.revenueGrowth != null
          ? f.financialData.revenueGrowth * 100
          : null,
        profitGrowthYoy: f.financialData?.earningsGrowth != null
          ? f.financialData.earningsGrowth * 100
          : null,
        currentRatio: f.financialData?.currentRatio,
        interestCoverage: f.defaultKeyStatistics?.interestCoverage,
        payoutRatio: f.summaryDetail?.payoutRatio != null
          ? f.summaryDetail.payoutRatio * 100
          : null,
        ps: f.defaultKeyStatistics?.priceToSalesTrailing12Months,
        evEbitda: f.defaultKeyStatistics?.enterpriseToEbitda,
      };
    }
  }

  // Merge into ScreenerResult format
  const results = [];
  for (const sym of fetchedSymbols) {
    const q = quotes[sym];
    const f = fundamentals[sym] || {};
    if (!q || !q.ltp) continue;

    const fromHigh = q.week52High ? ((q.week52High - q.ltp) / q.week52High) * 100 : null;
    const fromLow = q.week52Low ? ((q.ltp - q.week52Low) / q.week52Low) * 100 : null;
    const volumeRatio = q.avgVolume && q.avgVolume > 0 ? q.volume / q.avgVolume : null;

    results.push({
      symbol: q.symbol,
      name: q.name,
      exchange: q.exchange,
      sector: f.sector || 'Unknown',
      industry: f.industry || 'Unknown',
      marketCap: q.marketCap ? Math.round(q.marketCap / 1e7) : 0, // Convert to crores
      ltp: q.ltp,
      changePercent: q.changePercent || 0,
      volume: q.volume || 0,
      pe: q.pe,
      pb: q.pb,
      roe: f.roe,
      roce: f.roce,
      debtEquity: f.debtEquity,
      revenueGrowthYoy: f.revenueGrowthYoy,
      profitGrowthYoy: f.profitGrowthYoy,
      dividendYield: q.dividendYield ? q.dividendYield * 100 : 0,
      rsi: null, // Not available from Yahoo Finance
      macdSignal: null,
      ps: f.ps,
      evEbitda: f.evEbitda,
      profitMargin: f.profitMargin,
      operatingMargin: f.operatingMargin,
      currentRatio: f.currentRatio,
      interestCoverage: f.interestCoverage,
      payoutRatio: f.payoutRatio,
      week52High: q.week52High,
      week52Low: q.week52Low,
      from52wHigh: fromHigh,
      from52wLow: fromLow,
      volumeRatio: volumeRatio,
      near52wHigh: fromHigh != null && fromHigh <= 5,
      near52wLow: fromLow != null && fromLow <= 5,
      aboveSma50: null, // Not computed from Yahoo
      aboveSma200: null,
      matches: [],
      score: 0,
    });
  }

  if (results.length > 0) setCache(cacheKey, results);
  return results;
}

function applyScreenerFilters(data, filters) {
  let filtered = data;

  // Market Cap (stored in crores)
  if (filters.marketCapMin != null) filtered = filtered.filter((s) => s.marketCap >= filters.marketCapMin);
  if (filters.marketCapMax != null) filtered = filtered.filter((s) => s.marketCap <= filters.marketCapMax);

  // Valuation
  if (filters.peMin != null) filtered = filtered.filter((s) => s.pe != null && s.pe >= filters.peMin);
  if (filters.peMax != null) filtered = filtered.filter((s) => s.pe != null && s.pe <= filters.peMax);
  if (filters.pbMin != null) filtered = filtered.filter((s) => s.pb != null && s.pb >= filters.pbMin);
  if (filters.pbMax != null) filtered = filtered.filter((s) => s.pb != null && s.pb <= filters.pbMax);
  if (filters.psMin != null) filtered = filtered.filter((s) => s.ps != null && s.ps >= filters.psMin);
  if (filters.psMax != null) filtered = filtered.filter((s) => s.ps != null && s.ps <= filters.psMax);
  if (filters.evEbitdaMin != null) filtered = filtered.filter((s) => s.evEbitda != null && s.evEbitda >= filters.evEbitdaMin);
  if (filters.evEbitdaMax != null) filtered = filtered.filter((s) => s.evEbitda != null && s.evEbitda <= filters.evEbitdaMax);

  // Profitability
  if (filters.roeMin != null) filtered = filtered.filter((s) => s.roe != null && s.roe >= filters.roeMin);
  if (filters.roeMax != null) filtered = filtered.filter((s) => s.roe != null && s.roe <= filters.roeMax);
  if (filters.roceMin != null) filtered = filtered.filter((s) => s.roce != null && s.roce >= filters.roceMin);
  if (filters.roceMax != null) filtered = filtered.filter((s) => s.roce != null && s.roce <= filters.roceMax);
  if (filters.profitMarginMin != null) filtered = filtered.filter((s) => s.profitMargin != null && s.profitMargin >= filters.profitMarginMin);
  if (filters.profitMarginMax != null) filtered = filtered.filter((s) => s.profitMargin != null && s.profitMargin <= filters.profitMarginMax);
  if (filters.operatingMarginMin != null) filtered = filtered.filter((s) => s.operatingMargin != null && s.operatingMargin >= filters.operatingMarginMin);
  if (filters.operatingMarginMax != null) filtered = filtered.filter((s) => s.operatingMargin != null && s.operatingMargin <= filters.operatingMarginMax);

  // Growth
  if (filters.revenueGrowthYoyMin != null) filtered = filtered.filter((s) => s.revenueGrowthYoy != null && s.revenueGrowthYoy >= filters.revenueGrowthYoyMin);
  if (filters.revenueGrowthYoyMax != null) filtered = filtered.filter((s) => s.revenueGrowthYoy != null && s.revenueGrowthYoy <= filters.revenueGrowthYoyMax);
  if (filters.profitGrowthYoyMin != null) filtered = filtered.filter((s) => s.profitGrowthYoy != null && s.profitGrowthYoy >= filters.profitGrowthYoyMin);
  if (filters.profitGrowthYoyMax != null) filtered = filtered.filter((s) => s.profitGrowthYoy != null && s.profitGrowthYoy <= filters.profitGrowthYoyMax);

  // Financial Health
  if (filters.debtEquityMin != null) filtered = filtered.filter((s) => s.debtEquity != null && s.debtEquity >= filters.debtEquityMin);
  if (filters.debtEquityMax != null) filtered = filtered.filter((s) => s.debtEquity != null && s.debtEquity <= filters.debtEquityMax);
  if (filters.currentRatioMin != null) filtered = filtered.filter((s) => s.currentRatio != null && s.currentRatio >= filters.currentRatioMin);
  if (filters.currentRatioMax != null) filtered = filtered.filter((s) => s.currentRatio != null && s.currentRatio <= filters.currentRatioMax);
  if (filters.interestCoverageMin != null) filtered = filtered.filter((s) => s.interestCoverage != null && s.interestCoverage >= filters.interestCoverageMin);

  // Dividends
  if (filters.dividendYieldMin != null) filtered = filtered.filter((s) => s.dividendYield >= filters.dividendYieldMin);
  if (filters.dividendYieldMax != null) filtered = filtered.filter((s) => s.dividendYield <= filters.dividendYieldMax);
  if (filters.payoutRatioMin != null) filtered = filtered.filter((s) => s.payoutRatio != null && s.payoutRatio >= filters.payoutRatioMin);
  if (filters.payoutRatioMax != null) filtered = filtered.filter((s) => s.payoutRatio != null && s.payoutRatio <= filters.payoutRatioMax);

  // 52-Week Range
  if (filters.near52wHigh) filtered = filtered.filter((s) => s.near52wHigh);
  if (filters.near52wLow) filtered = filtered.filter((s) => s.near52wLow);
  if (filters.from52wHighMin != null) filtered = filtered.filter((s) => s.from52wHigh != null && s.from52wHigh >= filters.from52wHighMin);
  if (filters.from52wHighMax != null) filtered = filtered.filter((s) => s.from52wHigh != null && s.from52wHigh <= filters.from52wHighMax);
  if (filters.from52wLowMin != null) filtered = filtered.filter((s) => s.from52wLow != null && s.from52wLow >= filters.from52wLowMin);
  if (filters.from52wLowMax != null) filtered = filtered.filter((s) => s.from52wLow != null && s.from52wLow <= filters.from52wLowMax);

  // Technical
  if (filters.macdSignal) filtered = filtered.filter((s) => s.macdSignal === filters.macdSignal);
  if (filters.bbPosition) filtered = filtered.filter((s) => s.bbPosition === filters.bbPosition);
  if (filters.volumeRatioMin != null) filtered = filtered.filter((s) => s.volumeRatio != null && s.volumeRatio >= filters.volumeRatioMin);
  if (filters.aboveSma50 === true) filtered = filtered.filter((s) => s.aboveSma50 === true);
  if (filters.belowSma50 === true) filtered = filtered.filter((s) => s.aboveSma50 === false);
  if (filters.aboveSma200 === true) filtered = filtered.filter((s) => s.aboveSma200 === true);
  if (filters.belowSma200 === true) filtered = filtered.filter((s) => s.aboveSma200 === false);

  // Classification
  if (filters.sectors && filters.sectors.length > 0) {
    filtered = filtered.filter((s) => filters.sectors.includes(s.sector));
  }
  if (filters.exchanges && filters.exchanges.length > 0) {
    filtered = filtered.filter((s) => filters.exchanges.includes(s.exchange));
  }
  if (filters.industries && filters.industries.length > 0) {
    filtered = filtered.filter((s) => filters.industries.includes(s.industry));
  }

  return filtered;
}

function scoreScreenerResults(results, filters) {
  const activeKeys = Object.keys(filters).filter(
    (k) => filters[k] != null && filters[k] !== '' && filters[k] !== false
      && !(Array.isArray(filters[k]) && filters[k].length === 0)
  );

  if (activeKeys.length === 0) {
    return results.map((s) => ({ ...s, score: 50, matches: [] }));
  }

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

    // Sort by score descending by default
    scored.sort((a, b) => b.score - a.score);

    res.json({
      results: scored,
      totalCount: scored.length,
      timestamp: Date.now(),
    });
  } catch (err) {
    console.error('[API] screener error:', err.message);
    res.status(500).json({ results: [], totalCount: 0, timestamp: Date.now(), error: err.message });
  }
});

// ============================================
// HEATMAP & IPO ENDPOINTS
// ============================================

app.get('/api/heatmap', async (_req, res) => {
  try {
    const cacheKey = 'heatmap:live';
    const cached = getCached(cacheKey, 300_000); // 5 min cache
    if (cached) return res.json(cached);

    const data = await fetchScreenerData();
    const sectorMap = new Map();

    for (const stock of data) {
      const sectorName = stock.sector && stock.sector !== 'Unknown' ? stock.sector : 'Other';
      if (!sectorMap.has(sectorName)) {
        sectorMap.set(sectorName, {
          name: sectorName,
          sector: sectorName,
          stocks: [],
          changePercentSum: 0,
          marketCapSum: 0,
          advanceCount: 0,
          declineCount: 0,
          unchangedCount: 0,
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
        name: sec.name,
        sector: sec.sector,
        changePercent: Number(avgChange.toFixed(2)),
        changePct: Number(avgChange.toFixed(2)),
        marketCap: sec.marketCapSum,
        stocksCount: sec.stocks.length,
        advanceCount: sec.advanceCount,
        declineCount: sec.declineCount,
        unchangedCount: sec.unchangedCount,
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

app.get('/api/ipo', async (req, res) => {
  try {
    const exchangeFilter = (req.query.exchange || 'NSE').toUpperCase();
    const cacheKey = `ipo:calendar:${exchangeFilter}`;
    const cached = getCached(cacheKey, 600_000);
    if (cached) return res.json(cached);

    const finnhubKey = process.env.IPO_API_KEY;
    if (!finnhubKey) {
      console.warn('[API] IPO_API_KEY not set in .env — returning empty IPO list');
      return res.json([]);
    }

    const today = new Date();
    const threeMonthsAgo = new Date(today.getTime() - 90 * 86400000);
    const sixMonthsAhead = new Date(today.getTime() + 180 * 86400000);

    const formatDate = (d) => d.toISOString().split('T')[0];

    const url = `https://finnhub.io/api/v1/calendar/ipo?from=${formatDate(threeMonthsAgo)}&to=${formatDate(sixMonthsAhead)}&token=${finnhubKey}`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (!response.ok) {
      console.error(`[API] Finnhub IPO error: HTTP ${response.status}`);
      return res.json([]);
    }

    const data = await response.json();
    const finnhubIpos = data.ipoCalendar || [];

    const now = Date.now();
    const ipos = finnhubIpos.map((item, i) => {
      const ipoDate = item.date ? new Date(item.date).getTime() : now;
      let status = 'upcoming';
      if (item.status === 'priced') status = 'listed';
      else if (item.status === 'withdrawn') status = 'cancelled';
      else if (item.status === 'filed') status = 'upcoming';
      else if (ipoDate <= now) status = 'listed';
      else status = 'upcoming';

      let priceLow = 0;
      let priceHigh = 0;
      if (item.price) {
        const priceStr = String(item.price);
        const parts = priceStr.split('-').map((s) => parseFloat(s.replace(/[^0-9.]/g, '')));
        if (parts.length >= 2) {
          priceLow = parts[0] || 0;
          priceHigh = parts[1] || 0;
        } else {
          priceLow = parts[0] || 0;
          priceHigh = parts[0] || 0;
        }
      }

      const issueSize = item.totalSharesValue ? Math.round(item.totalSharesValue / 1e7) : 0;

      const exchange = String(item.exchange || '').includes('NSE') ? 'NSE'
        : String(item.exchange || '').includes('BSE') ? 'BSE'
        : 'NSE';

      return {
        id: `finnhub-${i}-${item.symbol || i}`,
        name: item.name || 'Unknown',
        symbol: item.symbol || '',
        exchange,
        priceBandLow: priceLow,
        priceBandHigh: priceHigh,
        lotSize: 0,
        issueSize,
        issueSizeUnit: 'Cr',
        openDate: ipoDate,
        closeDate: ipoDate,
        allotmentDate: ipoDate,
        listingDate: ipoDate,
        status,
        gmp: 0,
        subscription: 0,
        sector: 'Other',
        companyDescription: `${item.name || ''} — ${item.exchange || 'N/A'}`,
        minInvestment: priceHigh > 0 ? Math.round(priceHigh * 100) : 0,
        maxInvestment: priceHigh > 0 ? Math.round(priceHigh * 100) : 0,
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
// HELPERS
// ============================================

function formatSymbol(symbol) {
  const s = symbol.toUpperCase();
  if (s.endsWith('.NS') || s.endsWith('.BO') || s.startsWith('^')) return s;
  if (s === 'NIFTY 50' || s === 'NIFTY50') return '^NSEI';
  if (s === 'SENSEX') return '^BSESN';
  if (s === 'NIFTY BANK' || s === 'NIFTYBANK') return '^NSEBANK';
  if (s === 'NIFTY IT' || s === 'NIFTYIT') return '^CNXIT';
  return `${s}.NS`;
}

function formatQuote(q) {
  return {
    symbol: q.symbol,
    name: q.shortName || q.longName,
    exchange: q.exchange === 'NSI' || q.exchange === 'NSE' ? 'NSE' : 'BSE',
    ltp: q.regularMarketPrice,
    change: q.regularMarketChange,
    changePercent: q.regularMarketChangePercent,
    open: q.regularMarketOpen,
    high: q.regularMarketDayHigh,
    low: q.regularMarketDayLow,
    prevClose: q.regularMarketPreviousClose,
    volume: q.regularMarketVolume,
    marketCap: q.marketCap,
    pe: q.trailingPE,
    pb: q.priceToBook,
    week52High: q.fiftyTwoWeekHigh,
    week52Low: q.fiftyTwoWeekLow,
    dividendYield: q.dividendYield,
    beta: q.beta,
  };
}

function getPeriod1(range) {
  const now = new Date();
  switch (range) {
    case '1d': return new Date(now.getTime() - 86400000);
    case '5d': return new Date(now.getTime() - 86400000 * 5);
    case '1mo': return new Date(now.getTime() - 86400000 * 30);
    case '3mo': return new Date(now.getTime() - 86400000 * 90);
    case '6mo': return new Date(now.getTime() - 86400000 * 180);
    case '1y': return new Date(now.getTime() - 86400000 * 365);
    case '2y': return new Date(now.getTime() - 86400000 * 730);
    case '5y': return new Date(now.getTime() - 86400000 * 1825);
    case 'max': return new Date('2000-01-01');
    default: return new Date(now.getTime() - 86400000 * 365);
  }
}

// ============================================
// START
// ============================================

app.listen(PORT, () => {
  console.log(`IndiMarkets API server running on http://localhost:${PORT}`);
  // Pre-warm screener cache in background so first request is fast
  fetchScreenerData()
    .then((data) => console.log(`[Screener] Pre-warmed cache with ${data.length} stocks`))
    .catch((err) => console.error('[Screener] Pre-warm failed:', err.message));
});
