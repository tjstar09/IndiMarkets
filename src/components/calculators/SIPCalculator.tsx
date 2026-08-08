import { useState, useMemo, useId } from 'react';
import { IndianRupee } from 'lucide-react';
import { formatINR } from '@/utils/formatters';
import type { SIPInput, SIPResult } from '@/types/stock';

function calculateSIP(input: SIPInput): SIPResult {
  const r = input.expectedReturn / 100 / 12;

  let totalInvested = 0;
  let balance = 0;
  const yearlyBreakdown: SIPResult['yearlyBreakdown'] = [];

  for (let year = 1; year <= input.timePeriod; year++) {
    const monthlyAmount = input.monthlyInvestment * Math.pow(1 + (input.stepUpPercent || 0) / 100, year - 1);
    let yearInvested = 0;

    for (let month = 0; month < 12; month++) {
      balance = (balance + monthlyAmount) * (1 + r);
      yearInvested += monthlyAmount;
    }

    totalInvested += yearInvested;

    yearlyBreakdown.push({
      year,
      invested: totalInvested,
      returns: balance - totalInvested,
      value: balance,
    });
  }

  const totalValue = balance;
  const inflationAdjusted = input.inflationRate
    ? {
        totalValue: totalValue / Math.pow(1 + input.inflationRate / 100, input.timePeriod),
        purchasingPower: totalValue / Math.pow(1 + input.inflationRate / 100, input.timePeriod),
      }
    : undefined;

  return {
    totalInvested,
    estimatedReturns: totalValue - totalInvested,
    totalValue,
    yearlyBreakdown,
    inflationAdjusted,
  };
}

export function SIPCalculator() {
  const formId = useId();
  const [input, setInput] = useState<SIPInput>({
    monthlyInvestment: 10000,
    expectedReturn: 12,
    timePeriod: 10,
    stepUpPercent: 0,
    inflationRate: 0,
  });

  const result = useMemo(() => calculateSIP(input), [input]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor={`${formId}-monthly`} className="text-xs text-muted-foreground mb-1 block">Monthly Investment</label>
          <div className="relative">
            <IndianRupee className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
            <input
              id={`${formId}-monthly`}
              type="number"
              name="monthlyInvestment"
              inputMode="numeric"
              value={input.monthlyInvestment}
              onChange={(e) => setInput({ ...input, monthlyInvestment: Number(e.target.value) })}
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
        <div>
          <label htmlFor={`${formId}-stepup`} className="text-xs text-muted-foreground mb-1 block">Annual Step-up (%)</label>
          <input
            id={`${formId}-stepup`}
            type="number"
            name="stepUpPercent"
            inputMode="decimal"
            value={input.stepUpPercent || 0}
            onChange={(e) => setInput({ ...input, stepUpPercent: Number(e.target.value) })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-border bg-background text-foreground"
          />
        </div>
      </div>

      {/* Results */}
      <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-muted/30">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">Invested</p>
          <p className="text-sm sm:text-base lg:text-lg font-bold tabular-nums break-all">{formatINR(result.totalInvested)}</p>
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

      {/* Yearly Breakdown */}
      <div className="max-h-64 overflow-y-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border">
              <th className="px-2 py-1.5 text-left text-muted-foreground">Year</th>
              <th className="px-2 py-1.5 text-right text-muted-foreground">Invested</th>
              <th className="px-2 py-1.5 text-right text-muted-foreground">Returns</th>
              <th className="px-2 py-1.5 text-right text-muted-foreground">Value</th>
            </tr>
          </thead>
          <tbody>
            {result.yearlyBreakdown.map((row) => (
              <tr key={row.year} className="border-b border-border/50">
                <td className="px-2 py-1.5 font-medium">{row.year}</td>
                <td className="px-2 py-1.5 text-right tabular-nums">{formatINR(row.invested)}</td>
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
