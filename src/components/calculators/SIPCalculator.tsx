import { useState, useMemo } from 'react';
import { IndianRupee } from 'lucide-react';
import { formatINR } from '@/utils/formatters';
import type { SIPInput, SIPResult } from '@/types/stock';

function calculateSIP(input: SIPInput): SIPResult {
  const r = input.expectedReturn / 100 / 12;
  const n = input.timePeriod * 12;
  const stepUp = input.stepUpPercent || 0;

  let totalInvested = 0;
  let totalValue = 0;
  const yearlyBreakdown: SIPResult['yearlyBreakdown'] = [];
  let currentMonthly = input.monthlyInvestment;

  for (let year = 1; year <= input.timePeriod; year++) {
    let yearInvested = 0;
    let yearValue = 0;

    for (let month = 0; month < 12; month++) {
      const monthIndex = (year - 1) * 12 + month;
      if (stepUp > 0 && month === 0 && year > 1) {
        currentMonthly *= 1 + stepUp / 100;
      }
      yearInvested += currentMonthly;
      const remainingMonths = n - monthIndex - 1;
      yearValue += currentMonthly * Math.pow(1 + r, remainingMonths + 1);
    }

    totalInvested += yearInvested;
    totalValue = yearValue;

    yearlyBreakdown.push({
      year,
      invested: totalInvested,
      returns: totalValue - totalInvested,
      value: totalValue,
    });
  }

  if (stepUp > 0) {
    let finalMonthly = input.monthlyInvestment;
    for (let y = 1; y < input.timePeriod; y++) finalMonthly *= 1 + stepUp / 100;
    const lastYearMonths = n - (input.timePeriod - 1) * 12;
    for (let m = 0; m < lastYearMonths; m++) {
      totalInvested += finalMonthly;
      totalValue += finalMonthly * Math.pow(1 + r, lastYearMonths - m);
    }
  } else {
    totalInvested = input.monthlyInvestment * n;
    totalValue = input.monthlyInvestment * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
  }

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
          <label className="text-xs text-muted-foreground mb-1 block">Monthly Investment</label>
          <div className="relative">
            <IndianRupee className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="number"
              value={input.monthlyInvestment}
              onChange={(e) => setInput({ ...input, monthlyInvestment: Number(e.target.value) })}
              className="w-full pl-8 pr-3 py-2 text-sm rounded-lg border border-border bg-background text-foreground"
            />
          </div>
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Expected Return (% p.a.)</label>
          <input
            type="number"
            value={input.expectedReturn}
            onChange={(e) => setInput({ ...input, expectedReturn: Number(e.target.value) })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-border bg-background text-foreground"
          />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Time Period (Years)</label>
          <input
            type="number"
            value={input.timePeriod}
            onChange={(e) => setInput({ ...input, timePeriod: Number(e.target.value) })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-border bg-background text-foreground"
          />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Annual Step-up (%)</label>
          <input
            type="number"
            value={input.stepUpPercent || 0}
            onChange={(e) => setInput({ ...input, stepUpPercent: Number(e.target.value) })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-border bg-background text-foreground"
          />
        </div>
      </div>

      {/* Results */}
      <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-muted/30">
        <div>
          <p className="text-xs text-muted-foreground">Invested</p>
          <p className="text-lg font-bold">{formatINR(result.totalInvested)}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Returns</p>
          <p className="text-lg font-bold text-green-500">{formatINR(result.estimatedReturns)}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Total Value</p>
          <p className="text-lg font-bold text-primary">{formatINR(result.totalValue)}</p>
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
                <td className="px-2 py-1.5 text-right">{formatINR(row.invested)}</td>
                <td className="px-2 py-1.5 text-right text-green-500">{formatINR(row.returns)}</td>
                <td className="px-2 py-1.5 text-right font-medium">{formatINR(row.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
