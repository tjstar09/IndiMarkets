import { Calendar, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { cn } from '@/utils/cn';
import { formatDate } from '@/utils/formatters';

type IPOStatus = 'upcoming' | 'open' | 'closed' | 'listed' | 'cancelled';

interface IPO {
  id: string;
  name: string;
  symbol: string;
  exchange: 'NSE' | 'BSE';
  priceBandLow: number;
  priceBandHigh: number;
  lotSize: number;
  issueSize: number;
  issueSizeUnit: string;
  openDate: number;
  closeDate: number;
  allotmentDate: number;
  listingDate: number;
  status: IPOStatus;
  gmp: number;
  subscription: number;
  sector: string;
  companyDescription: string;
  minInvestment: number;
  maxInvestment: number;
}

const MOCK_IPOS: IPO[] = [
  {
    id: '1', name: 'Tata Technologies', symbol: 'TATATECH', exchange: 'NSE',
    priceBandLow: 475, priceBandHigh: 500, lotSize: 30, issueSize: 3000,
    issueSizeUnit: 'Cr', openDate: Date.now() - 86400000 * 5,
    closeDate: Date.now() - 86400000 * 2, allotmentDate: Date.now() - 86400000,
    listingDate: Date.now() + 86400000, status: 'listed', gmp: 425,
    subscription: 73.2, sector: 'IT', companyDescription: 'Engineering R&D services',
    minInvestment: 15000, maxInvestment: 195000,
  },
  {
    id: '2', name: 'Zomato Limited', symbol: 'ZOMATO', exchange: 'NSE',
    priceBandLow: 72, priceBandHigh: 76, lotSize: 195, issueSize: 9375,
    issueSizeUnit: 'Cr', openDate: Date.now() + 86400000 * 3,
    closeDate: Date.now() + 86400000 * 6, allotmentDate: Date.now() + 86400000 * 8,
    listingDate: Date.now() + 86400000 * 12, status: 'upcoming', gmp: 18,
    subscription: 0, sector: 'Technology', companyDescription: 'Food delivery platform',
    minInvestment: 14820, maxInvestment: 195000,
  },
  {
    id: '3', name: 'Ola Electric Mobility', symbol: 'OLAELEC', exchange: 'NSE',
    priceBandLow: 72, priceBandHigh: 76, lotSize: 195, issueSize: 5500,
    issueSizeUnit: 'Cr', openDate: Date.now() + 86400000 * 7,
    closeDate: Date.now() + 86400000 * 10, allotmentDate: Date.now() + 86400000 * 12,
    listingDate: Date.now() + 86400000 * 15, status: 'upcoming', gmp: 12,
    subscription: 0, sector: 'EV', companyDescription: 'Electric two-wheeler manufacturer',
    minInvestment: 14040, maxInvestment: 195000,
  },
  {
    id: '4', name: 'Swiggy Limited', symbol: 'SWIGGY', exchange: 'NSE',
    priceBandLow: 371, priceBandHigh: 390, lotSize: 38, issueSize: 11000,
    issueSizeUnit: 'Cr', openDate: Date.now() - 86400000 * 12,
    closeDate: Date.now() - 86400000 * 9, allotmentDate: Date.now() - 86400000 * 7,
    listingDate: Date.now() - 86400000 * 5, status: 'listed', gmp: -45,
    subscription: 12.8, sector: 'Technology', companyDescription: 'Food delivery & quick commerce',
    minInvestment: 14098, maxInvestment: 195000,
  },
  {
    id: '5', name: 'Hyundai Motor India', symbol: 'HYUNDAI', exchange: 'NSE',
    priceBandLow: 1865, priceBandHigh: 1960, lotSize: 7, issueSize: 25000,
    issueSizeUnit: 'Cr', openDate: Date.now() - 86400000 * 20,
    closeDate: Date.now() - 86400000 * 17, allotmentDate: Date.now() - 86400000 * 15,
    listingDate: Date.now() - 86400000 * 13, status: 'listed', gmp: -180,
    subscription: 2.4, sector: 'Auto', companyDescription: 'Passenger vehicle manufacturer',
    minInvestment: 13720, maxInvestment: 195000,
  },
];

const statusConfig: Record<IPOStatus, { label: string; icon: React.ReactNode; color: string }> = {
  upcoming: { label: 'Upcoming', icon: <Clock className="h-3 w-3" />, color: 'text-blue-500 bg-blue-500/10' },
  open: { label: 'Open', icon: <CheckCircle className="h-3 w-3" />, color: 'text-green-500 bg-green-500/10' },
  closed: { label: 'Closed', icon: <AlertCircle className="h-3 w-3" />, color: 'text-yellow-500 bg-yellow-500/10' },
  listed: { label: 'Listed', icon: <CheckCircle className="h-3 w-3" />, color: 'text-green-500 bg-green-500/10' },
  cancelled: { label: 'Cancelled', icon: <AlertCircle className="h-3 w-3" />, color: 'text-red-500 bg-red-500/10' },
};

export function IpoPage() {
  return (
    <div className="p-4 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-primary/10">
          <Calendar className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">IPO Calendar</h1>
          <p className="text-sm text-muted-foreground">Upcoming & recent IPOs</p>
        </div>
      </div>

      {/* IPO List */}
      <div className="space-y-3">
        {MOCK_IPOS.map((ipo) => {
          const { label, icon, color } = statusConfig[ipo.status];
          return (
            <div
              key={ipo.id}
              className="rounded-xl border border-border p-4 hover:border-primary/30 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{ipo.name}</h3>
                    <span className="text-xs text-muted-foreground">{ipo.symbol}</span>
                    <span className={cn('flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium', color)}>
                      {icon} {label}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{ipo.companyDescription}</p>
                </div>
                <div className="text-right">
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

              <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                <span>Open: {formatDate(ipo.openDate)}</span>
                <span>Close: {formatDate(ipo.closeDate)}</span>
                <span>List: {formatDate(ipo.listingDate)}</span>
                <span className="ml-auto">{ipo.exchange}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
