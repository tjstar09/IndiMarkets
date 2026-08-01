import { useState } from 'react';
import { Play, RotateCcw, Settings, TrendingUp, BarChart3 } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useSimulationStore } from '@/store/useSimulationStore';
import {
  PortfolioSummary,
  PositionsTable,
  TradeForm,
  OrdersTable,
} from '@/components/simulation';
import { INDIAN_BROKERAGE_PRESETS } from '@/types/simulation';

type Tab = 'portfolio' | 'trade' | 'orders' | 'settings';

export function SimulationPage() {
  const {
    portfolio,
    positions,
    orders,
    config,
    metrics,
    initializePortfolio,
    resetPortfolio,
    applyBrokeragePreset,
    closePosition,
    calculatePerformance,
  } = useSimulationStore();

  const [activeTab, setActiveTab] = useState<Tab>('portfolio');

  const handleInit = () => {
    initializePortfolio(1000000, 'My Portfolio');
  };

  const handleClose = (symbol: string) => {
    const pos = positions.find((p) => p.symbol === symbol);
    if (pos) {
      closePosition(symbol, pos.currentPrice);
    }
  };

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'portfolio', label: 'Portfolio', icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'trade', label: 'Trade', icon: <TrendingUp className="h-4 w-4" /> },
    { id: 'orders', label: 'Orders', icon: <Play className="h-4 w-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
  ];

  if (!portfolio) {
    return (
      <div className="p-4 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <TrendingUp className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Paper Trading</h1>
              <p className="text-sm text-muted-foreground">Virtual portfolio simulation</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center py-20 rounded-xl border border-border">
          <div className="p-4 rounded-full bg-primary/10 mb-4">
            <Play className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-xl font-bold mb-2">Start Paper Trading</h2>
          <p className="text-sm text-muted-foreground mb-6 text-center max-w-md">
            Practice trading with virtual money. Test strategies, learn risk management,
            and track your performance without risking real capital.
          </p>
          <button
            onClick={handleInit}
            className="flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
          >
            <Play className="h-4 w-4" />
            Initialize with ₹10,00,000
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <TrendingUp className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Paper Trading</h1>
            <p className="text-sm text-muted-foreground">{portfolio.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => { calculatePerformance(); }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <BarChart3 className="h-4 w-4" />
            Metrics
          </button>
          <button
            onClick={resetPortfolio}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg border border-border text-red-500 hover:bg-red-500/10 transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
        </div>
      </div>

      {/* Portfolio Summary */}
      <PortfolioSummary portfolio={portfolio} />

      {/* Metrics Summary */}
      {metrics && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="p-3 rounded-lg border border-border">
            <p className="text-xs text-muted-foreground">Win Rate</p>
            <p className="text-sm font-bold">{metrics.winRate.toFixed(1)}%</p>
          </div>
          <div className="p-3 rounded-lg border border-border">
            <p className="text-xs text-muted-foreground">Profit Factor</p>
            <p className="text-sm font-bold">{metrics.profitFactor.toFixed(2)}</p>
          </div>
          <div className="p-3 rounded-lg border border-border">
            <p className="text-xs text-muted-foreground">Sharpe Ratio</p>
            <p className="text-sm font-bold">{metrics.sharpeRatio.toFixed(2)}</p>
          </div>
          <div className="p-3 rounded-lg border border-border">
            <p className="text-xs text-muted-foreground">Max Drawdown</p>
            <p className="text-sm font-bold text-red-500">{metrics.maxDrawdownPercent.toFixed(1)}%</p>
          </div>
          <div className="p-3 rounded-lg border border-border">
            <p className="text-xs text-muted-foreground">Total Trades</p>
            <p className="text-sm font-bold">{metrics.totalTrades}</p>
          </div>
        </div>
      )}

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

      {/* Tab Content */}
      <div className="rounded-xl border border-border overflow-hidden">
        {activeTab === 'portfolio' && (
          <PositionsTable positions={positions} onClosePosition={handleClose} />
        )}

        {activeTab === 'trade' && (
          <div className="p-4 max-w-md">
            <TradeForm />
          </div>
        )}

        {activeTab === 'orders' && (
          <OrdersTable orders={orders} />
        )}

        {activeTab === 'settings' && (
          <div className="p-4 space-y-4">
            <h3 className="text-sm font-semibold">Brokerage Preset</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(Object.keys(INDIAN_BROKERAGE_PRESETS) as Array<keyof typeof INDIAN_BROKERAGE_PRESETS>).map(
                (preset) => (
                  <button
                    key={preset}
                    onClick={() => applyBrokeragePreset(preset)}
                    className={cn(
                      'p-3 rounded-lg border text-left transition-colors',
                      config.brokeragePercent === INDIAN_BROKERAGE_PRESETS[preset].brokeragePercent
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:bg-muted'
                    )}
                  >
                    <p className="text-sm font-medium">{preset}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {INDIAN_BROKERAGE_PRESETS[preset].brokeragePercent}% brokerage
                    </p>
                  </button>
                )
              )}
            </div>

            <div className="pt-4 border-t border-border">
              <h3 className="text-sm font-semibold mb-3">Charge Breakdown</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Brokerage</span>
                    <span>{config.brokeragePercent}% (min ₹{config.brokerageMin})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">STT</span>
                    <span>{config.sttPercent}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Stamp Duty</span>
                    <span>{config.stampDutyPercent}%</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">GST</span>
                    <span>{config.gstPercent}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Exchange Charges</span>
                    <span>{config.exchangeTxnChargesPercent}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">SEBI Charges</span>
                    <span>{config.sebiChargesPercent}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
