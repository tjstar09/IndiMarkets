import { useState, useMemo, useId } from 'react';
import { IndianRupee } from 'lucide-react';
import { cn } from '@/utils/cn';
import { formatINR } from '@/utils/formatters';

interface Investment {
  amount: number;
  date: string;
}

export function ReturnsCalculator() {
  const formId = useId();
  const [investments, setInvestments] = useState<Investment[]>([
    { amount: 100000, date: '2022-01-15' },
    { amount: 50000, date: '2022-06-20' },
  ]);
  const [currentValue, setCurrentValue] = useState(250000);

  const result = useMemo(() => {
    const totalInvested = investments.reduce((sum, inv) => sum + inv.amount, 0);
    const profitLoss = currentValue - totalInvested;
    const absoluteReturn = totalInvested > 0 ? ((currentValue - totalInvested) / totalInvested) * 100 : 0;

    // Simple CAGR calculation
    const dates = investments.map((inv) => new Date(inv.date).getTime());
    const earliestDate = Math.min(...dates);
    const holdingDays = (Date.now() - earliestDate) / (1000 * 60 * 60 * 24);
    const years = holdingDays / 365;
    const cagr = years > 0 ? (Math.pow(currentValue / totalInvested, 1 / years) - 1) * 100 : 0;

    return {
      totalInvested,
      currentValue,
      profitLoss,
      absoluteReturn,
      cagr,
      holdingDays: Math.round(holdingDays),
      years: years.toFixed(1),
    };
  }, [investments, currentValue]);

  const addInvestment = () => {
    setInvestments([...investments, { amount: 0, date: new Date().toISOString().split('T')[0] }]);
  };

  const updateInvestment = (index: number, field: keyof Investment, value: string | number) => {
    const updated = [...investments];
    updated[index] = { ...updated[index], [field]: value };
    setInvestments(updated);
  };

  const removeInvestment = (index: number) => {
    setInvestments(investments.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      {/* Investments List */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs text-muted-foreground">Investments</label>
          <button
            onClick={addInvestment}
            className="text-xs text-primary hover:text-primary/80 transition-colors"
          >
            + Add
          </button>
        </div>
        {investments.map((inv, i) => (
          <div key={i} className="flex items-center gap-2">
            <input
              type="date"
              value={inv.date}
              onChange={(e) => updateInvestment(i, 'date', e.target.value)}
              aria-label={`Investment ${i + 1} date`}
              name={`investment-date-${i}`}
              className="flex-1 px-2 py-1.5 text-xs rounded border border-border bg-background text-foreground"
            />
            <div className="relative flex-1">
              <IndianRupee className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" aria-hidden="true" />
              <input
                type="number"
                value={inv.amount}
                onChange={(e) => updateInvestment(i, 'amount', Number(e.target.value))}
                aria-label={`Investment ${i + 1} amount`}
                name={`investment-amount-${i}`}
                inputMode="numeric"
                className="w-full pl-6 pr-2 py-1.5 text-xs rounded border border-border bg-background text-foreground"
              />
            </div>
            {investments.length > 1 && (
              <button
                onClick={() => removeInvestment(i)}
                aria-label={`Remove investment ${i + 1}`}
                className="text-xs text-red-500 hover:text-red-400 transition-colors"
              >
                ✕
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Current Value */}
      <div>
        <label htmlFor={`${formId}-current-value`} className="text-xs text-muted-foreground mb-1 block">Current Value</label>
        <div className="relative">
          <IndianRupee className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
          <input
            id={`${formId}-current-value`}
            type="number"
            name="currentValue"
            inputMode="numeric"
            value={currentValue}
            onChange={(e) => setCurrentValue(Number(e.target.value))}
            className="w-full pl-8 pr-3 py-2 text-sm rounded-lg border border-border bg-background text-foreground"
          />
        </div>
      </div>

      {/* Results */}
      <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-muted/30">
        <div>
          <p className="text-xs text-muted-foreground">Total Invested</p>
          <p className="text-lg font-bold">{formatINR(result.totalInvested)}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Current Value</p>
          <p className="text-lg font-bold">{formatINR(result.currentValue)}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Profit/Loss</p>
          <p className={cn('text-lg font-bold', result.profitLoss >= 0 ? 'text-green-500' : 'text-red-500')}>
            {result.profitLoss >= 0 ? '+' : ''}{formatINR(result.profitLoss)}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Returns</p>
          <p className={cn('text-lg font-bold', result.absoluteReturn >= 0 ? 'text-green-500' : 'text-red-500')}>
            {result.absoluteReturn >= 0 ? '+' : ''}{result.absoluteReturn.toFixed(2)}%
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">CAGR</p>
          <p className="text-lg font-bold text-primary">{result.cagr.toFixed(2)}%</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Holding Period</p>
          <p className="text-lg font-bold">{result.years} years</p>
        </div>
      </div>
    </div>
  );
}
