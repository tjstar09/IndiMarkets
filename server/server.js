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
});
