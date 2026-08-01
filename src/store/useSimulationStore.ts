/**
 * Simulation Store
 * Manages paper trading / virtual portfolio
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { 
  SimulationOrder, 
  SimulationPortfolio, 
  SimulationPosition,
  SimulationConfig,
  SimulationMetrics,
  TradeJournalEntry,
  OrderType
} from '../types/simulation';
import { DEFAULT_SIMULATION_CONFIG, INDIAN_BROKERAGE_PRESETS } from '../types/simulation';

interface SimulationState {
  // Portfolio
  portfolio: SimulationPortfolio | null;
  positions: SimulationPosition[];
  orders: SimulationOrder[];
  
  // Config
  config: SimulationConfig;
  
  // Performance
  equityCurve: { date: number; portfolioValue: number; benchmarkValue?: number }[];
  metrics: SimulationMetrics | null;
  
  // Journal
  journalEntries: TradeJournalEntry[];
  
  // Loading states
  loading: {
    portfolio: boolean;
    orders: boolean;
    equityCurve: boolean;
  };
  
  // Error
  error: string | null;
  
  // Actions - Portfolio
  initializePortfolio: (initialCash?: number, name?: string) => void;
  updatePortfolio: (updates: Partial<SimulationPortfolio>) => void;
  resetPortfolio: () => void;
  
  // Actions - Positions
  addPosition: (position: Omit<SimulationPosition, 'id' | 'trades'>) => void;
  updatePosition: (symbol: string, updates: Partial<SimulationPosition>) => void;
  removePosition: (symbol: string) => void;
  closePosition: (symbol: string, price: number) => void;
  
  // Actions - Orders
  addOrder: (order: Omit<SimulationOrder, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateOrder: (orderId: string, updates: Partial<SimulationOrder>) => void;
  removeOrder: (orderId: string) => void;
  fillOrder: (orderId: string, fillPrice: number, fillQuantity: number) => void;
  
  // Actions - Config
  updateConfig: (config: Partial<SimulationConfig>) => void;
  resetConfig: () => void;
  applyBrokeragePreset: (preset: keyof typeof INDIAN_BROKERAGE_PRESETS) => void;
  
  // Actions - Performance
  setEquityCurve: (curve: { date: number; portfolioValue: number; benchmarkValue?: number }[]) => void;
  setMetrics: (metrics: SimulationMetrics | null) => void;
  calculatePerformance: () => void;
  
  // Actions - Journal
  addJournalEntry: (entry: Omit<TradeJournalEntry, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateJournalEntry: (entryId: string, updates: Partial<TradeJournalEntry>) => void;
  removeJournalEntry: (entryId: string) => void;
  
  // Actions - Loading
  setLoading: (key: keyof SimulationState['loading'], loading: boolean) => void;
  
  // Actions - Error
  setError: (error: string | null) => void;
  
  // Actions - Trade execution
  executeBuy: (symbol: string, name: string, exchange: 'NSE' | 'BSE', quantity: number, price: number, orderType?: OrderType, triggerPrice?: number) => { success: boolean; order?: SimulationOrder; error?: string };
  executeSell: (symbol: string, quantity: number, price: number, orderType?: OrderType, triggerPrice?: number) => { success: boolean; order?: SimulationOrder; error?: string };
  
  // Actions - Import/Export
  exportData: () => string;
  importData: (json: string) => { success: boolean; error?: string };
  
  // Reset
  reset: () => void;
}

const initialState = {
  portfolio: null,
  positions: [] as SimulationPosition[],
  orders: [] as SimulationOrder[],
  config: DEFAULT_SIMULATION_CONFIG,
  equityCurve: [],
  metrics: null,
  journalEntries: [] as TradeJournalEntry[],
  loading: {
    portfolio: false,
    orders: false,
    equityCurve: false,
  },
  error: null,
};

export const useSimulationStore = create<SimulationState>()(
  persist(
    (set, get) => ({
      ...initialState,
      
      // Portfolio
      initializePortfolio: (initialCash = 1000000, name = 'My Portfolio') => set({
        portfolio: {
          id: uuidv4(),
          name,
          cash: initialCash,
          initialCash,
          totalValue: initialCash,
          totalInvested: 0,
          availableCash: initialCash,
          usedMargin: 0,
          totalPnl: 0,
          totalPnlPercent: 0,
          dayPnl: 0,
          dayPnlPercent: 0,
          positions: [],
          orders: [],
          trades: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        positions: [],
        orders: [],
        equityCurve: [{ date: Date.now(), portfolioValue: initialCash }],
      }),
      
      updatePortfolio: (updates) => set((state) => ({
        portfolio: state.portfolio ? { ...state.portfolio, ...updates, updatedAt: Date.now() } : null,
      })),
      
      resetPortfolio: () => set((state) => {
        if (!state.portfolio) return state;
        return {
          portfolio: { 
            ...state.portfolio, 
            cash: state.portfolio.initialCash,
            totalValue: state.portfolio.initialCash,
            totalInvested: 0,
            availableCash: state.portfolio.initialCash,
            usedMargin: 0,
            totalPnl: 0,
            totalPnlPercent: 0,
            dayPnl: 0,
            dayPnlPercent: 0,
            positions: [],
            orders: [],
            trades: [],
            updatedAt: Date.now(),
          },
          positions: [],
          orders: [],
          equityCurve: [{ date: Date.now(), portfolioValue: state.portfolio.initialCash }],
          metrics: null,
        };
      }),
      
      // Positions
      addPosition: (position) => set((state) => ({
        positions: [...state.positions, { ...position, id: uuidv4(), trades: [] }],
      })),
      
      updatePosition: (symbol, updates) => set((state) => ({
        positions: state.positions.map((p) => 
          p.symbol === symbol ? { ...p, ...updates } : p
        ),
      })),
      
      removePosition: (symbol) => set((state) => ({
        positions: state.positions.filter((p) => p.symbol !== symbol),
      })),
      
      closePosition: (symbol, price) => set((state) => {
        const position = state.positions.find((p) => p.symbol === symbol);
        if (!position) return state;
        
        const pnl = (price - position.averagePrice) * position.quantity;
        const proceeds = price * position.quantity;
        
        const newPortfolio = state.portfolio ? {
          ...state.portfolio,
          cash: state.portfolio.cash + proceeds,
          totalPnl: state.portfolio.totalPnl + pnl,
          totalPnlPercent: ((state.portfolio.totalPnl + pnl) / state.portfolio.initialCash) * 100,
          updatedAt: Date.now(),
        } : null;
        
        const order: SimulationOrder = {
          id: uuidv4(),
          symbol: position.symbol,
          name: position.name,
          exchange: position.exchange,
          side: 'SELL',
          type: 'MARKET',
          quantity: position.quantity,
          price,
          timeInForce: 'DAY',
          status: 'FILLED',
          filledQuantity: position.quantity,
          averageFillPrice: price,
          commission: 0,
          gst: 0,
          stt: 0,
          stampDuty: 0,
          exchangeCharges: 0,
          sebiCharges: 0,
          totalCharges: 0,
          pnl,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          executedAt: Date.now(),
        };
        
        return {
          portfolio: newPortfolio,
          positions: state.positions.filter((p) => p.symbol !== symbol),
          orders: [...state.orders, order],
        };
      }),
      
      // Orders
      addOrder: (order) => set((state) => ({
        orders: [...state.orders, { ...order, id: uuidv4(), createdAt: Date.now(), updatedAt: Date.now() }],
      })),
      
      updateOrder: (orderId, updates) => set((state) => ({
        orders: state.orders.map((o) => o.id === orderId ? { ...o, ...updates, updatedAt: Date.now() } : o),
      })),
      
      removeOrder: (orderId) => set((state) => ({
        orders: state.orders.filter((o) => o.id !== orderId),
      })),
      
      fillOrder: (orderId, fillPrice, fillQuantity) => set((state) => {
        const order = state.orders.find((o) => o.id === orderId);
        if (!order) return state;
        
        const isBuy = order.side === 'BUY';
        const commission = fillQuantity * fillPrice * (state.config.brokeragePercent / 100);
        const gst = commission * (state.config.gstPercent / 100);
        const stt = isBuy ? 0 : fillQuantity * fillPrice * (state.config.sttPercent / 100);
        const stampDuty = isBuy ? fillQuantity * fillPrice * (state.config.stampDutyPercent / 100) : 0;
        const exchangeCharges = fillQuantity * fillPrice * (state.config.exchangeTxnChargesPercent / 100);
        const sebiCharges = fillQuantity * fillPrice * (state.config.sebiChargesPercent / 100);
        const totalCharges = commission + gst + stt + stampDuty + exchangeCharges + sebiCharges;
        
        const filledOrder: SimulationOrder = {
          ...order,
          status: 'FILLED',
          filledQuantity: fillQuantity,
          averageFillPrice: fillPrice,
          commission,
          gst,
          stt,
          stampDuty,
          exchangeCharges,
          sebiCharges,
          totalCharges,
          updatedAt: Date.now(),
          executedAt: Date.now(),
        };
        
        let newPortfolio = state.portfolio;
        let newPositions = state.positions;
        
        if (state.portfolio) {
          if (isBuy) {
            const cost = fillQuantity * fillPrice + totalCharges;
            newPortfolio = {
              ...state.portfolio,
              cash: state.portfolio.cash - cost,
              totalInvested: state.portfolio.totalInvested + fillQuantity * fillPrice,
              availableCash: state.portfolio.availableCash - cost,
              updatedAt: Date.now(),
            };
            
            const existingPosition = state.positions.find((p) => p.symbol === order.symbol);
            if (existingPosition) {
              const newQty = existingPosition.quantity + fillQuantity;
              const newAvgPrice = ((existingPosition.averagePrice * existingPosition.quantity) + (fillPrice * fillQuantity)) / newQty;
              newPositions = state.positions.map((p) => 
                p.symbol === order.symbol 
                  ? { ...p, quantity: newQty, averagePrice: newAvgPrice, investedValue: newAvgPrice * newQty }
                  : p
              );
            } else {
              newPositions = [...state.positions, {
                id: uuidv4(),
                symbol: order.symbol,
                name: order.name,
                exchange: order.exchange,
                quantity: fillQuantity,
                averagePrice: fillPrice,
                currentPrice: fillPrice,
                marketValue: fillQuantity * fillPrice,
                investedValue: fillQuantity * fillPrice,
                unrealizedPnl: 0,
                unrealizedPnlPercent: 0,
                realizedPnl: 0,
                totalPnl: 0,
                totalPnlPercent: 0,
                dayPnl: 0,
                dayPnlPercent: 0,
                firstBuyDate: Date.now(),
                lastTradeDate: Date.now(),
                trades: [filledOrder],
              }];
            }
          } else {
            const proceeds = fillQuantity * fillPrice - totalCharges;
            const position = state.positions.find((p) => p.symbol === order.symbol);
            const pnl = position ? (fillPrice - position.averagePrice) * fillQuantity - totalCharges : 0;
            
            newPortfolio = {
              ...state.portfolio,
              cash: state.portfolio.cash + proceeds,
              totalPnl: state.portfolio.totalPnl + pnl,
              totalPnlPercent: ((state.portfolio.totalPnl + pnl) / state.portfolio.initialCash) * 100,
              totalInvested: state.portfolio.totalInvested - (position?.averagePrice || 0) * fillQuantity,
              updatedAt: Date.now(),
            };
            
            if (position && position.quantity > fillQuantity) {
              newPositions = state.positions.map((p) => 
                p.symbol === order.symbol 
                  ? { ...p, quantity: p.quantity - fillQuantity, investedValue: p.averagePrice * (p.quantity - fillQuantity) }
                  : p
              );
            } else {
              newPositions = state.positions.filter((p) => p.symbol !== order.symbol);
            }
          }
        }
        
        return {
          portfolio: newPortfolio,
          positions: newPositions,
          orders: state.orders.map((o) => o.id === orderId ? filledOrder : o),
        };
      }),
      
      // Config
      updateConfig: (config) => set((state) => ({
        config: { ...state.config, ...config },
      })),
      
      resetConfig: () => set({ config: DEFAULT_SIMULATION_CONFIG }),
      
      applyBrokeragePreset: (preset) => set((state) => {
        const presetConfig = INDIAN_BROKERAGE_PRESETS[preset];
        return {
          config: { 
            ...state.config, 
            brokeragePercent: presetConfig.brokeragePercent,
            brokerageMin: presetConfig.brokerageMin,
            sttPercent: presetConfig.sttPercent,
            stampDutyPercent: presetConfig.stampDutyPercent,
            exchangeTxnChargesPercent: presetConfig.exchangeTxnChargesPercent,
            sebiChargesPercent: presetConfig.sebiChargesPercent,
          },
        };
      }),
      
      // Performance
      setEquityCurve: (equityCurve) => set({ equityCurve }),
      
      setMetrics: (metrics) => set({ metrics }),
      
      calculatePerformance: () => set((state) => {
        if (!state.portfolio || state.orders.length === 0) {
          return { metrics: null };
        }
        
        const filledOrders = state.orders.filter((o) => o.status === 'FILLED');
        const sellOrders = filledOrders.filter((o) => o.side === 'SELL');
        
        const winningTrades = sellOrders.filter((o) => (o.pnl || 0) > 0);
        const losingTrades = sellOrders.filter((o) => (o.pnl || 0) < 0);
        
        const totalReturn = state.portfolio.totalPnlPercent;
        const winRate = sellOrders.length > 0 ? (winningTrades.length / sellOrders.length) * 100 : 0;
        const avgWin = winningTrades.length > 0 
          ? winningTrades.reduce((sum, t) => sum + (t.pnl || 0), 0) / winningTrades.length 
          : 0;
        const avgLoss = losingTrades.length > 0 
          ? Math.abs(losingTrades.reduce((sum, t) => sum + (t.pnl || 0), 0) / losingTrades.length) 
          : 0;
        const profitFactor = avgLoss > 0 ? avgWin / avgLoss : 0;
        
        // Calculate max drawdown from equity curve
        let maxDrawdown = 0;
        let peak = state.equityCurve[0]?.portfolioValue || state.portfolio.initialCash;
        for (const point of state.equityCurve) {
          if (point.portfolioValue > peak) peak = point.portfolioValue;
          const drawdown = ((peak - point.portfolioValue) / peak) * 100;
          if (drawdown > maxDrawdown) maxDrawdown = drawdown;
        }
        
        // Simplified Sharpe ratio
        const riskFreeRate = 0.06;
        const returns = state.equityCurve.slice(1).map((point, i) => 
          (point.portfolioValue - state.equityCurve[i].portfolioValue) / state.equityCurve[i].portfolioValue
        );
        const avgReturn = returns.reduce((sum, r) => sum + r, 0) / (returns.length || 1);
        const stdDev = Math.sqrt(
          returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / (returns.length || 1)
        );
        const sharpeRatio = stdDev > 0 ? ((avgReturn * 252) - riskFreeRate) / (stdDev * Math.sqrt(252)) : 0;
        
        return {
          metrics: {
            totalReturn: state.portfolio.totalPnl,
            totalReturnPercent: totalReturn,
            annualizedReturn: totalReturn * (252 / Math.max(1, state.equityCurve.length)),
            cagr: 0,
            sharpeRatio,
            sortinoRatio: 0,
            calmarRatio: 0,
            informationRatio: 0,
            treynorRatio: 0,
            maxDrawdown: maxDrawdown / 100 * state.portfolio.totalValue,
            maxDrawdownPercent: maxDrawdown,
            maxDrawdownDuration: 0,
            currentDrawdown: 0,
            currentDrawdownPercent: 0,
            volatility: stdDev * Math.sqrt(252) * 100,
            downsideVolatility: 0,
            beta: 1,
            alpha: 0,
            var95: 0,
            cvar95: 0,
            totalTrades: sellOrders.length,
            winningTrades: winningTrades.length,
            losingTrades: losingTrades.length,
            breakevenTrades: sellOrders.length - winningTrades.length - losingTrades.length,
            winRate,
            avgWin,
            avgLoss,
            avgWinPercent: 0,
            avgLossPercent: 0,
            profitFactor,
            expectancy: 0,
            expectancyPercent: 0,
            maxConsecutiveWins: 0,
            maxConsecutiveLosses: 0,
            largestWin: winningTrades.length > 0 ? Math.max(...winningTrades.map(t => t.pnl || 0)) : 0,
            largestLoss: losingTrades.length > 0 ? Math.min(...losingTrades.map(t => t.pnl || 0)) : 0,
            largestWinPercent: 0,
            largestLossPercent: 0,
            avgHoldTime: 0,
            avgHoldTimeWinners: 0,
            avgHoldTimeLosers: 0,
            currentHoldings: state.positions.length,
            longPositions: state.positions.filter(p => p.quantity > 0).length,
            shortPositions: state.positions.filter(p => p.quantity < 0).length,
            cashPercent: state.portfolio ? (state.portfolio.cash / state.portfolio.totalValue) * 100 : 100,
            investedPercent: state.portfolio ? (state.portfolio.totalInvested / state.portfolio.totalValue) * 100 : 0,
            sectorAllocation: [],
            stockAllocation: [],
            topHoldings: [],
            concentrationRisk: 0,
            benchmarkSymbol: 'NIFTY 50',
            benchmarkReturn: 0,
            excessReturn: 0,
            trackingError: 0,
            upCapture: 0,
            downCapture: 0,
            correlation: 0,
            rSquared: 0,
            periodStart: state.equityCurve[0]?.date || Date.now(),
            periodEnd: state.equityCurve[state.equityCurve.length - 1]?.date || Date.now(),
            tradingDays: state.equityCurve.length,
          },
        };
      }),
      
      // Journal
      addJournalEntry: (entry) => set((state) => ({
        journalEntries: [...state.journalEntries, { ...entry, id: uuidv4(), createdAt: Date.now(), updatedAt: Date.now() }],
      })),
      
      updateJournalEntry: (entryId, updates) => set((state) => ({
        journalEntries: state.journalEntries.map((e) => e.id === entryId ? { ...e, ...updates, updatedAt: Date.now() } : e),
      })),
      
      removeJournalEntry: (entryId) => set((state) => ({
        journalEntries: state.journalEntries.filter((e) => e.id !== entryId),
      })),
      
      // Loading
      setLoading: (key, loading) => set((state) => ({
        loading: { ...state.loading, [key]: loading },
      })),
      
      // Error
      setError: (error) => set({ error }),
      
      // Trade execution
      executeBuy: (symbol, name, exchange, quantity, price, orderType = 'MARKET', triggerPrice) => {
        const state = get();
        const estimatedCost = quantity * price;
        const commission = Math.max(estimatedCost * (state.config.brokeragePercent / 100), state.config.brokerageMin);
        const gst = commission * (state.config.gstPercent / 100);
        const stampDuty = estimatedCost * (state.config.stampDutyPercent / 100);
        const exchangeCharges = estimatedCost * (state.config.exchangeTxnChargesPercent / 100);
        const sebiCharges = estimatedCost * (state.config.sebiChargesPercent / 100);
        const totalCharges = commission + gst + stampDuty + exchangeCharges + sebiCharges;
        const requiredCash = estimatedCost + totalCharges;
        
        if (!state.portfolio || state.portfolio.availableCash < requiredCash) {
          return { success: false, error: 'Insufficient funds' };
        }
        
        const order: SimulationOrder = {
          id: uuidv4(),
          symbol,
          name,
          exchange,
          side: 'BUY',
          type: orderType,
          quantity,
          price: orderType === 'LIMIT' ? price : undefined,
          triggerPrice,
          timeInForce: 'DAY',
          status: orderType === 'MARKET' ? 'FILLED' : 'PENDING',
          filledQuantity: 0,
          averageFillPrice: 0,
          commission: 0,
          gst: 0,
          stt: 0,
          stampDuty: 0,
          exchangeCharges: 0,
          sebiCharges: 0,
          totalCharges: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        
        if (orderType === 'MARKET') {
          get().fillOrder(order.id, price, quantity);
        } else {
          set((state) => ({ orders: [...state.orders, order] }));
        }
        
        return { success: true, order };
      },
      
      executeSell: (symbol, quantity, price, orderType = 'MARKET', triggerPrice) => {
        const state = get();
        const position = state.positions.find((p) => p.symbol === symbol && p.quantity >= quantity);
        
        if (!position) {
          return { success: false, error: 'Insufficient quantity' };
        }
        
        const order: SimulationOrder = {
          id: uuidv4(),
          symbol,
          name: position.name,
          exchange: position.exchange,
          side: 'SELL',
          type: orderType,
          quantity,
          price: orderType === 'LIMIT' ? price : undefined,
          triggerPrice,
          timeInForce: 'DAY',
          status: orderType === 'MARKET' ? 'FILLED' : 'PENDING',
          filledQuantity: 0,
          averageFillPrice: 0,
          commission: 0,
          gst: 0,
          stt: 0,
          stampDuty: 0,
          exchangeCharges: 0,
          sebiCharges: 0,
          totalCharges: 0,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        
        if (orderType === 'MARKET') {
          get().fillOrder(order.id, price, quantity);
        } else {
          set((state) => ({ orders: [...state.orders, order] }));
        }
        
        return { success: true, order };
      },
      
      // Import/Export
      exportData: () => {
        const state = get();
        return JSON.stringify({
          portfolio: state.portfolio,
          positions: state.positions,
          orders: state.orders,
          config: state.config,
          equityCurve: state.equityCurve,
          journalEntries: state.journalEntries,
          exportedAt: Date.now(),
        }, null, 2);
      },
      
      importData: (json) => {
        try {
          const data = JSON.parse(json);
          if (data.portfolio && Array.isArray(data.positions) && Array.isArray(data.orders)) {
            set({
              portfolio: data.portfolio,
              positions: data.positions,
              orders: data.orders,
              config: data.config || get().config,
              equityCurve: data.equityCurve || get().equityCurve,
              journalEntries: data.journalEntries || get().journalEntries,
            });
            return { success: true };
          }
          return { success: false, error: 'Invalid format' };
        } catch {
          return { success: false, error: 'Invalid JSON' };
        }
      },
      
      // Reset
      reset: () => set(initialState),
    }),
    {
      name: 'indimarkets-simulation',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        portfolio: state.portfolio,
        positions: state.positions,
        orders: state.orders,
        config: state.config,
        equityCurve: state.equityCurve,
        journalEntries: state.journalEntries,
      }),
    }
  )
);

export default useSimulationStore;