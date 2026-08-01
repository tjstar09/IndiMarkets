/**
 * StockPage - Stock detail page
 * Full stock view with header, chart, fundamentals, and actions
 */

import { useParams } from 'react-router-dom';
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

  if (quoteError || !quote) {
    return <StockNotFound symbol={stockSymbol} />;
  }

  const handleToggleWatchlist = () => {
    toggleFavorite(stockSymbol, quote.exchange as 'NSE' | 'BSE', quote.name);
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
        name={quote.name}
        exchange={quote.exchange as 'NSE' | 'BSE'}
        ltp={quote.ltp}
        change={quote.change}
        changePercent={quote.changePercent}
        open={quote.open}
        high={quote.high}
        low={quote.low}
        prevClose={quote.prevClose}
        volume={quote.volume}
        marketCap={quote.marketCap}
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
