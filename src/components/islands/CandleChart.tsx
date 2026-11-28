import { useEffect, useId, useRef, useState } from 'react';
import type { IChartApi } from 'lightweight-charts';
import ChartSummary from '@/components/islands/ChartSummary';

type Candle = { t: string; o: number; h: number; l: number; c: number; v: number };
type Props = { symbol: string; data: Candle[]; range?: string };

function readColors() {
  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  return {
    dark,
    text: dark ? '#c9cdd4' : '#3b3f46',
    grid: dark ? 'rgba(255,255,255,.07)' : 'rgba(20,24,30,.08)',
    border: dark ? 'rgba(255,255,255,.16)' : 'rgba(20,24,30,.18)',
    up: '#a3453c',
    down: '#2c6e63',
    volume: dark ? 'rgba(169,118,46,.35)' : 'rgba(169,118,46,.28)',
  };
}

export default function CandleChart({ symbol, data, range = '全段' }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const summaryId = useId();
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let chart: IChartApi | undefined;
    let disposed = false;
    let ob: MutationObserver | undefined;
    if (!data.length) {
      setReady(false);
      setError('');
      return;
    }
    setReady(false);
    setError('');
    (async () => {
      try {
        const lib = await import('lightweight-charts');
        if (disposed || !hostRef.current) return;
        const colors = readColors();
        chart = lib.createChart(hostRef.current, {
          layout: {
            background: { type: lib.ColorType.Solid, color: 'transparent' },
            textColor: colors.text,
            fontFamily: 'JetBrains Mono, ui-monospace, monospace',
            fontSize: 10,
          },
          grid: { vertLines: { color: colors.grid }, horzLines: { color: colors.grid } },
          rightPriceScale: { borderColor: colors.border, scaleMargins: { top: 0.08, bottom: 0.26 } },
          timeScale: { borderColor: colors.border, timeVisible: false },
          crosshair: { mode: 0 },
          localization: { locale: 'zh-CN', dateFormat: 'yyyy-MM-dd' },
          autoSize: true,
        });
        const candles = chart.addSeries(lib.CandlestickSeries, {
          upColor: colors.up,
          downColor: colors.down,
          borderUpColor: colors.up,
          borderDownColor: colors.down,
          wickUpColor: colors.up,
          wickDownColor: colors.down,
        });
        candles.setData(data.map((d) => ({ time: d.t, open: d.o, high: d.h, low: d.l, close: d.c })));
        const volume = chart.addSeries(lib.HistogramSeries, { priceFormat: { type: 'volume' }, priceScaleId: '' });
        volume.setData(data.map((d) => ({ time: d.t, value: d.v, color: d.c >= d.o ? colors.up : colors.down })));
        volume.priceScale().applyOptions({ scaleMargins: { top: 0.78, bottom: 0 } });
        chart.timeScale().fitContent();
        setReady(true);

        const repaint = () => {
          const c = readColors();
          chart?.applyOptions({
            layout: { textColor: c.text },
            grid: { vertLines: { color: c.grid }, horzLines: { color: c.grid } },
            rightPriceScale: { borderColor: c.border },
            timeScale: { borderColor: c.border },
          });
          candles.applyOptions({
            upColor: c.up,
            downColor: c.down,
            borderUpColor: c.up,
            borderDownColor: c.down,
            wickUpColor: c.up,
            wickDownColor: c.down,
          });
          volume.setData(data.map((d) => ({ time: d.t, value: d.v, color: d.c >= d.o ? c.up : c.down })));
        };
        ob = new MutationObserver(repaint);
        ob.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      } catch (e) {
        if (chart) {
          chart.remove();
          chart = undefined;
        }
        setError(String(e));
      }
    })();
    return () => {
      disposed = true;
      if (ob) ob.disconnect();
      if (chart) chart.remove();
    };
  }, [data]);

  return (
    <figure className="not-content chart-shell">
      <header className="chart-shell__head">
        <div>
          <span className="chart-shell__kicker">LIGHTWEIGHT-CHARTS · TRADINGVIEW</span>
          <h3>{symbol}</h3>
        </div>
        <div className="chart-shell__meta">
          <span>{range}</span>
          <span>{data.length} 根 K 线 + 成交量</span>
        </div>
      </header>
      {!data.length && <p className="chart-empty">暂无 K 线数据（合成样例为空）。</p>}
      {error && <p className="chart-error">图表加载失败：{error}</p>}
      <ChartSummary data={data} id={summaryId} className={ready ? 'sr-only' : ''} />
      <div
        ref={hostRef}
        className="chart-shell__host"
        role="img"
        aria-label="K 线图（成交量副图）"
        aria-describedby={data.length ? summaryId : undefined}
        hidden={!data.length}
      />
      <figcaption>
        同一份数据换用 lightweight-charts 渲染：Canvas
        绘制、滚轮缩放、十字光标读数，底部为成交量副图。切换亮暗模式会同步重绘。
      </figcaption>
    </figure>
  );
}
