/**
 * StockChart - Candlestick chart using lightweight-charts
 * Renders OHLCV data with volume overlay
 */

import { useEffect, useRef, useState } from 'react';
import { createChart, ColorType, CandlestickSeries, HistogramSeries } from 'lightweight-charts';
import type { IChartApi, ISeriesApi, Time, CandlestickData, HistogramData } from 'lightweight-charts';
import { cn } from '@/utils/cn';
import { TIMEFRAMES, type Timeframe } from '@/config/constants';

interface StockChartProps {
  symbol: string;
  data?: Array<{
    time: number;
    open: number;
    high: number;
    low: number;
    close: number;
    volume?: number;
  }>;
  height?: number;
  className?: string;
}

// Mock OHLCV data for demonstration
function generateMockData(): Array<{
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}> {
  const data = [];
  let basePrice = 2500;
  const now = Math.floor(Date.now() / 1000);
  const daySeconds = 86400;

  for (let i = 120; i >= 0; i--) {
    const time = now - i * daySeconds;
    const volatility = 0.02;
    const change = (Math.random() - 0.48) * volatility * basePrice;
    const open = basePrice;
    const close = basePrice + change;
    const high = Math.max(open, close) + Math.random() * volatility * basePrice * 0.5;
    const low = Math.min(open, close) - Math.random() * volatility * basePrice * 0.5;
    const volume = Math.floor(Math.random() * 5000000) + 1000000;

    data.push({
      time,
      open: parseFloat(open.toFixed(2)),
      high: parseFloat(high.toFixed(2)),
      low: parseFloat(low.toFixed(2)),
      close: parseFloat(close.toFixed(2)),
      volume,
    });

    basePrice = close;
  }

  return data;
}

export function StockChart({
  symbol,
  data,
  height = 400,
  className,
}: StockChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candlestickRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const volumeRef = useRef<ISeriesApi<'Histogram'> | null>(null);
  const [activeTimeframe, setActiveTimeframe] = useState<Timeframe>('1d');

  // Filter out any candles with null OHLC values (Yahoo Finance sparse data)
  const chartData = (data || generateMockData()).filter(
    (d) => d.open != null && d.high != null && d.low != null && d.close != null
  );

  useEffect(() => {
    if (!chartContainerRef.current || chartData.length === 0) return;

    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: '#8B919A',
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: 11,
      },
      grid: {
        vertLines: { color: 'rgba(139, 145, 154, 0.06)' },
        horzLines: { color: 'rgba(139, 145, 154, 0.06)' },
      },
      crosshair: {
        vertLine: {
          color: 'rgba(139, 145, 154, 0.4)',
          width: 1,
          style: 2,
          labelBackgroundColor: '#15191E',
        },
        horzLine: {
          color: 'rgba(139, 145, 154, 0.4)',
          width: 1,
          style: 2,
          labelBackgroundColor: '#15191E',
        },
      },
      rightPriceScale: {
        borderColor: '#2A2E36',
        scaleMargins: {
          top: 0.1,
          bottom: 0.25,
        },
      },
      timeScale: {
        borderColor: '#2A2E36',
        timeVisible: false,
        secondsVisible: false,
      },
      width: chartContainerRef.current.clientWidth,
      height,
    });

    const candlestickSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#00C853',
      downColor: '#FF3D00',
      borderUpColor: '#00C853',
      borderDownColor: '#FF3D00',
      wickUpColor: '#00C853',
      wickDownColor: '#FF3D00',
    });

    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: {
        type: 'volume',
      },
      priceScaleId: 'volume',
    });

    chart.priceScale('volume').applyOptions({
      scaleMargins: {
        top: 0.8,
        bottom: 0,
      },
    });

    candlestickSeries.setData(chartData as CandlestickData[]);
    volumeSeries.setData(
      chartData.map((d) => ({
        time: d.time as Time,
        value: d.volume ?? 0,
        color: d.close >= d.open ? 'rgba(0, 200, 83, 0.3)' : 'rgba(255, 61, 0, 0.3)',
      })) as HistogramData[]
    );

    chart.timeScale().fitContent();

    chartRef.current = chart;
    candlestickRef.current = candlestickSeries;
    volumeRef.current = volumeSeries;

    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({ width: chartContainerRef.current.clientWidth });
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, [height]);

  // Update data when it changes
  useEffect(() => {
    if (candlestickRef.current && volumeRef.current && chartData.length > 0) {
      candlestickRef.current.setData(chartData as CandlestickData[]);
      volumeRef.current.setData(
        chartData.map((d) => ({
          time: d.time as Time,
          value: d.volume ?? 0,
          color: d.close >= d.open ? 'rgba(0, 200, 83, 0.3)' : 'rgba(255, 61, 0, 0.3)',
        })) as HistogramData[]
      );
      chartRef.current?.timeScale().fitContent();
    }
  }, [chartData]);

  return (
    <div className={cn('bg-card border-b border-border', className)}>
      {/* Timeframe selector */}
      <div className="flex items-center gap-1 px-4 py-2 border-b border-border overflow-x-auto">
        {TIMEFRAMES.filter((tf) => ['1m', '5m', '15m', '1h', '1d', '1w', '1M'].includes(tf.value)).map((tf) => (
          <button
            key={tf.value}
            onClick={() => setActiveTimeframe(tf.value)}
            aria-pressed={activeTimeframe === tf.value}
            className={cn(
              'px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap',
              activeTimeframe === tf.value
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-accent hover:text-foreground'
            )}
          >
            {tf.label}
          </button>
        ))}
        <div className="flex-1" />
        <span className="text-xs text-muted-foreground">
          {symbol} - Daily
        </span>
      </div>

      {/* Chart container */}
      {chartData.length === 0 ? (
        <div className="flex items-center justify-center py-16 text-sm text-muted-foreground">
          No chart data available for this symbol
        </div>
      ) : (
        <div ref={chartContainerRef} className="w-full" />
      )}
    </div>
  );
}
