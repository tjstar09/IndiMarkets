import { useCallback, useRef } from 'react';
import {
  Filter,
  Search,
  RefreshCw,
  SlidersHorizontal,
  X,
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
  { symbol: 'RELIANCE', name: 'Reliance Industries', exchange: 'NSE', sector: 'Energy', industry: 'Oil & Gas', marketCap: 1850000, ltp: 2745.60, changePercent: 1.25, volume: 12500000, pe: 28.5, pb: 2.4, roe: 9.8, roce: 12.1, debtEquity: 0.35, revenueGrowthYoy: 8.5, profitGrowthYoy: 12.3, dividendYield: 0.35, rsi: 62.5, macdSignal: 'bullish', matches: ['roeMin', 'marketCapMin'], score: 85 },
  { symbol: 'TCS', name: 'Tata Consultancy Services', exchange: 'NSE', sector: 'IT', industry: 'IT Services', marketCap: 1420000, ltp: 3912.45, changePercent: 2.15, volume: 3200000, pe: 33.2, pb: 14.5, roe: 48.2, roce: 62.5, debtEquity: 0.02, revenueGrowthYoy: 12.8, profitGrowthYoy: 15.2, dividendYield: 1.12, rsi: 68.3, macdSignal: 'bullish', matches: ['roeMin', 'debtEquityMax'], score: 92 },
  { symbol: 'INFY', name: 'Infosys', exchange: 'NSE', sector: 'IT', industry: 'IT Services', marketCap: 680000, ltp: 1642.30, changePercent: 1.82, volume: 8900000, pe: 28.9, pb: 8.2, roe: 32.1, roce: 42.8, debtEquity: 0.08, revenueGrowthYoy: 10.5, profitGrowthYoy: 14.8, dividendYield: 2.35, rsi: 58.9, macdSignal: 'bullish', matches: ['roeMin', 'dividendYieldMin'], score: 88 },
  { symbol: 'HDFCBANK', name: 'HDFC Bank', exchange: 'NSE', sector: 'Financial', industry: 'Banking', marketCap: 1250000, ltp: 1642.80, changePercent: -0.45, volume: 15200000, pe: 19.8, pb: 2.8, roe: 16.2, roce: 18.5, debtEquity: 0, revenueGrowthYoy: 15.2, profitGrowthYoy: 18.5, dividendYield: 1.15, rsi: 45.2, macdSignal: 'neutral', matches: ['marketCapMin'], score: 72 },
  { symbol: 'BAJFINANCE', name: 'Bajaj Finance', exchange: 'NSE', sector: 'Financial', industry: 'NBFC', marketCap: 520000, ltp: 8534.20, changePercent: 3.12, volume: 2800000, pe: 35.2, pb: 6.8, roe: 22.5, roce: 24.8, debtEquity: 4.2, revenueGrowthYoy: 25.8, profitGrowthYoy: 28.5, dividendYield: 0.42, rsi: 72.1, macdSignal: 'bullish', matches: ['roeMin', 'revenueGrowthYoyMin'], score: 78 },
  { symbol: 'TATAMOTORS', name: 'Tata Motors', exchange: 'NSE', sector: 'Auto', industry: 'Automobile', marketCap: 285000, ltp: 782.45, changePercent: -1.28, volume: 22500000, pe: 8.5, pb: 2.1, roe: 28.5, roce: 18.2, debtEquity: 1.15, revenueGrowthYoy: 18.5, profitGrowthYoy: 42.8, dividendYield: 0, rsi: 38.5, macdSignal: 'bearish', matches: ['peMin', 'roeMin'], score: 75 },
  { symbol: 'SUNPHARMA', name: 'Sun Pharma', exchange: 'NSE', sector: 'Pharma', industry: 'Pharmaceuticals', marketCap: 420000, ltp: 1752.30, changePercent: 0.68, volume: 4200000, pe: 32.5, pb: 5.2, roe: 16.8, roce: 22.5, debtEquity: 0.15, revenueGrowthYoy: 10.2, profitGrowthYoy: 15.8, dividendYield: 0.82, rsi: 52.4, macdSignal: 'neutral', matches: ['roeMin'], score: 70 },
  { symbol: 'ITC', name: 'ITC Limited', exchange: 'NSE', sector: 'FMCG', industry: 'FMCG', marketCap: 580000, ltp: 462.80, changePercent: 0.35, volume: 18500000, pe: 26.8, pb: 7.5, roe: 28.2, roce: 35.5, debtEquity: 0.01, revenueGrowthYoy: 6.8, profitGrowthYoy: 8.2, dividendYield: 3.15, rsi: 55.8, macdSignal: 'neutral', matches: ['roeMin', 'dividendYieldMin'], score: 82 },
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel', exchange: 'NSE', sector: 'Telecom', industry: 'Telecom Services', marketCap: 920000, ltp: 1582.45, changePercent: 1.85, volume: 6800000, pe: 72.5, pb: 9.8, roe: 14.2, roce: 12.8, debtEquity: 2.85, revenueGrowthYoy: 12.5, profitGrowthYoy: 45.2, dividendYield: 0.28, rsi: 65.2, macdSignal: 'bullish', matches: ['revenueGrowthYoyMin'], score: 68 },
  { symbol: 'WIPRO', name: 'Wipro', exchange: 'NSE', sector: 'IT', industry: 'IT Services', marketCap: 245000, ltp: 472.30, changePercent: -0.92, volume: 5600000, pe: 22.5, pb: 3.8, roe: 16.8, roce: 22.5, debtEquity: 0.22, revenueGrowthYoy: 4.2, profitGrowthYoy: 2.8, dividendYield: 0.18, rsi: 42.1, macdSignal: 'bearish', matches: ['roeMin'], score: 55 },
  { symbol: 'ASIANPAINT', name: 'Asian Paints', exchange: 'NSE', sector: 'Consumer', industry: 'Paints', marketCap: 265000, ltp: 2782.60, changePercent: 0.42, volume: 1800000, pe: 55.2, pb: 15.8, roe: 28.5, roce: 38.2, debtEquity: 0.12, revenueGrowthYoy: 5.8, profitGrowthYoy: 8.5, dividendYield: 0.65, rsi: 48.5, macdSignal: 'neutral', matches: ['roeMin'], score: 65 },
  { symbol: 'TATASTEEL', name: 'Tata Steel', exchange: 'NSE', sector: 'Metal', industry: 'Steel', marketCap: 165000, ltp: 135.82, changePercent: -2.15, volume: 45000000, pe: 12.8, pb: 1.5, roe: 12.5, roce: 15.8, debtEquity: 0.85, revenueGrowthYoy: 8.2, profitGrowthYoy: 22.5, dividendYield: 0, rsi: 35.2, macdSignal: 'bearish', matches: ['peMin', 'roeMin'], score: 60 },
  { symbol: 'SBIN', name: 'State Bank of India', exchange: 'NSE', sector: 'Financial', industry: 'Banking', marketCap: 680000, ltp: 762.45, changePercent: 0.85, volume: 28000000, pe: 10.2, pb: 1.8, roe: 18.5, roce: 6.2, debtEquity: 0, revenueGrowthYoy: 12.8, profitGrowthYoy: 28.5, dividendYield: 1.82, rsi: 52.8, macdSignal: 'neutral', matches: ['roeMin', 'dividendYieldMin', 'peMin'], score: 80 },
  { symbol: 'ADANIENT', name: 'Adani Enterprises', exchange: 'NSE', sector: 'Diversified', industry: 'Conglomerate', marketCap: 320000, ltp: 2845.30, changePercent: -1.58, volume: 3200000, pe: 82.5, pb: 8.5, roe: 10.2, roce: 12.5, debtEquity: 2.15, revenueGrowthYoy: 35.2, profitGrowthYoy: 42.8, dividendYield: 0.05, rsi: 32.5, macdSignal: 'bearish', matches: ['revenueGrowthYoyMin'], score: 48 },
  { symbol: 'HCLTECH', name: 'HCL Technologies', exchange: 'NSE', sector: 'IT', industry: 'IT Services', marketCap: 420000, ltp: 1552.80, changePercent: 1.45, volume: 4200000, pe: 24.2, pb: 6.5, roe: 26.8, roce: 35.2, debtEquity: 0.05, revenueGrowthYoy: 8.5, profitGrowthYoy: 12.2, dividendYield: 3.25, rsi: 58.2, macdSignal: 'bullish', matches: ['roeMin', 'dividendYieldMin'], score: 84 },
  { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank', exchange: 'NSE', sector: 'Financial', industry: 'Banking', marketCap: 380000, ltp: 1922.45, changePercent: 0.28, volume: 6500000, pe: 22.5, pb: 2.9, roe: 13.2, roce: 15.8, debtEquity: 0, revenueGrowthYoy: 18.5, profitGrowthYoy: 22.8, dividendYield: 0.22, rsi: 48.8, macdSignal: 'neutral', matches: ['marketCapMin'], score: 62 },
];

export function ScreenerPage() {
  const {
    results,
    totalCount,
    loading,
    filters,
    selectedIds,
    setResults,
    setLoading,
    setError,
    runScreener: storeRunScreener,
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

    storeRunScreener();
    setLoading(true);

    try {
      const { runScreener } = await import('@/services/screenerService');
      const response = await runScreener(filters);
      setResults(response.results, response.totalCount);
    } catch {
      console.log('[Screener] API unavailable, using mock data');
      let filtered = MOCK_RESULTS;

      if (hasActiveFilters) {
        filtered = MOCK_RESULTS.filter((stock) => {
          if (filters.marketCapMin && stock.marketCap < filters.marketCapMin) return false;
          if (filters.marketCapMax && stock.marketCap > filters.marketCapMax) return false;
          if (filters.peMin && stock.pe < filters.peMin) return false;
          if (filters.peMax && stock.pe > filters.peMax) return false;
          if (filters.roeMin && stock.roe < filters.roeMin) return false;
          if (filters.debtEquityMax !== undefined && stock.debtEquity > filters.debtEquityMax) return false;
          if (filters.revenueGrowthYoyMin && stock.revenueGrowthYoy < filters.revenueGrowthYoyMin) return false;
          if (filters.profitGrowthYoyMin && stock.profitGrowthYoy < filters.profitGrowthYoyMin) return false;
          if (filters.dividendYieldMin && stock.dividendYield < filters.dividendYieldMin) return false;
          if (filters.sectors && filters.sectors.length > 0 && !filters.sectors.includes(stock.sector)) return false;
          if (filters.exchanges && filters.exchanges.length > 0 && !filters.exchanges.includes(stock.exchange)) return false;
          return true;
        });
      }

      setResults(filtered, filtered.length);
      setError(null);
    } finally {
      setLoading(false);
    }
  }, [filters, hasActiveFilters, setResults, setLoading, setError, storeRunScreener]);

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
