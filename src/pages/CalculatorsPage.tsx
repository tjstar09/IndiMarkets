import { useState } from 'react';
import { Calculator, PiggyBank, TrendingUp, BarChart3 } from 'lucide-react';
import { cn } from '@/utils/cn';
import { SIPCalculator, LumpsumCalculator, ReturnsCalculator } from '@/components/calculators';

type CalcTab = 'sip' | 'lumpsum' | 'returns';

export function CalculatorsPage() {
  const [activeTab, setActiveTab] = useState<CalcTab>('sip');

  const tabs: { id: CalcTab; label: string; icon: React.ReactNode }[] = [
    { id: 'sip', label: 'SIP', icon: <PiggyBank className="h-4 w-4" /> },
    { id: 'lumpsum', label: 'Lumpsum', icon: <TrendingUp className="h-4 w-4" /> },
    { id: 'returns', label: 'Returns', icon: <BarChart3 className="h-4 w-4" /> },
  ];

  return (
    <div className="p-4 space-y-6 max-w-2xl">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-primary/10">
          <Calculator className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Calculators</h1>
          <p className="text-sm text-muted-foreground">Investment planning tools</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-border">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors',
              activeTab === tab.id
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            )}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Calculator Content */}
      <div className="rounded-xl border border-border p-4">
        {activeTab === 'sip' && <SIPCalculator />}
        {activeTab === 'lumpsum' && <LumpsumCalculator />}
        {activeTab === 'returns' && <ReturnsCalculator />}
      </div>
    </div>
  );
}
