/**
 * StockPage - Stock detail page
 * Full stock view with header, chart, fundamentals, and actions
 */

import { useParams, Link } from 'react-router-dom';
import { Home, RefreshCw } from 'lucide-react';
import { StockHeader, StockChart, StockFundamentals, StockActions, StockNotFound } from '@/components/stock';
import { useWatchlistStore } from '@/store/useWatchlistStore';
import { useStockQuote, useStockHistory, useStockFundamentals } from '@/services/hooks';

export function StockPage() {
  const { symbol } = useParams<{ symbol: string }>();
  const stockSymbol = symbol?.toUpperCase() || '';

  const { data: quote, isLoading: quoteLoading, error: quoteError } = useStockQuote(stockSymbol, !!stockSymbol);
  const { data: history } = useStockHistory(stockSymbol, '1d', '1y', !!stockSymbol);
  const { data: fundamentals } = useStockFundamentals(stockSymbol, !!stockSymbol);

  const { favorites, toggleFavorite } = useWatchlistStore();
  const isFavorited = favorites.some(
    (f) => f.symbol === stockSymbol && f.exchange === (quote?.exchange || 'NSE')
  );

  if (!stockSymbol) {
    return <StockNotFound symbol={stockSymbol} />;
  }

  // Loading state
  if (quoteLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-sm text-muted-foreground">Loading {stockSymbol}...</p>
        </div>
      </div>
    );
  }

  // Error or no data state
  if (quoteError || !quote) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center space-y-4 max-w-md">
          <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto">
            <RefreshCw size={24} className="text-destructive" />
          </div>
          <h2 className="text-xl font-bold text-foreground">Unable to load stock data</h2>
          <p className="text-sm text-muted-foreground">
            {quoteError
              ? `Error: ${quoteError.message}`
              : `No data found for `}
            {!quoteError && (
              <span className="font-mono font-medium">{stockSymbol}</span>
            )}
          </p>
          <p className="text-xs text-muted-foreground">
            Make sure the symbol is correct. NSE stocks use the base symbol (e.g., INFY).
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

  const stockData = {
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
  };

  const handleToggleWatchlist = () => {
    toggleFavorite(stockSymbol, stockData.exchange as 'NSE' | 'BSE', stockData.name);
  };

  const chartData = history?.candles?.map((c) => ({
    time: c.time,
    open: c.open,
    high: c.high,
    low: c.low,
    close: c.close,
    volume: c.volume,
  }));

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

      <StockActions
        symbol={stockSymbol}
        isFavorited={isFavorited}
        onAddToWatchlist={handleToggleWatchlist}
      />

      <StockChart
        symbol={stockSymbol}
        data={chartData}
        height={420}
      />

      <StockFundamentals symbol={stockSymbol} fundamentals={fundamentalsData} />
    </div>
  );
}
