import { useId, useState } from 'react';
import { ShoppingCart, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';
import { cn } from '@/utils/cn';
import { formatINR } from '@/utils/formatters';
import { useSimulationStore } from '@/store/useSimulationStore';
import { SearchAutocomplete } from '@/components/common/SearchAutocomplete';

interface TradeFormProps {
  defaultSymbol?: string;
  defaultExchange?: 'NSE' | 'BSE';
  onTradeComplete?: () => void;
  className?: string;
}

export function TradeForm({
  defaultSymbol = '',
  defaultExchange = 'NSE',
  onTradeComplete,
  className,
}: TradeFormProps) {
  const { portfolio, executeBuy, executeSell } = useSimulationStore();
  const formId = useId();
  const [side, setSide] = useState<'BUY' | 'SELL'>('BUY');
  const [symbol, setSymbol] = useState(defaultSymbol);
  const [exchange, setExchange] = useState<'NSE' | 'BSE'>(defaultExchange);
  const [quantity, setQuantity] = useState<number>(1);
  const [price, setPrice] = useState<number>(0);
  const [orderType, setOrderType] = useState<'MARKET' | 'LIMIT'>('MARKET');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!symbol.trim()) {
      setError('Symbol is required');
      return;
    }
    if (quantity <= 0) {
      setError('Quantity must be positive');
      return;
    }
    if (orderType === 'LIMIT' && price <= 0) {
      setError('Price must be positive for limit orders');
      return;
    }

    const executionPrice = orderType === 'MARKET' ? (price || 100) : price;

    if (side === 'BUY') {
      const result = executeBuy(symbol.toUpperCase(), symbol.toUpperCase(), exchange, quantity, executionPrice, orderType);
      if (!result.success) {
        setError(result.error || 'Order failed');
        return;
      }
    } else {
      const result = executeSell(symbol.toUpperCase(), quantity, executionPrice, orderType);
      if (!result.success) {
        setError(result.error || 'Order failed');
        return;
      }
    }

    onTradeComplete?.();
  };

  return (
    <form onSubmit={handleSubmit} className={cn('space-y-4', className)}>
      {/* Side Toggle */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setSide('BUY')}
          aria-pressed={side === 'BUY'}
          className={cn(
            'flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-colors',
            side === 'BUY'
              ? 'bg-green-500 text-white'
              : 'bg-green-500/10 text-green-500 hover:bg-green-500/20'
          )}
        >
          <ArrowUpCircle className="h-4 w-4" />
          Buy
        </button>
        <button
          type="button"
          onClick={() => setSide('SELL')}
          aria-pressed={side === 'SELL'}
          className={cn(
            'flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-colors',
            side === 'SELL'
              ? 'bg-red-500 text-white'
              : 'bg-red-500/10 text-red-500 hover:bg-red-500/20'
          )}
        >
          <ArrowDownCircle className="h-4 w-4" />
          Sell
        </button>
      </div>

      {/* Symbol & Exchange */}
      <div className="grid grid-cols-3 gap-2">
        <div className="col-span-2 relative">
          <label htmlFor={`${formId}-symbol`} className="text-xs text-muted-foreground mb-1 block">Symbol</label>
          <input
            id={`${formId}-symbol`}
            type="text"
            value={symbol}
            onChange={(e) => setSymbol(e.target.value)}
            placeholder="RELIANCE"
            autoComplete="off"
            name="symbol"
            spellCheck={false}
            className="w-full px-3 py-2 text-sm rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
          <SearchAutocomplete
            query={symbol}
            onSelect={(sym) => {
              setSymbol(sym);
            }}
            variant="compact"
            footerText="Select a stock"
            maxResults={6}
            className="w-[calc(200%-0.5rem)]"
          />
        </div>
        <div>
          <label htmlFor={`${formId}-exchange`} className="text-xs text-muted-foreground mb-1 block">Exchange</label>
          <select
            id={`${formId}-exchange`}
            value={exchange}
            onChange={(e) => setExchange(e.target.value as 'NSE' | 'BSE')}
            name="exchange"
            className="w-full px-3 py-2 text-sm rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value="NSE">NSE</option>
            <option value="BSE">BSE</option>
          </select>
        </div>
      </div>

      {/* Order Type */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setOrderType('MARKET')}
          aria-pressed={orderType === 'MARKET'}
          className={cn(
            'flex-1 py-1.5 text-xs rounded-lg border transition-colors',
            orderType === 'MARKET'
              ? 'bg-primary text-primary-foreground border-primary'
              : 'border-border text-muted-foreground hover:text-foreground'
          )}
        >
          Market
        </button>
        <button
          type="button"
          onClick={() => setOrderType('LIMIT')}
          aria-pressed={orderType === 'LIMIT'}
          className={cn(
            'flex-1 py-1.5 text-xs rounded-lg border transition-colors',
            orderType === 'LIMIT'
              ? 'bg-primary text-primary-foreground border-primary'
              : 'border-border text-muted-foreground hover:text-foreground'
          )}
        >
          Limit
        </button>
      </div>

      {/* Quantity & Price */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor={`${formId}-quantity`} className="text-xs text-muted-foreground mb-1 block">Quantity</label>
          <input
            id={`${formId}-quantity`}
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            min={1}
            name="quantity"
            inputMode="numeric"
            className="w-full px-3 py-2 text-sm rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
        <div>
          <label htmlFor={`${formId}-price`} className="text-xs text-muted-foreground mb-1 block">
            Price {orderType === 'MARKET' && <span className="text-muted-foreground/50">(est.)</span>}
          </label>
          <input
            id={`${formId}-price`}
            type="number"
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
            min={0}
            step={0.01}
            name="price"
            inputMode="decimal"
            className="w-full px-3 py-2 text-sm rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
      </div>

      {/* Order Summary */}
      {price > 0 && quantity > 0 && (
        <div className="p-3 rounded-lg bg-muted/30 text-sm space-y-1">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Estimated {side === 'BUY' ? 'Cost' : 'Proceeds'}</span>
            <span className="font-medium">{formatINR(price * quantity)}</span>
          </div>
          {portfolio && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Available Cash</span>
              <span className={cn(portfolio.availableCash < price * quantity && 'text-red-500')}>
                {formatINR(portfolio.availableCash)}
              </span>
            </div>
          )}
        </div>
      )}

      {error && (
        <p className="text-xs text-red-500" role="alert">{error}</p>
      )}

      <button
        type="submit"
        disabled={!portfolio}
        className={cn(
          'w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50',
          side === 'BUY'
            ? 'bg-green-500 text-white hover:bg-green-600'
            : 'bg-red-500 text-white hover:bg-red-600'
        )}
      >
        <ShoppingCart className="h-4 w-4" />
        {side === 'BUY' ? 'Buy' : 'Sell'} {symbol.toUpperCase() || 'Stock'}
      </button>
    </form>
  );
}
