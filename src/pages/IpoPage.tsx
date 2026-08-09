import { useState } from 'react';
import { Calendar, Clock, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { cn } from '@/utils/cn';
import { formatDate } from '@/utils/formatters';
import { useIpoCalendar } from '@/services/hooks';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';

type IPOStatus = 'upcoming' | 'open' | 'closed' | 'listed' | 'cancelled';

const statusConfig: Record<IPOStatus, { label: string; icon: React.ReactNode; color: string }> = {
  upcoming: { label: 'Upcoming', icon: <Clock className="h-3 w-3" />, color: 'text-blue-500 bg-blue-500/10' },
  open: { label: 'Open', icon: <CheckCircle className="h-3 w-3" />, color: 'text-green-500 bg-green-500/10' },
  closed: { label: 'Closed', icon: <AlertCircle className="h-3 w-3" />, color: 'text-yellow-500 bg-yellow-500/10' },
  listed: { label: 'Listed', icon: <CheckCircle className="h-3 w-3" />, color: 'text-green-500 bg-green-500/10' },
  cancelled: { label: 'Cancelled', icon: <AlertCircle className="h-3 w-3" />, color: 'text-red-500 bg-red-500/10' },
};

const EXCHANGE_OPTIONS = ['ALL', 'NSE', 'BSE'] as const;

export function IpoPage() {
  const [exchange, setExchange] = useState<string>('NSE');
  const { data: ipoList, isLoading, error, refetch, isRefetching } = useIpoCalendar(exchange);

  return (
    <div className="p-4 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Calendar className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">IPO Calendar</h1>
            <p className="text-sm text-muted-foreground">Upcoming & recent IPO listings</p>
          </div>
        </div>
        <button
          onClick={() => refetch()}
          disabled={isRefetching}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs font-medium hover:bg-muted/55 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={cn('h-3.5 w-3.5', isRefetching && 'animate-spin')} />
          Refresh
        </button>
      </div>

      {/* Exchange Filter */}
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-muted-foreground">Exchange:</span>
        <div className="flex rounded-lg border border-border overflow-hidden">
          {EXCHANGE_OPTIONS.map((opt) => (
            <button
              key={opt}
              onClick={() => setExchange(opt)}
              className={cn(
                'px-3 py-1.5 text-xs font-medium transition-colors',
                exchange === opt
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted/50 text-muted-foreground hover:bg-muted'
              )}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="space-y-4">
          <LoadingSkeleton type="ipo" />
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-center text-red-500">
          <p className="font-semibold">Failed to load IPO calendar</p>
          <p className="text-xs mt-1 opacity-80">{error instanceof Error ? error.message : 'Unknown error'}</p>
        </div>
      )}

      {/* IPO List */}
      {!isLoading && !error && (
        <div className="space-y-3">
          {(ipoList || []).map((ipo) => {
            const statusInfo = statusConfig[ipo.status] || statusConfig.upcoming;
            const { label, icon, color } = statusInfo;
            return (
              <div
                key={ipo.id}
                className="rounded-xl border border-border p-4 hover:border-primary/30 transition-colors bg-card"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold">{ipo.name}</h3>
                      <span className="text-xs text-muted-foreground">{ipo.symbol}</span>
                      <span className={cn('flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium', color)}>
                        {icon} {label}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{ipo.companyDescription}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-xs text-muted-foreground">GMP</p>
                    <p className={cn('text-sm font-bold', ipo.gmp >= 0 ? 'text-green-500' : 'text-red-500')}>
                      ₹{ipo.gmp}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground">Price Band</p>
                    <p className="font-medium">₹{ipo.priceBandLow} - ₹{ipo.priceBandHigh}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Lot Size</p>
                    <p className="font-medium">{ipo.lotSize} shares</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Issue Size</p>
                    <p className="font-medium">₹{ipo.issueSize} {ipo.issueSizeUnit}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Subscription</p>
                    <p className="font-medium">{ipo.subscription > 0 ? `${ipo.subscription}x` : '-'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground flex-wrap">
                  <span>Open: {formatDate(ipo.openDate)}</span>
                  <span>Close: {formatDate(ipo.closeDate)}</span>
                  <span>List: {formatDate(ipo.listingDate)}</span>
                  <span className="ml-auto font-medium text-foreground">{ipo.exchange}</span>
                </div>
              </div>
            );
          })}
          {(!ipoList || ipoList.length === 0) && (
            <div className="text-center py-12 text-muted-foreground">
              No IPO events available.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
