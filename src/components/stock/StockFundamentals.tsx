/**
 * StockFundamentals - Key financial metrics grid
 * Shows valuation ratios, profitability, and key stats
 */

import { cn } from '@/utils/cn';
import type { Fundamentals } from '@/types/stock';

interface StockFundamentalsProps {
  symbol: string;
  fundamentals?: Partial<Fundamentals>;
  className?: string;
}

// Mock data for demonstration
const MOCK_FUNDAMENTALS: Partial<Fundamentals> = {
  peRatio: 28.45,
  forwardPE: 24.30,
  pbRatio: 4.12,
  psRatio: 3.87,
  pegRatio: 1.23,
  evEbitda: 18.56,
  roe: 22.8,
  roce: 28.4,
  roa: 12.5,
  profitMargin: 14.2,
  operatingMargin: 18.6,
  grossMargin: 42.3,
  revenueGrowthYoy: 15.8,
  revenueGrowthQqoq: 3.2,
  profitGrowthYoy: 22.4,
  profitGrowthQqoq: 5.1,
  debtToEquity: 0.32,
  currentRatio: 1.85,
  quickRatio: 1.42,
  interestCoverage: 12.5,
  eps: 98.45,
  bookValuePerShare: 687.30,
  dividendPerShare: 42.00,
  dividendYield: 1.68,
  payoutRatio: 42.7,
  faceValue: 10,
  high52Week: 3120.00,
  low52Week: 2180.50,
  beta: 0.92,
  sma50: 2680.00,
  sma200: 2520.00,
  avgVolume: 8500000,
};

interface MetricRowProps {
  label: string;
  value: string | number | null | undefined;
  suffix?: string;
  highlight?: boolean;
}

function MetricRow({ label, value, suffix, highlight }: MetricRowProps) {
  const displayValue = value != null && value !== '-' ? (
    <>
      {typeof value === 'number' ? value.toLocaleString('en-IN', { maximumFractionDigits: 2 }) : value}
      {suffix && <span className="text-muted-foreground ml-0.5">{suffix}</span>}
    </>
  ) : (
    <span className="text-muted-foreground">-</span>
  );

  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className={cn(
        'font-mono text-xs font-medium tabular-nums',
        highlight ? 'text-foreground' : 'text-foreground'
      )}>
        {displayValue}
      </span>
    </div>
  );
}

export function StockFundamentals({
  fundamentals,
  className,
}: StockFundamentalsProps) {
  const f = { ...MOCK_FUNDAMENTALS, ...fundamentals };

  const sections = [
    {
      title: 'Valuation',
      metrics: [
        { label: 'P/E Ratio', value: f.peRatio, suffix: 'x', highlight: true },
        { label: 'Forward P/E', value: f.forwardPE, suffix: 'x' },
        { label: 'P/B Ratio', value: f.pbRatio, suffix: 'x' },
        { label: 'P/S Ratio', value: f.psRatio, suffix: 'x' },
        { label: 'PEG Ratio', value: f.pegRatio, suffix: 'x' },
        { label: 'EV/EBITDA', value: f.evEbitda, suffix: 'x' },
      ],
    },
    {
      title: 'Profitability',
      metrics: [
        { label: 'ROE', value: f.roe, suffix: '%', highlight: true },
        { label: 'ROCE', value: f.roce, suffix: '%' },
        { label: 'ROA', value: f.roa, suffix: '%' },
        { label: 'Profit Margin', value: f.profitMargin, suffix: '%' },
        { label: 'Operating Margin', value: f.operatingMargin, suffix: '%' },
        { label: 'Gross Margin', value: f.grossMargin, suffix: '%' },
      ],
    },
    {
      title: 'Growth',
      metrics: [
        { label: 'Revenue Growth (YoY)', value: f.revenueGrowthYoy, suffix: '%', highlight: true },
        { label: 'Revenue Growth (QoQ)', value: f.revenueGrowthQqoq, suffix: '%' },
        { label: 'Profit Growth (YoY)', value: f.profitGrowthYoy, suffix: '%', highlight: true },
        { label: 'Profit Growth (QoQ)', value: f.profitGrowthQqoq, suffix: '%' },
      ],
    },
    {
      title: 'Financial Health',
      metrics: [
        { label: 'Debt/Equity', value: f.debtToEquity, suffix: 'x' },
        { label: 'Current Ratio', value: f.currentRatio, suffix: 'x' },
        { label: 'Quick Ratio', value: f.quickRatio, suffix: 'x' },
        { label: 'Interest Coverage', value: f.interestCoverage, suffix: 'x' },
      ],
    },
    {
      title: 'Per Share',
      metrics: [
        { label: 'EPS (TTM)', value: f.eps, suffix: '₹', highlight: true },
        { label: 'Book Value', value: f.bookValuePerShare, suffix: '₹' },
        { label: 'Dividend/Share', value: f.dividendPerShare, suffix: '₹' },
        { label: 'Dividend Yield', value: f.dividendYield, suffix: '%' },
        { label: 'Face Value', value: f.faceValue, suffix: '₹' },
      ],
    },
    {
      title: '52 Week Range',
      metrics: [
        { label: '52W High', value: f.high52Week, suffix: '₹', highlight: true },
        { label: '52W Low', value: f.low52Week, suffix: '₹', highlight: true },
        { label: 'Beta', value: f.beta, suffix: 'x' },
        { label: 'SMA 50', value: f.sma50, suffix: '₹' },
        { label: 'SMA 200', value: f.sma200, suffix: '₹' },
        { label: 'Avg Volume', value: f.avgVolume },
      ],
    },
  ];

  return (
    <div className={cn('bg-card', className)}>
      <div className="p-4">
        <h3 className="text-sm font-semibold text-foreground mb-3">Key Fundamentals</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sections.map((section) => (
            <div key={section.title} className="border border-border rounded-lg p-3">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                {section.title}
              </h4>
              <div className="space-y-0.5">
                {section.metrics.map((metric) => (
                  <MetricRow
                    key={metric.label}
                    label={metric.label}
                    value={metric.value}
                    suffix={metric.suffix}
                    highlight={metric.highlight}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
