/**
 * Shared stock data for search suggestions and not-found pages
 * Will be replaced with API data
 */

export interface StockData {
  symbol: string;
  name: string;
  exchange: 'NSE' | 'BSE';
}

export const ALL_STOCKS: StockData[] = [
  // Dashboard stocks
  { symbol: 'ADANIENT', name: 'Adani Enterprises', exchange: 'NSE' },
  { symbol: 'BAJFINANCE', name: 'Bajaj Finance', exchange: 'NSE' },
  { symbol: 'TATASTEEL', name: 'Tata Steel', exchange: 'NSE' },
  { symbol: 'HCLTECH', name: 'HCL Technologies', exchange: 'NSE' },
  { symbol: 'TATAMOTORS', name: 'Tata Motors', exchange: 'NSE' },
  { symbol: 'WIPRO', name: 'Wipro', exchange: 'NSE' },
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel', exchange: 'NSE' },
  { symbol: 'TECHM', name: 'Tech Mahindra', exchange: 'NSE' },
  // Core stocks
  { symbol: 'RELIANCE', name: 'Reliance Industries', exchange: 'NSE' },
  { symbol: 'TCS', name: 'Tata Consultancy Services', exchange: 'NSE' },
  { symbol: 'HDFCBANK', name: 'HDFC Bank', exchange: 'NSE' },
  { symbol: 'INFY', name: 'Infosys', exchange: 'NSE' },
  { symbol: 'ICICIBANK', name: 'ICICI Bank', exchange: 'NSE' },
  { symbol: 'HINDUNILVR', name: 'Hindustan Unilever', exchange: 'NSE' },
  { symbol: 'ITC', name: 'ITC', exchange: 'NSE' },
  { symbol: 'SBIN', name: 'State Bank of India', exchange: 'NSE' },
  { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank', exchange: 'NSE' },
  { symbol: 'LT', name: 'Larsen & Toubro', exchange: 'NSE' },
  { symbol: 'AXISBANK', name: 'Axis Bank', exchange: 'NSE' },
  { symbol: 'SUNPHARMA', name: 'Sun Pharma', exchange: 'NSE' },
  // Search autocomplete stocks
  { symbol: 'NIFTY 50', name: 'Nifty 50 Index', exchange: 'NSE' },
  { symbol: 'NIFTY BANK', name: 'Nifty Bank Index', exchange: 'NSE' },
  { symbol: 'SENSEX', name: 'S&P BSE Sensex', exchange: 'BSE' },
  { symbol: 'NIFTY IT', name: 'Nifty IT Index', exchange: 'NSE' },
];

/**
 * Find similar stocks using fuzzy matching
 * Scores based on: exact substring match, prefix match, character sequence match
 */
export function findSimilarStocks(query: string, maxResults = 5): StockData[] {
  if (!query || query.length < 1) return [];

  const lowerQuery = query.toLowerCase();

  const scored = ALL_STOCKS.map((stock) => {
    const lowerSymbol = stock.symbol.toLowerCase();
    const lowerName = stock.name.toLowerCase();
    let score = 0;

    // Exact symbol match (highest priority)
    if (lowerSymbol === lowerQuery) score += 100;

    // Symbol starts with query
    if (lowerSymbol.startsWith(lowerQuery)) score += 50;

    // Symbol contains query
    if (lowerSymbol.includes(lowerQuery)) score += 30;

    // Name starts with query
    if (lowerName.startsWith(lowerQuery)) score += 25;

    // Name contains query
    if (lowerName.includes(lowerQuery)) score += 15;

    // Fuzzy: all query characters appear in symbol in order
    let qi = 0;
    for (let si = 0; si < lowerSymbol.length && qi < lowerQuery.length; si++) {
      if (lowerSymbol[si] === lowerQuery[qi]) qi++;
    }
    if (qi === lowerQuery.length) score += 10;

    // Fuzzy: all query characters appear in name in order
    qi = 0;
    for (let ni = 0; ni < lowerName.length && qi < lowerQuery.length; ni++) {
      if (lowerName[ni] === lowerQuery[qi]) qi++;
    }
    if (qi === lowerQuery.length) score += 5;

    return { stock, score };
  });

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxResults)
    .map((s) => s.stock);
}
