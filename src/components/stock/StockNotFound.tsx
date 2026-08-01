/**
 * StockNotFound - Displayed when a stock symbol is not found
 * Features animated ASCII art of bull vs bear and "Did you mean" suggestions
 */

import { Link } from 'react-router-dom';
import { Search, ArrowLeft, ArrowRight } from 'lucide-react';
import { findSimilarStocks } from '@/data/stocks';

interface StockNotFoundProps {
  symbol: string;
}

export function StockNotFound({ symbol }: StockNotFoundProps) {
  const similarStocks = findSimilarStocks(symbol, 5);

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-4">
      {/* ASCII Art - Bull vs Bear Fight */}
      <div className="font-mono text-xs sm:text-sm leading-tight mb-8 select-none">
        <pre className="text-foreground/80">
{`                                    _____
                                   /     \\
     BULL                       |  ^ ^  |                BEAR
    ~~~~~~~                     | (o.o) |              ~~~~~~~
       \\                        |  >.<  |                /
        \\  ~~~~~~               |       |          ~~~~~~
         \\|      |              |       |         |      |/
          |      |    \\  \\  /   |  ___  |   \\  \\  /      |
          |      |     \\  \\/   / |     | \\   \\/  /      |
           \\    /       \\  /\\ /  |     |  \\ /\\  /       /
            \\  /         \\/  \\   |     |   /  \\/       /
             \\/           /\\  \\  |     |  /  /\\       \\/
              \\          /  \\  \\ |     | /  /  \\      /
               \\   /\\   /    \\ \\|     |/ /    /\\   /
                \\ /  \\ /      \\ |     | /      \\ /  /
                 V    V    ^    \\|     |/    ^    V  V
                              |       |
                             /|\\     /|\\
                            / | \\   / | \\
                               |     |`}
        </pre>
      </div>

      {/* Animated fighting text */}
      <div className="flex items-center gap-3 mb-6">
        <span className="text-up font-bold text-lg animate-bull">BULL</span>
        <span className="text-2xl animate-fight">⚔️</span>
        <span className="text-down font-bold text-lg animate-bear">BEAR</span>
      </div>

      {/* Not Found Message */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Stock Not Found
        </h1>
        <p className="text-muted-foreground mb-1">
          <span className="font-mono font-semibold text-foreground">{symbol}</span> is not a valid stock symbol.
        </p>
        <p className="text-muted-foreground text-sm">
          Please check the spelling or try a different symbol.
        </p>
      </div>

      {/* Did You Mean Suggestions */}
      {similarStocks.length > 0 && (
        <div className="bg-card border border-primary/30 rounded-lg p-4 mb-6 max-w-md w-full">
          <h3 className="font-medium text-foreground mb-3">
            Did you mean?
          </h3>
          <div className="space-y-2">
            {similarStocks.map((stock) => (
              <Link
                key={stock.symbol}
                to={`/stock/${stock.symbol}`}
                className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5 hover:bg-accent hover:border-primary transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono font-semibold text-foreground">{stock.symbol}</span>
                  <span className="text-sm text-muted-foreground">{stock.name}</span>
                  <span className="text-xs px-1.5 py-0.5 bg-muted rounded text-muted-foreground">{stock.exchange}</span>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Popular Stocks Fallback */}
      {similarStocks.length === 0 && (
        <div className="bg-card border border-border rounded-lg p-4 mb-6 max-w-sm w-full">
          <h3 className="font-medium text-foreground mb-3 flex items-center gap-2">
            <Search className="h-4 w-4" />
            Try these popular stocks:
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {[
              { symbol: 'RELIANCE', name: 'Reliance Industries' },
              { symbol: 'TCS', name: 'Tata Consultancy' },
              { symbol: 'INFY', name: 'Infosys' },
              { symbol: 'HDFCBANK', name: 'HDFC Bank' },
            ].map((stock) => (
              <Link
                key={stock.symbol}
                to={`/stock/${stock.symbol}`}
                className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm hover:bg-accent hover:border-primary transition-colors"
              >
                <span className="font-mono font-medium">{stock.symbol}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Back Button */}
      <Link
        to="/"
        className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>

      {/* Inline styles for animations */}
      <style>{`
        @keyframes bullPulse {
          0%, 100% { transform: translateX(0); }
          50% { transform: translateX(-3px); }
        }
        @keyframes bearPulse {
          0%, 100% { transform: translateX(0); }
          50% { transform: translateX(3px); }
        }
        @keyframes fightBounce {
          0%, 100% { transform: scale(1) rotate(0deg); }
          25% { transform: scale(1.2) rotate(-10deg); }
          75% { transform: scale(1.2) rotate(10deg); }
        }
        .animate-bull {
          animation: bullPulse 1s ease-in-out infinite;
        }
        .animate-bear {
          animation: bearPulse 1s ease-in-out infinite;
        }
        .animate-fight {
          animation: fightBounce 0.8s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
