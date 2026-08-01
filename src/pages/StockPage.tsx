/**
 * StockPage - Stock detail page
 * Full stock view with header, chart, fundamentals, and actions
 */

import { useParams } from 'react-router-dom';
import { StockHeader, StockChart, StockFundamentals, StockActions, StockNotFound } from '@/components/stock';
import { useWatchlistStore } from '@/store/useWatchlistStore';
import { useStockQuote, useStockHistory, useStockFundamentals } from '@/services/hooks';

// Mock stock data - used as fallback when API is unavailable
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
  RELIANCE: { name: 'Reliance Industries Ltd', exchange: 'NSE', ltp: 2847.50, change: 23.45, changePercent: 0.83, open: 2830, high: 2865, low: 2818, prevClose: 2824.05, volume: 12500000, marketCap: 1930000, isin: 'INE002A01018' },
  TCS: { name: 'Tata Consultancy Services Ltd', exchange: 'NSE', ltp: 3987.20, change: -12.30, changePercent: -0.31, open: 4005, high: 4018, low: 3975, prevClose: 3999.50, volume: 3200000, marketCap: 1450000, isin: 'INE467B01029' },
  INFY: { name: 'Infosys Ltd', exchange: 'NSE', ltp: 1456.30, change: -5.67, changePercent: -0.39, open: 1465, high: 1472, low: 1450, prevClose: 1461.97, volume: 11200000, marketCap: 605000, isin: 'INE009A01021' },
  HDFCBANK: { name: 'HDFC Bank Ltd', exchange: 'NSE', ltp: 1654.75, change: 8.90, changePercent: 0.54, open: 1648, high: 1662, low: 1642, prevClose: 1645.85, volume: 8900000, marketCap: 1260000, isin: 'INE040A01026' },
  ICICIBANK: { name: 'ICICI Bank Ltd', exchange: 'NSE', ltp: 1089.45, change: 15.20, changePercent: 1.42, open: 1078, high: 1095, low: 1072, prevClose: 1074.25, volume: 14300000, marketCap: 768000, isin: 'INE090A01021' },
  HINDUNILVR: { name: 'Hindustan Unilever Ltd', exchange: 'NSE', ltp: 2567.80, change: -8.45, changePercent: -0.33, open: 2580, high: 2590, low: 2555, prevClose: 2576.25, volume: 3400000, marketCap: 603000, isin: 'INE030A01027' },
  ITC: { name: 'ITC Ltd', exchange: 'NSE', ltp: 445.60, change: -2.15, changePercent: -0.48, open: 448, high: 450, low: 443, prevClose: 447.75, volume: 15600000, marketCap: 556000, isin: 'INE154A01025' },
  SBIN: { name: 'State Bank of India', exchange: 'NSE', ltp: 789.30, change: -3.20, changePercent: -0.40, open: 793, high: 796, low: 785, prevClose: 792.50, volume: 18200000, marketCap: 706000, isin: 'INE062A01020' },
  BHARTIARTL: { name: 'Bharti Airtel Ltd', exchange: 'NSE', ltp: 1567.90, change: 25.60, changePercent: 1.66, open: 1550, high: 1575, low: 1545, prevClose: 1542.30, volume: 7800000, marketCap: 936000, isin: 'INE398D01026' },
  KOTAKBANK: { name: 'Kotak Mahindra Bank Ltd', exchange: 'NSE', ltp: 1789.20, change: 5.60, changePercent: 0.31, open: 1785, high: 1798, low: 1775, prevClose: 1783.60, volume: 6100000, marketCap: 356000, isin: 'INE237A01028' },
  WIPRO: { name: 'Wipro Ltd', exchange: 'NSE', ltp: 567.40, change: 10.25, changePercent: 1.84, open: 560, high: 572, low: 558, prevClose: 557.15, volume: 9200000, marketCap: 297000, isin: 'INE075A01022' },
  TATAMOTORS: { name: 'Tata Motors Ltd', exchange: 'NSE', ltp: 987.60, change: 21.45, changePercent: 2.22, open: 970, high: 995, low: 968, prevClose: 966.15, volume: 18900000, marketCap: 363000, isin: 'INE155A01022' },
  BAJFINANCE: { name: 'Bajaj Finance Ltd', exchange: 'NSE', ltp: 7890.45, change: 234.60, changePercent: 3.07, open: 7700, high: 7920, low: 7680, prevClose: 7655.85, volume: 8900000, marketCap: 488000, isin: 'INE296A01024' },
  TATASTEEL: { name: 'Tata Steel Ltd', exchange: 'NSE', ltp: 167.85, change: 4.70, changePercent: 2.88, open: 164, high: 169.50, low: 163.20, prevClose: 163.15, volume: 25600000, marketCap: 204000, isin: 'INE081A01020' },
  HCLTECH: { name: 'HCL Technologies Ltd', exchange: 'NSE', ltp: 1789.30, change: 42.15, changePercent: 2.41, open: 1755, high: 1798, low: 1750, prevClose: 1747.15, volume: 6700000, marketCap: 486000, isin: 'INE860A01027' },
  SUNPHARMA: { name: 'Sun Pharmaceutical Industries Ltd', exchange: 'NSE', ltp: 1654.20, change: 32.80, changePercent: 2.02, open: 1630, high: 1665, low: 1625, prevClose: 1621.40, volume: 5400000, marketCap: 398000, isin: 'INE044A01036' },
  ADANIENT: { name: 'Adani Enterprises Ltd', exchange: 'NSE', ltp: 3245.80, change: 156.30, changePercent: 5.06, open: 3120, high: 3280, low: 3100, prevClose: 3089.50, volume: 12500000, marketCap: 370000, isin: 'INE423A01024' },
  LT: { name: 'Larsen & Toubro Ltd', exchange: 'NSE', ltp: 3456.70, change: -12.80, changePercent: -0.37, open: 3475, high: 3490, low: 3440, prevClose: 3469.50, volume: 2800000, marketCap: 476000, isin: 'INE018A01030' },
  AXISBANK: { name: 'Axis Bank Ltd', exchange: 'NSE', ltp: 1123.40, change: 7.25, changePercent: 0.65, open: 1118, high: 1130, low: 1112, prevClose: 1116.15, volume: 9800000, marketCap: 348000, isin: 'INE238A01034' },
  TECHM: { name: 'Tech Mahindra Ltd', exchange: 'NSE', ltp: 1432.75, change: 18.90, changePercent: 1.34, open: 1418, high: 1440, low: 1415, prevClose: 1413.85, volume: 4500000, marketCap: 349000, isin: 'INE669C01036' },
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

  // If no API data AND no mock data, show not found
  if (!stockData && !quoteLoading) {
    return <StockNotFound symbol={stockSymbol} />;
  }

  // Show loading only if we have no data at all yet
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

  // Should never reach here, but safety net
  if (!stockData) {
    return <StockNotFound symbol={stockSymbol} />;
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
