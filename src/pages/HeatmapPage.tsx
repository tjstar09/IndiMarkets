import { useState } from 'react';
import { Map, TrendingUp, TrendingDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { formatIndianNumber, formatChangePercent } from '@/types/screener';

interface HeatmapStock {
  symbol: string;
  name: string;
  sector: string;
  marketCap: number;
  changePercent: number;
  ltp: number;
}

const SECTOR_DATA: { name: string; changePercent: number; stocks: HeatmapStock[] }[] = [
  {
    name: 'IT',
    changePercent: 2.15,
    stocks: [
      { symbol: 'TCS', name: 'Tata Consultancy', sector: 'IT', marketCap: 1420000, changePercent: 2.8, ltp: 3912 },
      { symbol: 'INFY', name: 'Infosys', sector: 'IT', marketCap: 680000, changePercent: 1.9, ltp: 1642 },
      { symbol: 'WIPRO', name: 'Wipro', sector: 'IT', marketCap: 245000, changePercent: -0.8, ltp: 472 },
      { symbol: 'HCLTECH', name: 'HCL Technologies', sector: 'IT', marketCap: 420000, changePercent: 1.5, ltp: 1552 },
      { symbol: 'TECHM', name: 'Tech Mahindra', sector: 'IT', marketCap: 135000, changePercent: 3.2, ltp: 1382 },
    ],
  },
  {
    name: 'Banking',
    changePercent: 0.42,
    stocks: [
      { symbol: 'HDFCBANK', name: 'HDFC Bank', sector: 'Banking', marketCap: 1250000, changePercent: -0.45, ltp: 1642 },
      { symbol: 'ICICIBANK', name: 'ICICI Bank', sector: 'Banking', marketCap: 890000, changePercent: 0.82, ltp: 1245 },
      { symbol: 'KOTAKBANK', name: 'Kotak Mahindra', sector: 'Banking', marketCap: 380000, changePercent: 0.28, ltp: 1922 },
      { symbol: 'SBIN', name: 'State Bank of India', sector: 'Banking', marketCap: 680000, changePercent: 1.12, ltp: 762 },
      { symbol: 'AXISBANK', name: 'Axis Bank', sector: 'Banking', marketCap: 320000, changePercent: -0.35, ltp: 1042 },
    ],
  },
  {
    name: 'Energy',
    changePercent: 1.28,
    stocks: [
      { symbol: 'RELIANCE', name: 'Reliance Industries', sector: 'Energy', marketCap: 1850000, changePercent: 1.25, ltp: 2745 },
      { symbol: 'ONGC', name: 'Oil & Natural Gas', sector: 'Energy', marketCap: 320000, changePercent: 2.1, ltp: 256 },
      { symbol: 'BPCL', name: 'Bharat Petroleum', sector: 'Energy', marketCap: 125000, changePercent: 0.85, ltp: 582 },
      { symbol: 'IOC', name: 'Indian Oil', sector: 'Energy', marketCap: 185000, changePercent: 0.62, ltp: 142 },
    ],
  },
  {
    name: 'Auto',
    changePercent: -0.85,
    stocks: [
      { symbol: 'TATAMOTORS', name: 'Tata Motors', sector: 'Auto', marketCap: 285000, changePercent: -1.28, ltp: 782 },
      { symbol: 'M&M', name: 'Mahindra & Mahindra', sector: 'Auto', marketCap: 345000, changePercent: -0.52, ltp: 2842 },
      { symbol: 'MARUTI', name: 'Maruti Suzuki', sector: 'Auto', marketCap: 420000, changePercent: -0.92, ltp: 12845 },
      { symbol: 'BAJAJ-AUTO', name: 'Bajaj Auto', sector: 'Auto', marketCap: 215000, changePercent: -0.45, ltp: 7542 },
    ],
  },
  {
    name: 'Pharma',
    changePercent: 0.68,
    stocks: [
      { symbol: 'SUNPHARMA', name: 'Sun Pharma', sector: 'Pharma', marketCap: 420000, changePercent: 0.68, ltp: 1752 },
      { symbol: 'DRREDDY', name: "Dr Reddy's", sector: 'Pharma', marketCap: 112000, changePercent: -0.85, ltp: 642 },
      { symbol: 'CIPLA', name: 'Cipla', sector: 'Pharma', marketCap: 125000, changePercent: 1.2, ltp: 1542 },
    ],
  },
  {
    name: 'FMCG',
    changePercent: 0.35,
    stocks: [
      { symbol: 'HUL', name: 'Hindustan Unilever', sector: 'FMCG', marketCap: 580000, changePercent: 0.42, ltp: 2462 },
      { symbol: 'ITC', name: 'ITC Limited', sector: 'FMCG', marketCap: 580000, changePercent: 0.35, ltp: 462 },
      { symbol: 'NESTLEIND', name: 'Nestle India', sector: 'FMCG', marketCap: 225000, changePercent: -0.15, ltp: 2342 },
    ],
  },
  {
    name: 'Metal',
    changePercent: 3.42,
    stocks: [
      { symbol: 'TATASTEEL', name: 'Tata Steel', sector: 'Metal', marketCap: 165000, changePercent: 4.2, ltp: 135 },
      { symbol: 'JSWSTEEL', name: 'JSW Steel', sector: 'Metal', marketCap: 235000, changePercent: 3.8, ltp: 962 },
      { symbol: 'HINDALCO', name: 'Hindalco', sector: 'Metal', marketCap: 145000, changePercent: 2.8, ltp: 652 },
      { symbol: 'VEDL', name: 'Vedanta', sector: 'Metal', marketCap: 95000, changePercent: 5.2, ltp: 452 },
    ],
  },
  {
    name: 'Telecom',
    changePercent: 1.85,
    stocks: [
      { symbol: 'BHARTIARTL', name: 'Bharti Airtel', sector: 'Telecom', marketCap: 920000, changePercent: 1.85, ltp: 1582 },
      { symbol: 'IDEA', name: 'Vodafone Idea', sector: 'Telecom', marketCap: 35000, changePercent: 2.5, ltp: 12 },
    ],
  },
];

function getHeatmapColor(changePercent: number): string {
  if (changePercent >= 4) return 'bg-green-600';
  if (changePercent >= 2) return 'bg-green-500';
  if (changePercent >= 0.5) return 'bg-green-400';
  if (changePercent >= -0.5) return 'bg-gray-600';
  if (changePercent >= -2) return 'bg-red-400';
  if (changePercent >= -4) return 'bg-red-500';
  return 'bg-red-600';
}

function getHeatmapTextColor(changePercent: number): string {
  return Math.abs(changePercent) >= 2 ? 'text-white' : 'text-foreground';
}

export function HeatmapPage() {
  const [selectedSector, setSelectedSector] = useState<string | null>(null);

  const displaySectors = selectedSector
    ? SECTOR_DATA.filter((s) => s.name === selectedSector)
    : SECTOR_DATA;

  return (
    <div className="p-4 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Map className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Market Heatmap</h1>
            <p className="text-sm text-muted-foreground">Sector performance visualization</p>
          </div>
        </div>
        {selectedSector && (
          <button
            onClick={() => setSelectedSector(null)}
            className="text-sm text-primary hover:text-primary/80 transition-colors"
          >
            ← All sectors
          </button>
        )}
      </div>

      {/* Sector Legend */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-6 rounded bg-green-600" /> +4%+
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-6 rounded bg-green-500" /> +2%
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-6 rounded bg-green-400" /> +0.5%
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-6 rounded bg-gray-600" /> 0%
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-6 rounded bg-red-400" /> -0.5%
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-6 rounded bg-red-500" /> -2%
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-6 rounded bg-red-600" /> -4%+
        </div>
      </div>

      {/* Heatmap Grid */}
      <div className="space-y-3">
        {displaySectors.map((sector) => (
          <div
            key={sector.name}
            className={cn(
              'rounded-xl border border-border overflow-hidden transition-colors',
              selectedSector && 'border-primary/50'
            )}
          >
            {/* Sector Header */}
            <button
              onClick={() => setSelectedSector(selectedSector === sector.name ? null : sector.name)}
              className={cn(
                'w-full flex items-center justify-between px-4 py-2.5 transition-colors',
                getHeatmapColor(sector.changePercent),
                getHeatmapTextColor(sector.changePercent)
              )}
            >
              <span className="font-semibold text-sm">{sector.name}</span>
              <span className="flex items-center gap-1 text-sm font-bold">
                {sector.changePercent >= 0 ? (
                  <TrendingUp className="h-3.5 w-3.5" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5" />
                )}
                {formatChangePercent(sector.changePercent)}
              </span>
            </button>

            {/* Stocks Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-1 p-1 bg-background">
              {sector.stocks.map((stock) => {
                const size = Math.max(60, Math.min(120, stock.marketCap / 50000));
                return (
                  <Link
                    key={stock.symbol}
                    to={`/stock/${stock.symbol}`}
                    className={cn(
                      'flex flex-col items-center justify-center rounded-lg p-2 transition-colors hover:ring-2 hover:ring-primary/50 cursor-pointer',
                      getHeatmapColor(stock.changePercent),
                      getHeatmapTextColor(stock.changePercent)
                    )}
                    style={{ minHeight: `${size}px` }}
                  >
                    <span className="text-xs font-bold">{stock.symbol}</span>
                    <span className="text-[10px] opacity-80">{formatChangePercent(stock.changePercent)}</span>
                    <span className="text-[9px] opacity-60 mt-0.5">{formatIndianNumber(stock.marketCap)}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
