/**
 * StockPage - Stock detail page
 * Full stock view with header, chart, fundamentals, and actions
 */

import { useParams } from 'react-router-dom';
import { StockHeader, StockChart, StockFundamentals, StockActions } from '@/components/stock';
import { useWatchlistStore } from '@/store/useWatchlistStore';
import type { Exchange } from '@/types/stock';

// Mock stock data - will be replaced with API data
const MOCK_STOCKS: Record<string, {
  name: string;
  exchange: Exchange;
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
  SUNPHARMA: {
    name: 'Sun Pharmaceutical Industries Ltd',
    exchange: 'NSE',
    ltp: 1654.20,
    change: 32.80,
    changePercent: 2.02,
    open: 1630.00,
    high: 1665.00,
    low: 1625.00,
    prevClose: 1621.40,
    volume: 5400000,
    marketCap: 398000,
    isin: 'INE044A01036',
  },
  RELIANCE: {
    name: 'Reliance Industries Ltd',
    exchange: 'NSE',
    ltp: 2847.50,
    change: 23.45,
    changePercent: 0.83,
    open: 2830.00,
    high: 2865.00,
    low: 2818.00,
    prevClose: 2824.05,
    volume: 12500000,
    marketCap: 1930000,
    isin: 'INE002A01018',
  },
  TCS: {
    name: 'Tata Consultancy Services Ltd',
    exchange: 'NSE',
    ltp: 3987.20,
    change: -12.30,
    changePercent: -0.31,
    open: 4005.00,
    high: 4018.00,
    low: 3975.00,
    prevClose: 3999.50,
    volume: 3200000,
    marketCap: 1450000,
    isin: 'INE467B01029',
  },
  HDFCBANK: {
    name: 'HDFC Bank Ltd',
    exchange: 'NSE',
    ltp: 1654.75,
    change: 8.90,
    changePercent: 0.54,
    open: 1648.00,
    high: 1662.00,
    low: 1642.00,
    prevClose: 1645.85,
    volume: 8900000,
    marketCap: 1260000,
    isin: 'INE040A01026',
  },
  INFY: {
    name: 'Infosys Ltd',
    exchange: 'NSE',
    ltp: 1456.30,
    change: -5.67,
    changePercent: -0.39,
    open: 1465.00,
    high: 1472.00,
    low: 1450.00,
    prevClose: 1461.97,
    volume: 11200000,
    marketCap: 605000,
    isin: 'INE009A01021',
  },
};

export function StockPage() {
  const { symbol } = useParams<{ symbol: string }>();
  const stockSymbol = symbol?.toUpperCase() || '';

  // Get mock data or fallback
  const stock = MOCK_STOCKS[stockSymbol] || {
    name: `${stockSymbol} Ltd`,
    exchange: 'NSE' as Exchange,
    ltp: 0,
    change: 0,
    changePercent: 0,
    open: 0,
    high: 0,
    low: 0,
    prevClose: 0,
    volume: 0,
    marketCap: 0,
    isin: '',
  };

  // Check if favorited
  const { favorites, toggleFavorite } = useWatchlistStore();
  const isFavorited = favorites.some(
    (f) => f.symbol === stockSymbol && f.exchange === stock.exchange
  );

  const handleToggleWatchlist = () => {
    toggleFavorite(stockSymbol, stock.exchange, stock.name);
  };

  const hasData = stock.ltp > 0;

  return (
    <div className="min-h-screen">
      {/* Stock Header */}
      <StockHeader
        symbol={stockSymbol}
        name={stock.name}
        exchange={stock.exchange}
        ltp={stock.ltp}
        change={stock.change}
        changePercent={stock.changePercent}
        open={stock.open}
        high={stock.high}
        low={stock.low}
        prevClose={stock.prevClose}
        volume={stock.volume}
        marketCap={stock.marketCap}
        isin={stock.isin}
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
      {hasData && (
        <StockChart
          symbol={stockSymbol}
          height={420}
        />
      )}

      {/* Fundamentals */}
      <StockFundamentals symbol={stockSymbol} />
    </div>
  );
}
