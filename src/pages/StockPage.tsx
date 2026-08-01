/**
 * StockPage - Stock detail page
 * Full stock view with header, chart, fundamentals, and actions
 */

import { useParams } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { StockHeader, StockChart, StockFundamentals, StockActions, StockNotFound } from '@/components/stock';
import { useWatchlistStore } from '@/store/useWatchlistStore';
import { useStockQuote, useStockHistory, useStockFundamentals } from '@/services/hooks';

// Comprehensive mock data - covers all stocks shown on dashboard + common stocks
const MOCK_STOCKS: Record<string, {
  name: string;
  exchange: string;
  ltp: number;
  change: number;
  changePercent: number;
  open: number;
  high: number;
  low: number;
  prevClose: number;
  volume: number;
  marketCap: number;
  isin: string;
}> = {
  // Top Gainers stocks
  ADANIENT: { name: 'Adani Enterprises Ltd', exchange: 'NSE', ltp: 3245.80, change: 156.30, changePercent: 5.06, open: 3120, high: 3280, low: 3100, prevClose: 3089.50, volume: 12500000, marketCap: 370000, isin: 'INE423A01024' },
  BAJFINANCE: { name: 'Bajaj Finance Ltd', exchange: 'NSE', ltp: 7890.45, change: 234.60, changePercent: 3.07, open: 7700, high: 7920, low: 7680, prevClose: 7655.85, volume: 8900000, marketCap: 488000, isin: 'INE296A01024' },
  TATASTEEL: { name: 'Tata Steel Ltd', exchange: 'NSE', ltp: 167.85, change: 4.70, changePercent: 2.88, open: 164, high: 169.50, low: 163.20, prevClose: 163.15, volume: 25600000, marketCap: 204000, isin: 'INE081A01020' },
  HCLTECH: { name: 'HCL Technologies Ltd', exchange: 'NSE', ltp: 1789.30, change: 42.15, changePercent: 2.41, open: 1755, high: 1798, low: 1750, prevClose: 1747.15, volume: 6700000, marketCap: 486000, isin: 'INE860A01027' },
  TATAMOTORS: { name: 'Tata Motors Ltd', exchange: 'NSE', ltp: 987.60, change: 21.45, changePercent: 2.22, open: 970, high: 995, low: 968, prevClose: 966.15, volume: 18900000, marketCap: 363000, isin: 'INE155A01022' },
  SUNPHARMA: { name: 'Sun Pharmaceutical Industries Ltd', exchange: 'NSE', ltp: 1654.20, change: 32.80, changePercent: 2.02, open: 1630, high: 1665, low: 1625, prevClose: 1621.40, volume: 5400000, marketCap: 398000, isin: 'INE044A01036' },
  WIPRO: { name: 'Wipro Ltd', exchange: 'NSE', ltp: 567.40, change: 10.25, changePercent: 1.84, open: 560, high: 572, low: 558, prevClose: 557.15, volume: 9200000, marketCap: 297000, isin: 'INE075A01022' },
  BHARTIARTL: { name: 'Bharti Airtel Ltd', exchange: 'NSE', ltp: 1567.90, change: 25.60, changePercent: 1.66, open: 1550, high: 1575, low: 1545, prevClose: 1542.30, volume: 7800000, marketCap: 936000, isin: 'INE398D01026' },
  INFY: { name: 'Infosys Ltd', exchange: 'NSE', ltp: 1876.50, change: 28.40, changePercent: 1.54, open: 1855, high: 1885, low: 1850, prevClose: 1848.10, volume: 11200000, marketCap: 605000, isin: 'INE009A01021' },
  TECHM: { name: 'Tech Mahindra Ltd', exchange: 'NSE', ltp: 1432.75, change: 18.90, changePercent: 1.34, open: 1418, high: 1440, low: 1415, prevClose: 1413.85, volume: 4500000, marketCap: 349000, isin: 'INE669C01036' },
  // Top Losers stocks
  ADANIPORTS: { name: 'Adani Ports & SEZ Ltd', exchange: 'NSE', ltp: 1123.45, change: -78.90, changePercent: -6.56, open: 1200, high: 1210, low: 1118, prevClose: 1202.35, volume: 15600000, marketCap: 243000, isin: 'INE742F01041' },
  ULTRACEMCO: { name: 'UltraTech Cement Ltd', exchange: 'NSE', ltp: 9876.30, change: -456.20, changePercent: -4.42, open: 10350, high: 10400, low: 9850, prevClose: 10332.50, volume: 2300000, marketCap: 284000, isin: 'INE481G01011' },
  NTPC: { name: 'NTPC Ltd', exchange: 'NSE', ltp: 345.60, change: -12.80, changePercent: -3.58, open: 360, high: 362, low: 343, prevClose: 358.40, volume: 22100000, marketCap: 335000, isin: 'INE733E01010' },
  POWERGRID: { name: 'Power Grid Corp of India Ltd', exchange: 'NSE', ltp: 278.90, change: -8.45, changePercent: -2.95, open: 288, high: 290, low: 277, prevClose: 287.35, volume: 16800000, marketCap: 258000, isin: 'INE752E01010' },
  ONGC: { name: 'Oil & Natural Gas Corp Ltd', exchange: 'NSE', ltp: 234.15, change: -6.30, changePercent: -2.62, open: 240, high: 242, low: 232, prevClose: 240.45, volume: 19500000, marketCap: 294000, isin: 'INE213A01029' },
  COALINDIA: { name: 'Coal India Ltd', exchange: 'NSE', ltp: 456.70, change: -11.20, changePercent: -2.39, open: 468, high: 470, low: 454, prevClose: 467.90, volume: 12400000, marketCap: 282000, isin: 'INE522F01014' },
  DRREDDY: { name: "Dr. Reddy's Laboratories Ltd", exchange: 'NSE', ltp: 5678.90, change: -123.40, changePercent: -2.13, open: 5800, high: 5820, low: 5660, prevClose: 5802.30, volume: 1800000, marketCap: 94600, isin: 'INE089A01023' },
  CIPLA: { name: 'Cipla Ltd', exchange: 'NSE', ltp: 1456.30, change: -28.70, changePercent: -1.93, open: 1485, high: 1490, low: 1450, prevClose: 1485.00, volume: 3900000, marketCap: 118000, isin: 'INE059B01026' },
  APOLLOHOSP: { name: 'Apollo Hospitals Enterprise Ltd', exchange: 'NSE', ltp: 6234.50, change: -112.80, changePercent: -1.78, open: 6350, high: 6370, low: 6220, prevClose: 6347.30, volume: 1200000, marketCap: 89500, isin: 'INE012A01023' },
  BRITANNIA: { name: 'Britannia Industries Ltd', exchange: 'NSE', ltp: 5123.40, change: -89.60, changePercent: -1.72, open: 5220, high: 5230, low: 5110, prevClose: 5213.00, volume: 900000, marketCap: 123000, isin: 'INE216A01022' },
  // Core stocks
  RELIANCE: { name: 'Reliance Industries Ltd', exchange: 'NSE', ltp: 2847.50, change: 23.45, changePercent: 0.83, open: 2830, high: 2865, low: 2818, prevClose: 2824.05, volume: 12500000, marketCap: 1930000, isin: 'INE002A01018' },
  TCS: { name: 'Tata Consultancy Services Ltd', exchange: 'NSE', ltp: 3987.20, change: -12.30, changePercent: -0.31, open: 4005, high: 4018, low: 3975, prevClose: 3999.50, volume: 3200000, marketCap: 1450000, isin: 'INE467B01029' },
  HDFCBANK: { name: 'HDFC Bank Ltd', exchange: 'NSE', ltp: 1654.75, change: 8.90, changePercent: 0.54, open: 1648, high: 1662, low: 1642, prevClose: 1645.85, volume: 8900000, marketCap: 1260000, isin: 'INE040A01026' },
  ICICIBANK: { name: 'ICICI Bank Ltd', exchange: 'NSE', ltp: 1089.45, change: 15.20, changePercent: 1.42, open: 1078, high: 1095, low: 1072, prevClose: 1074.25, volume: 14300000, marketCap: 768000, isin: 'INE090A01021' },
  HINDUNILVR: { name: 'Hindustan Unilever Ltd', exchange: 'NSE', ltp: 2567.80, change: -8.45, changePercent: -0.33, open: 2580, high: 2590, low: 2555, prevClose: 2576.25, volume: 3400000, marketCap: 603000, isin: 'INE030A01027' },
  ITC: { name: 'ITC Ltd', exchange: 'NSE', ltp: 445.60, change: -2.15, changePercent: -0.48, open: 448, high: 450, low: 443, prevClose: 447.75, volume: 15600000, marketCap: 556000, isin: 'INE154A01025' },
  SBIN: { name: 'State Bank of India', exchange: 'NSE', ltp: 789.30, change: -3.20, changePercent: -0.40, open: 793, high: 796, low: 785, prevClose: 792.50, volume: 18200000, marketCap: 706000, isin: 'INE062A01020' },
  KOTAKBANK: { name: 'Kotak Mahindra Bank Ltd', exchange: 'NSE', ltp: 1789.20, change: 5.60, changePercent: 0.31, open: 1785, high: 1798, low: 1775, prevClose: 1783.60, volume: 6100000, marketCap: 356000, isin: 'INE237A01028' },
  LT: { name: 'Larsen & Toubro Ltd', exchange: 'NSE', ltp: 3456.70, change: -12.80, changePercent: -0.37, open: 3475, high: 3490, low: 3440, prevClose: 3469.50, volume: 2800000, marketCap: 476000, isin: 'INE018A01030' },
  AXISBANK: { name: 'Axis Bank Ltd', exchange: 'NSE', ltp: 1123.40, change: 7.25, changePercent: 0.65, open: 1118, high: 1130, low: 1112, prevClose: 1116.15, volume: 9800000, marketCap: 348000, isin: 'INE238A01034' },
};

export function StockPage() {
  const { symbol } = useParams<{ symbol: string }>();
  const stockSymbol = symbol?.toUpperCase() || '';

  const { data: quote, isLoading: quoteLoading } = useStockQuote(stockSymbol, !!stockSymbol);
  const { data: history } = useStockHistory(stockSymbol, '1d', '1y', !!stockSymbol);
  const { data: fundamentals } = useStockFundamentals(stockSymbol, !!stockSymbol);

  const { favorites, toggleFavorite } = useWatchlistStore();
  const isFavorited = favorites.some(
    (f) => f.symbol === stockSymbol && f.exchange === (quote?.exchange || 'NSE')
  );

  if (!stockSymbol) {
    return <StockNotFound symbol={stockSymbol} />;
  }

  // Use API data if available, otherwise fall back to mock
  const mockStock = MOCK_STOCKS[stockSymbol];
  const stockData = quote ? {
    name: quote.name,
    exchange: quote.exchange,
    ltp: quote.ltp,
    change: quote.change,
    changePercent: quote.changePercent,
    open: quote.open,
    high: quote.high,
    low: quote.low,
    prevClose: quote.prevClose,
    volume: quote.volume,
    marketCap: quote.marketCap,
  } : mockStock ? {
    name: mockStock.name,
    exchange: mockStock.exchange,
    ltp: mockStock.ltp,
    change: mockStock.change,
    changePercent: mockStock.changePercent,
    open: mockStock.open,
    high: mockStock.high,
    low: mockStock.low,
    prevClose: mockStock.prevClose,
    volume: mockStock.volume,
    marketCap: mockStock.marketCap,
  } : null;

  // Still loading from API - show spinner
  if (quoteLoading && !stockData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-sm text-muted-foreground">Loading {stockSymbol}...</p>
        </div>
      </div>
    );
  }

  // No data from API or mock - show "data unavailable" instead of "not found"
  if (!stockData) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center space-y-4">
          <div className="text-6xl font-bold text-muted-foreground/20">{stockSymbol}</div>
          <h2 className="text-xl font-bold text-foreground">Stock data unavailable</h2>
          <p className="text-sm text-muted-foreground max-w-md">
            We don't have data for <span className="font-mono font-medium">{stockSymbol}</span> yet.
            The backend server may be offline or this stock isn't in our database.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Link
              to="/"
              className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              <Home size={14} /> Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleToggleWatchlist = () => {
    toggleFavorite(stockSymbol, stockData.exchange as 'NSE' | 'BSE', stockData.name);
  };

  // Convert API chart data to the format StockChart expects
  const chartData = history?.candles?.map((c) => ({
    time: c.time,
    open: c.open,
    high: c.high,
    low: c.low,
    close: c.close,
    volume: c.volume,
  }));

  // Map API fundamentals to StockFundamentals format
  const fundamentalsData = fundamentals ? {
    peRatio: fundamentals.pe,
    pbRatio: fundamentals.pb,
    roe: fundamentals.roe,
    roce: fundamentals.roce,
    debtToEquity: fundamentals.debtToEquity,
    eps: fundamentals.eps,
    bookValuePerShare: fundamentals.bookValue,
    dividendYield: fundamentals.dividendYield,
    high52Week: fundamentals.week52High,
    low52Week: fundamentals.week52Low,
    beta: fundamentals.beta,
    avgVolume: fundamentals.avgVolume,
    pegRatio: fundamentals.pegRatio,
    psRatio: fundamentals.priceToSales,
  } : undefined;

  return (
    <div className="min-h-screen">
      {/* Stock Header */}
      <StockHeader
        symbol={stockSymbol}
        name={stockData.name}
        exchange={stockData.exchange as 'NSE' | 'BSE'}
        ltp={stockData.ltp}
        change={stockData.change}
        changePercent={stockData.changePercent}
        open={stockData.open}
        high={stockData.high}
        low={stockData.low}
        prevClose={stockData.prevClose}
        volume={stockData.volume}
        marketCap={stockData.marketCap}
        onAddToWatchlist={handleToggleWatchlist}
        isFavorited={isFavorited}
      />

      {/* Action Buttons */}
      <StockActions
        symbol={stockSymbol}
        isFavorited={isFavorited}
        onAddToWatchlist={handleToggleWatchlist}
      />

      {/* Chart */}
      <StockChart
        symbol={stockSymbol}
        data={chartData}
        height={420}
      />

      {/* Fundamentals */}
      <StockFundamentals symbol={stockSymbol} fundamentals={fundamentalsData} />
    </div>
  );
}
