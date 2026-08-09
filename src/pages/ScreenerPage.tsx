import { useCallback, useRef } from 'react';
import {
  Filter,
  Search,
  RefreshCw,
  SlidersHorizontal,
  X,
  AlertTriangle,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { useScreenerStore } from '@/store/useScreenerStore';
import {
  ScreenerFilterPanel,
  ScreenerResultsTable,
  ScreenerPresets,
} from '@/components/screener';
import type { ScreenerResult } from '@/types/stock';

const MOCK_RESULTS: ScreenerResult[] = [
  { symbol: 'RELIANCE', name: 'Reliance Industries', exchange: 'NSE', sector: 'Energy', industry: 'Oil & Gas', marketCap: 1850000, ltp: 2745.60, changePercent: 1.25, volume: 12500000, pe: 28.5, pb: 2.4, roe: 9.8, roce: 12.1, debtEquity: 0.35, revenueGrowthYoy: 8.5, profitGrowthYoy: 12.3, dividendYield: 0.35, rsi: 62.5, macdSignal: 'bullish', ps: 2.1, evEbitda: 15.2, profitMargin: 12.8, operatingMargin: 18.5, currentRatio: 1.2, interestCoverage: 8.5, payoutRatio: 45, week52High: 2850, week52Low: 2200, from52wHigh: 3.7, from52wLow: 24.8, volumeRatio: 1.2, near52wHigh: true, near52wLow: false, aboveSma50: true, aboveSma200: true, matches: ['roeMin', 'marketCapMin'], score: 85 },
  { symbol: 'TCS', name: 'Tata Consultancy Services', exchange: 'NSE', sector: 'IT', industry: 'IT Services', marketCap: 1420000, ltp: 3912.45, changePercent: 2.15, volume: 3200000, pe: 33.2, pb: 14.5, roe: 48.2, roce: 62.5, debtEquity: 0.02, revenueGrowthYoy: 12.8, profitGrowthYoy: 15.2, dividendYield: 1.12, rsi: 68.3, macdSignal: 'bullish', ps: 8.5, evEbitda: 22.1, profitMargin: 18.2, operatingMargin: 25.8, currentRatio: 2.8, interestCoverage: 45.2, payoutRatio: 62, week52High: 4200, week52Low: 3100, from52wHigh: 6.8, from52wLow: 26.2, volumeRatio: 0.8, near52wHigh: false, near52wLow: false, aboveSma50: true, aboveSma200: true, matches: ['roeMin', 'debtEquityMax'], score: 92 },
  { symbol: 'INFY', name: 'Infosys', exchange: 'NSE', sector: 'IT', industry: 'IT Services', marketCap: 680000, ltp: 1642.30, changePercent: 1.82, volume: 8900000, pe: 28.9, pb: 8.2, roe: 32.1, roce: 42.8, debtEquity: 0.08, revenueGrowthYoy: 10.5, profitGrowthYoy: 14.8, dividendYield: 2.35, rsi: 58.9, macdSignal: 'bullish', ps: 5.2, evEbitda: 18.5, profitMargin: 15.8, operatingMargin: 22.5, currentRatio: 2.1, interestCoverage: 35.2, payoutRatio: 55, week52High: 1800, week52Low: 1300, from52wHigh: 8.8, from52wLow: 26.3, volumeRatio: 1.1, near52wHigh: false, near52wLow: false, aboveSma50: true, aboveSma200: true, matches: ['roeMin', 'dividendYieldMin'], score: 88 },
  { symbol: 'HDFCBANK', name: 'HDFC Bank', exchange: 'NSE', sector: 'Financial', industry: 'Banking', marketCap: 1250000, ltp: 1642.80, changePercent: -0.45, volume: 15200000, pe: 19.8, pb: 2.8, roe: 16.2, roce: 18.5, debtEquity: 0, revenueGrowthYoy: 15.2, profitGrowthYoy: 18.5, dividendYield: 1.15, rsi: 45.2, macdSignal: 'neutral', ps: 3.5, evEbitda: 12.8, profitMargin: 22.5, operatingMargin: 28.2, currentRatio: 1.5, interestCoverage: 12.5, payoutRatio: 35, week52High: 1780, week52Low: 1350, from52wHigh: 7.7, from52wLow: 21.7, volumeRatio: 0.9, near52wHigh: false, near52wLow: false, aboveSma50: false, aboveSma200: true, matches: ['marketCapMin'], score: 72 },
  { symbol: 'BAJFINANCE', name: 'Bajaj Finance', exchange: 'NSE', sector: 'Financial', industry: 'NBFC', marketCap: 520000, ltp: 8534.20, changePercent: 3.12, volume: 2800000, pe: 35.2, pb: 6.8, roe: 22.5, roce: 24.8, debtEquity: 4.2, revenueGrowthYoy: 25.8, profitGrowthYoy: 28.5, dividendYield: 0.42, rsi: 72.1, macdSignal: 'bullish', ps: 12.5, evEbitda: 28.5, profitMargin: 28.5, operatingMargin: 35.2, currentRatio: 1.8, interestCoverage: 5.2, payoutRatio: 25, week52High: 9200, week52Low: 6500, from52wHigh: 7.2, from52wLow: 31.3, volumeRatio: 1.5, near52wHigh: false, near52wLow: false, aboveSma50: true, aboveSma200: false, matches: ['roeMin', 'revenueGrowthYoyMin'], score: 78 },
  { symbol: 'TATAMOTORS', name: 'Tata Motors', exchange: 'NSE', sector: 'Auto', industry: 'Automobile', marketCap: 285000, ltp: 782.45, changePercent: -1.28, volume: 22500000, pe: 8.5, pb: 2.1, roe: 28.5, roce: 18.2, debtEquity: 1.15, revenueGrowthYoy: 18.5, profitGrowthYoy: 42.8, dividendYield: 0, rsi: 38.5, macdSignal: 'bearish', ps: 0.8, evEbitda: 6.5, profitMargin: 8.5, operatingMargin: 12.2, currentRatio: 1.1, interestCoverage: 3.8, payoutRatio: 0, week52High: 950, week52Low: 580, from52wHigh: 17.6, from52wLow: 34.9, volumeRatio: 2.1, near52wHigh: false, near52wLow: false, aboveSma50: false, aboveSma200: false, matches: ['peMin', 'roeMin'], score: 75 },
  { symbol: 'SUNPHARMA', name: 'Sun Pharma', exchange: 'NSE', sector: 'Pharma', industry: 'Pharmaceuticals', marketCap: 420000, ltp: 1752.30, changePercent: 0.68, volume: 4200000, pe: 32.5, pb: 5.2, roe: 16.8, roce: 22.5, debtEquity: 0.15, revenueGrowthYoy: 10.2, profitGrowthYoy: 15.8, dividendYield: 0.82, rsi: 52.4, macdSignal: 'neutral', ps: 4.8, evEbitda: 20.5, profitMargin: 18.2, operatingMargin: 24.5, currentRatio: 1.9, interestCoverage: 12.8, payoutRatio: 32, week52High: 1900, week52Low: 1400, from52wHigh: 7.8, from52wLow: 25.2, volumeRatio: 0.9, near52wHigh: false, near52wLow: false, aboveSma50: true, aboveSma200: true, matches: ['roeMin'], score: 70 },
  { symbol: 'ITC', name: 'ITC Limited', exchange: 'NSE', sector: 'FMCG', industry: 'FMCG', marketCap: 580000, ltp: 462.80, changePercent: 0.35, volume: 18500000, pe: 26.8, pb: 7.5, roe: 28.2, roce: 35.5, debtEquity: 0.01, revenueGrowthYoy: 6.8, profitGrowthYoy: 8.2, dividendYield: 3.15, rsi: 55.8, macdSignal: 'neutral', ps: 6.2, evEbitda: 18.5, profitMargin: 25.8, operatingMargin: 32.5, currentRatio: 3.2, interestCoverage: 85.2, payoutRatio: 85, week52High: 500, week52Low: 400, from52wHigh: 7.4, from52wLow: 15.7, volumeRatio: 1.0, near52wHigh: false, near52wLow: false, aboveSma50: true, aboveSma200: true, matches: ['roeMin', 'dividendYieldMin'], score: 82 },
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel', exchange: 'NSE', sector: 'Telecom', industry: 'Telecom Services', marketCap: 920000, ltp: 1582.45, changePercent: 1.85, volume: 6800000, pe: 72.5, pb: 9.8, roe: 14.2, roce: 12.8, debtEquity: 2.85, revenueGrowthYoy: 12.5, profitGrowthYoy: 45.2, dividendYield: 0.28, rsi: 65.2, macdSignal: 'bullish', ps: 5.8, evEbitda: 15.2, profitMargin: 12.5, operatingMargin: 18.8, currentRatio: 0.8, interestCoverage: 2.5, payoutRatio: 20, week52High: 1680, week52Low: 1100, from52wHigh: 5.8, from52wLow: 43.9, volumeRatio: 1.3, near52wHigh: false, near52wLow: false, aboveSma50: true, aboveSma200: true, matches: ['revenueGrowthYoyMin'], score: 68 },
  { symbol: 'WIPRO', name: 'Wipro', exchange: 'NSE', sector: 'IT', industry: 'IT Services', marketCap: 245000, ltp: 472.30, changePercent: -0.92, volume: 5600000, pe: 22.5, pb: 3.8, roe: 16.8, roce: 22.5, debtEquity: 0.22, revenueGrowthYoy: 4.2, profitGrowthYoy: 2.8, dividendYield: 0.18, rsi: 42.1, macdSignal: 'bearish', ps: 2.5, evEbitda: 14.2, profitMargin: 12.5, operatingMargin: 18.2, currentRatio: 2.5, interestCoverage: 25.2, payoutRatio: 15, week52High: 550, week52Low: 380, from52wHigh: 14.1, from52wLow: 24.3, volumeRatio: 0.8, near52wHigh: false, near52wLow: false, aboveSma50: false, aboveSma200: false, matches: ['roeMin'], score: 55 },
  { symbol: 'ASIANPAINT', name: 'Asian Paints', exchange: 'NSE', sector: 'Consumer', industry: 'Paints', marketCap: 265000, ltp: 2782.60, changePercent: 0.42, volume: 1800000, pe: 55.2, pb: 15.8, roe: 28.5, roce: 38.2, debtEquity: 0.12, revenueGrowthYoy: 5.8, profitGrowthYoy: 8.5, dividendYield: 0.65, rsi: 48.5, macdSignal: 'neutral', ps: 8.2, evEbitda: 32.5, profitMargin: 15.2, operatingMargin: 22.8, currentRatio: 1.8, interestCoverage: 35.2, payoutRatio: 55, week52High: 3200, week52Low: 2400, from52wHigh: 13.1, from52wLow: 15.9, volumeRatio: 0.7, near52wHigh: false, near52wLow: false, aboveSma50: false, aboveSma200: true, matches: ['roeMin'], score: 65 },
  { symbol: 'TATASTEEL', name: 'Tata Steel', exchange: 'NSE', sector: 'Metal', industry: 'Steel', marketCap: 165000, ltp: 135.82, changePercent: -2.15, volume: 45000000, pe: 12.8, pb: 1.5, roe: 12.5, roce: 15.8, debtEquity: 0.85, revenueGrowthYoy: 8.2, profitGrowthYoy: 22.5, dividendYield: 0, rsi: 35.2, macdSignal: 'bearish', ps: 0.6, evEbitda: 5.8, profitMargin: 8.2, operatingMargin: 12.5, currentRatio: 1.2, interestCoverage: 3.5, payoutRatio: 0, week52High: 165, week52Low: 105, from52wHigh: 17.7, from52wLow: 29.3, volumeRatio: 2.5, near52wHigh: false, near52wLow: false, aboveSma50: false, aboveSma200: false, matches: ['peMin', 'roeMin'], score: 60 },
  { symbol: 'SBIN', name: 'State Bank of India', exchange: 'NSE', sector: 'Financial', industry: 'Banking', marketCap: 680000, ltp: 762.45, changePercent: 0.85, volume: 28000000, pe: 10.2, pb: 1.8, roe: 18.5, roce: 6.2, debtEquity: 0, revenueGrowthYoy: 12.8, profitGrowthYoy: 28.5, dividendYield: 1.82, rsi: 52.8, macdSignal: 'neutral', ps: 1.2, evEbitda: 5.5, profitMargin: 15.8, operatingMargin: 22.5, currentRatio: 1.2, interestCoverage: 5.8, payoutRatio: 35, week52High: 820, week52Low: 550, from52wHigh: 7.0, from52wLow: 38.6, volumeRatio: 1.1, near52wHigh: false, near52wLow: false, aboveSma50: true, aboveSma200: true, matches: ['roeMin', 'dividendYieldMin', 'peMin'], score: 80 },
  { symbol: 'ADANIENT', name: 'Adani Enterprises', exchange: 'NSE', sector: 'Diversified', industry: 'Conglomerate', marketCap: 320000, ltp: 2845.30, changePercent: -1.58, volume: 3200000, pe: 82.5, pb: 8.5, roe: 10.2, roce: 12.5, debtEquity: 2.15, revenueGrowthYoy: 35.2, profitGrowthYoy: 42.8, dividendYield: 0.05, rsi: 32.5, macdSignal: 'bearish', ps: 3.2, evEbitda: 35.2, profitMargin: 5.8, operatingMargin: 8.5, currentRatio: 1.5, interestCoverage: 2.8, payoutRatio: 5, week52High: 3500, week52Low: 2200, from52wHigh: 18.7, from52wLow: 29.3, volumeRatio: 0.9, near52wHigh: false, near52wLow: false, aboveSma50: false, aboveSma200: false, matches: ['revenueGrowthYoyMin'], score: 48 },
  { symbol: 'HCLTECH', name: 'HCL Technologies', exchange: 'NSE', sector: 'IT', industry: 'IT Services', marketCap: 420000, ltp: 1552.80, changePercent: 1.45, volume: 4200000, pe: 24.2, pb: 6.5, roe: 26.8, roce: 35.2, debtEquity: 0.05, revenueGrowthYoy: 8.5, profitGrowthYoy: 12.2, dividendYield: 3.25, rsi: 58.2, macdSignal: 'bullish', ps: 4.2, evEbitda: 16.5, profitMargin: 15.8, operatingMargin: 22.2, currentRatio: 2.2, interestCoverage: 35.2, payoutRatio: 72, week52High: 1700, week52Low: 1200, from52wHigh: 8.7, from52wLow: 29.4, volumeRatio: 0.8, near52wHigh: false, near52wLow: false, aboveSma50: true, aboveSma200: true, matches: ['roeMin', 'dividendYieldMin'], score: 84 },
  { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank', exchange: 'NSE', sector: 'Financial', industry: 'Banking', marketCap: 380000, ltp: 1922.45, changePercent: 0.28, volume: 6500000, pe: 22.5, pb: 2.9, roe: 13.2, roce: 15.8, debtEquity: 0, revenueGrowthYoy: 18.5, profitGrowthYoy: 22.8, dividendYield: 0.22, rsi: 48.8, macdSignal: 'neutral', ps: 4.5, evEbitda: 15.2, profitMargin: 20.5, operatingMargin: 28.2, currentRatio: 1.5, interestCoverage: 8.5, payoutRatio: 22, week52High: 2050, week52Low: 1550, from52wHigh: 6.2, from52wLow: 24.0, volumeRatio: 0.8, near52wHigh: false, near52wLow: false, aboveSma50: true, aboveSma200: true, matches: ['marketCapMin'], score: 62 },
];

export function ScreenerPage() {
  const {
    results,
    totalCount,
    loading,
    error,
    filters,
    selectedIds,
    setResults,
    setLoading,
    setError,
    setFilter,
    resetFilters,
    isFilterPanelOpen,
    toggleFilterPanel,
  } = useScreenerStore();

  const abortRef = useRef<AbortController | null>(null);

  const hasActiveFilters = Object.keys(filters).some(
    (k) => filters[k as keyof typeof filters] !== undefined && filters[k as keyof typeof filters] !== null
  );

  const handleRun = useCallback(async () => {
    abortRef.current?.abort();
    abortRef.current = new AbortController();
    const signal = abortRef.current.signal;

    setLoading(true);
    setError(null);

    try {
      const { runScreener } = await import('@/services/screenerService');
      const response = await runScreener(filters, signal);
      if (!signal.aborted) {
        setResults(response.results, response.totalCount);
      }
    } catch {
      if (signal.aborted) return;
      console.log('[Screener] API unavailable, using mock data');
      let filtered = MOCK_RESULTS;

      if (hasActiveFilters) {
        filtered = MOCK_RESULTS.filter((stock) => {
          if (filters.marketCapMin && stock.marketCap < filters.marketCapMin) return false;
          if (filters.marketCapMax && stock.marketCap > filters.marketCapMax) return false;
          if (filters.peMin && stock.pe != null && stock.pe < filters.peMin) return false;
          if (filters.peMax && stock.pe != null && stock.pe > filters.peMax) return false;
          if (filters.roeMin && stock.roe != null && stock.roe < filters.roeMin) return false;
          if (filters.debtEquityMax != null && stock.debtEquity != null && stock.debtEquity > filters.debtEquityMax) return false;
          if (filters.revenueGrowthYoyMin && stock.revenueGrowthYoy != null && stock.revenueGrowthYoy < filters.revenueGrowthYoyMin) return false;
          if (filters.profitGrowthYoyMin && stock.profitGrowthYoy != null && stock.profitGrowthYoy < filters.profitGrowthYoyMin) return false;
          if (filters.dividendYieldMin && stock.dividendYield < filters.dividendYieldMin) return false;
          if (filters.sectors && filters.sectors.length > 0 && !filters.sectors.includes(stock.sector)) return false;
          if (filters.exchanges && filters.exchanges.length > 0 && !filters.exchanges.includes(stock.exchange)) return false;
          return true;
        });
      }

      setResults(filtered, filtered.length);
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, [filters, hasActiveFilters, setResults, setLoading, setError]);

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Filter className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Screener</h1>
            <p className="text-sm text-muted-foreground">
              {totalCount > 0 ? `${totalCount} stocks found` : 'Filter & discover stocks'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleFilterPanel}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg border transition-colors',
              isFilterPanelOpen
                ? 'bg-primary/10 text-primary border-primary/30'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted border-border'
            )}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>
          <button
            onClick={handleRun}
            disabled={loading}
            className="flex items-center gap-1.5 px-4 py-1.5 text-sm rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            Run Screener
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-destructive/10 text-destructive text-sm">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
          <button onClick={() => setError(null)} className="ml-auto">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Active Filters Summary */}
      {hasActiveFilters && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-muted-foreground">Active filters:</span>
          {Object.entries(filters).map(([key, value]) => {
            if (value === undefined || value === null) return null;
            if (Array.isArray(value) && value.length === 0) return null;
            return (
              <button
                key={key}
                onClick={() => setFilter(key, undefined)}
                className="flex items-center gap-1 px-2 py-0.5 text-xs rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
              >
                {key}: {Array.isArray(value) ? value.join(', ') : String(value)}
                <X className="h-3 w-3" />
              </button>
            );
          })}
          <button
            onClick={resetFilters}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Content */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-4">
          <ScreenerPresets />
          {isFilterPanelOpen && <ScreenerFilterPanel />}
        </div>

        {/* Main */}
        <div className="lg:col-span-4">
          <div className="rounded-xl border border-border overflow-hidden">
            {results.length === 0 && !loading ? (
              <div className="text-center py-16">
                <Filter className="h-12 w-12 text-muted-foreground/50 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">No results yet</p>
                <p className="text-xs text-muted-foreground/70 mt-1">Set your filters and click "Run Screener"</p>
              </div>
            ) : (
              <ScreenerResultsTable />
            )}
          </div>

          {/* Selection Summary */}
          {selectedIds.length > 0 && (
            <div className="mt-3 flex items-center gap-3 text-sm text-muted-foreground">
              <span>{selectedIds.length} selected</span>
              <button className="text-primary hover:text-primary/80 transition-colors">
                Add to watchlist
              </button>
              <button className="text-primary hover:text-primary/80 transition-colors">
                Export CSV
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
