import { useState, useMemo, useId } from 'react';
import { IndianRupee } from 'lucide-react';
import { formatINR } from '@/utils/formatters';
import type { LumpsumInput, LumpsumResult } from '@/types/stock';

function calculateLumpsum(input: LumpsumInput): LumpsumResult {
  const r = input.expectedReturn / 100;
  const n = input.timePeriod;
  const totalValue = input.initialInvestment * Math.pow(1 + r, n);

  const yearlyBreakdown: LumpsumResult['yearlyBreakdown'] = [];
  for (let year = 1; year <= n; year++) {
    const value = input.initialInvestment * Math.pow(1 + r, year);
    yearlyBreakdown.push({ year, value, returns: value - input.initialInvestment });
  }

  const inflationAdjusted = input.inflationRate
    ? {
        totalValue: totalValue / Math.pow(1 + input.inflationRate / 100, n),
        purchasingPower: totalValue / Math.pow(1 + input.inflationRate / 100, n),
      }
    : undefined;

  return {
    initialInvestment: input.initialInvestment,
    estimatedReturns: totalValue - input.initialInvestment,
    totalValue,
    yearlyBreakdown,
    inflationAdjusted,
  };
}

export function LumpsumCalculator() {
  const formId = useId();
  const [input, setInput] = useState<LumpsumInput>({
    initialInvestment: 500000,
    expectedReturn: 12,
    timePeriod: 10,
    inflationRate: 0,
  });

  const result = useMemo(() => calculateLumpsum(input), [input]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label htmlFor={`${formId}-investment`} className="text-xs text-muted-foreground mb-1 block">Initial Investment</label>
          <div className="relative">
            <IndianRupee className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
            <input
              id={`${formId}-investment`}
              type="number"
              name="initialInvestment"
              inputMode="numeric"
              value={input.initialInvestment}
              onChange={(e) => setInput({ ...input, initialInvestment: Number(e.target.value) })}
              className="w-full pl-8 pr-3 py-2 text-sm rounded-lg border border-border bg-background text-foreground"
            />
          </div>
        </div>
        <div>
          <label htmlFor={`${formId}-return`} className="text-xs text-muted-foreground mb-1 block">Expected Return (% p.a.)</label>
          <input
            id={`${formId}-return`}
            type="number"
            name="expectedReturn"
            inputMode="decimal"
            value={input.expectedReturn}
            onChange={(e) => setInput({ ...input, expectedReturn: Number(e.target.value) })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-border bg-background text-foreground"
          />
        </div>
        <div>
          <label htmlFor={`${formId}-years`} className="text-xs text-muted-foreground mb-1 block">Time Period (Years)</label>
          <input
            id={`${formId}-years`}
            type="number"
            name="timePeriod"
            inputMode="numeric"
            min={1}
            value={input.timePeriod}
            onChange={(e) => setInput({ ...input, timePeriod: Number(e.target.value) })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-border bg-background text-foreground"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-muted/30">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">Invested</p>
          <p className="text-sm sm:text-base lg:text-lg font-bold tabular-nums break-all">{formatINR(result.initialInvestment)}</p>
        </div>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">Returns</p>
          <p className={`text-sm sm:text-base lg:text-lg font-bold tabular-nums break-all ${result.estimatedReturns >= 0 ? 'text-green-500' : 'text-red-500'}`}>{formatINR(result.estimatedReturns)}</p>
        </div>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">Total Value</p>
          <p className="text-sm sm:text-base lg:text-lg font-bold text-primary tabular-nums break-all">{formatINR(result.totalValue)}</p>
        </div>
      </div>

      <div className="max-h-64 overflow-y-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border">
              <th className="px-2 py-1.5 text-left text-muted-foreground">Year</th>
              <th className="px-2 py-1.5 text-right text-muted-foreground">Returns</th>
              <th className="px-2 py-1.5 text-right text-muted-foreground">Value</th>
            </tr>
          </thead>
          <tbody>
            {result.yearlyBreakdown.map((row) => (
              <tr key={row.year} className="border-b border-border/50">
                <td className="px-2 py-1.5 font-medium">{row.year}</td>
                <td className={`px-2 py-1.5 text-right tabular-nums ${row.returns >= 0 ? 'text-green-500' : 'text-red-500'}`}>{formatINR(row.returns)}</td>
                <td className="px-2 py-1.5 text-right font-medium tabular-nums">{formatINR(row.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
