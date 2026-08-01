import express from 'express';
import cors from 'cors';
import yahooFinance from 'yahoo-finance2';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Suppress yahoo-finance2 validation logs
yahooFinance.suppressNotices(['yahooSurvey']);

// ============================================
// QUOTE ENDPOINTS
// ============================================

// Single quote
app.get('/api/stock/quote', async (req, res) => {
  try {
    const { symbol } = req.query;
    if (!symbol) return res.status(400).json({ error: 'symbol required' });

    const ticker = formatSymbol(symbol);
    const result = await yahooFinance.quote(ticker);
    res.json(formatQuote(result));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Batch quotes
app.get('/api/stock/quotes', async (req, res) => {
  try {
    const { symbols } = req.query;
    if (!symbols) return res.status(400).json({ error: 'symbols required' });

    const symbolList = (symbols as string).split(',').map(formatSymbol);
    const results = await Promise.allSettled(
      symbolList.map((s) => yahooFinance.quote(s))
    );

    const quotes = results
      .filter((r) => r.status === 'fulfilled')
      .map((r) => formatQuote(r.value));

    res.json(quotes);
  } catch (err) {
    res.status(500).json({ error: err.message });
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
    const period1 = getPeriod1(range as string);

    const result = await yahooFinance.chart(ticker, {
      period1,
      interval: interval as string,
    });

    const candles = result.quotes.map((q) => ({
      time: q.date instanceof Date ? q.date.getTime() / 1000 : q.date,
      open: q.open,
      high: q.high,
      low: q.low,
      close: q.close,
      volume: q.volume,
    }));

    res.json({ candles, meta: result.meta });
  } catch (err) {
    res.status(500).json({ error: err.message });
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
    const [quote, summary] = await Promise.all([
      yahooFinance.quote(ticker),
      yahooFinance.quoteSummary(ticker, {
        modules: ['defaultKeyStatistics', 'financialData', 'summaryDetail', 'assetProfile'],
      }),
    ]);

    res.json({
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
      revenue: summary.financialTotalRevenue?.totalRevenue,
      profit: summary.financialTotalRevenue?.netIncomeToCommon,
      eps: summary.defaultKeyStatistics?.trailingEps,
      bookValue: summary.defaultKeyStatistics?.bookValue,
      priceToSales: summary.defaultKeyStatistics?.priceToSalesTrailing12Months,
      enterpriseValue: summary.defaultKeyStatistics?.enterpriseValue,
      pegRatio: summary.defaultKeyStatistics?.pegRatio,
      week52High: summary.summaryDetail?.fiftyTwoWeekHigh,
      week52Low: summary.summaryDetail?.fiftyTwoWeekLow,
      avgVolume: summary.summaryDetail?.averageVolume,
      beta: summary.summaryDetail?.beta,
      exDividendDate: summary.summaryDetail?.exDividendDate,
      payoutRatio: summary.defaultKeyStatistics?.payoutRatio,
      freeCashflow: summary.financialData?.freeCashflow,
      operatingCashflow: summary.financialData?.operatingCashflow,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// SEARCH
// ============================================

app.get('/api/stock/search', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ error: 'q required' });

    const result = await yahooFinance.search(q as string, { quotesCount: 10 });

    const results = result.quotes
      .filter((q) => q.exchange === 'NSI' || q.exchange === 'BSE' || q.exchange === 'NSE')
      .map((q) => ({
        symbol: q.symbol,
        name: q.shortname || q.longname,
        exchange: q.exchange === 'NSI' || q.exchange === 'NSE' ? 'NSE' : 'BSE',
        type: q.quoteType,
      }));

    // If no Indian results, return all
    if (results.length === 0) {
      const all = result.quotes.slice(0, 10).map((q) => ({
        symbol: q.symbol,
        name: q.shortname || q.longname,
        exchange: q.exchange,
        type: q.quoteType,
      }));
      return res.json(all);
    }

    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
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
    const results = await Promise.allSettled(
      DEFAULT_INDICES.map(async (idx) => {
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
      })
    );

    const indices = results
      .filter((r) => r.status === 'fulfilled')
      .map((r) => r.value);

    res.json(indices);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// NEWS (via Yahoo Finance trending)
// ============================================

app.get('/api/news', async (_req, res) => {
  try {
    const result = await yahooFinance.search('Indian stock market', {
      newsCount: 20,
      quotesCount: 0,
    });

    const articles = (result.news || []).map((n, i) => ({
      id: String(i),
      title: n.title,
      description: n.summary || '',
      content: '',
      url: n.link,
      imageUrl: n.thumbnail?.resolutions?.[0]?.url,
      source: n.publisher,
      publishedAt: n.providerPublishTime instanceof Date
        ? n.providerPublishTime.getTime()
        : n.providerPublishTime * 1000,
      category: 'markets',
      symbols: [],
      sentiment: 'NEUTRAL',
      sentimentScore: 0,
      language: 'en',
    }));

    res.json(articles);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================
// HELPERS
// ============================================

function formatSymbol(symbol: string): string {
  const s = symbol.toUpperCase();
  // Already has suffix or prefix
  if (s.endsWith('.NS') || s.endsWith('.BO') || s.startsWith('^')) return s;
  // Common indices
  if (s === 'NIFTY 50' || s === 'NIFTY50') return '^NSEI';
  if (s === 'SENSEX') return '^BSESN';
  if (s === 'NIFTY BANK' || s === 'NIFTYBANK') return '^NSEBANK';
  if (s === 'NIFTY IT' || s === 'NIFTYIT') return '^CNXIT';
  // Default to NSE
  return `${s}.NS`;
}

function formatQuote(q: Record<string, unknown>) {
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

function getPeriod1(range: string): Date {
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
