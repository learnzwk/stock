import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type ApexChartsType from 'apexcharts';
import type { ApexOptions } from 'apexcharts';
import ChartSummary from '@/components/islands/ChartSummary';

type Candle = { t: string; o: number; h: number; l: number; c: number; v: number };
type Props = { symbol: string; data: Candle[]; range?: string };

const UP = '#a3453c';
const DOWN = '#2c6e63';
const GOLD = '#a9762e';

function movingAverage(data: Candle[], n: number) {
  return data.map((_d, i) => {
    if (i < n - 1) return null;
    let sum = 0;
    for (let k = i - n + 1; k <= i; k += 1) sum += data[k].c;
    return +(sum / n).toFixed(2);
  });
}

function Preview({ data }: { data: Candle[] }) {
  if (!data.length) return null;
  const w = 720;
  const h = 250;
  const pad = 22;
  const min = Math.min(...data.map((d) => d.l));
  const max = Math.max(...data.map((d) => d.h));
  const span = max - min || 1;
  const step = (w - pad * 2) / data.length;
  const bw = Math.max(2, step * 0.58);
  const y = (v: number) => pad + ((max - v) / span) * (h - pad * 2);
  const ma = movingAverage(data, 10);
  const maPath = ma
    .map((v, i) =>
      v == null ? null : `${i === 9 ? 'M' : 'L'}${(pad + i * step + step / 2).toFixed(1)},${y(v).toFixed(1)}`,
    )
    .filter(Boolean)
    .join(' ');
  return (
    <svg className="chart-preview" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="K 线静态预览">
      <line x1={pad} y1={y(max)} x2={w - pad} y2={y(max)} stroke="currentColor" strokeOpacity="0.12" />
      <line x1={pad} y1={y(min)} x2={w - pad} y2={y(min)} stroke="currentColor" strokeOpacity="0.12" />
      <line
        x1={pad}
        y1={y((max + min) / 2)}
        x2={w - pad}
        y2={y((max + min) / 2)}
        stroke="currentColor"
        strokeOpacity="0.12"
        strokeDasharray="4 5"
      />
      {data.map((d, i) => {
        const x = pad + i * step + step / 2;
        const color = d.c >= d.o ? UP : DOWN;
        return (
          <g key={d.t}>
            <line x1={x} y1={y(d.h)} x2={x} y2={y(d.l)} stroke={color} strokeWidth="1" />
            <rect
              x={x - bw / 2}
              y={y(Math.max(d.o, d.c))}
              width={bw}
              height={Math.max(1, Math.abs(y(d.o) - y(d.c)))}
              fill={color}
            />
          </g>
        );
      })}
      {maPath && <path d={maPath} fill="none" stroke={GOLD} strokeWidth="1.4" strokeOpacity="0.9" />}
      <text x={pad} y={h - 6} fontSize="10" fill="currentColor" opacity="0.5">
        DEMO · 合成数据 · {data[0].t} → {data[data.length - 1].t}
      </text>
    </svg>
  );
}

export default function StockChart({ symbol, data, range = '全段' }: Props) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<'light' | 'dark'>(() =>
    typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
  );
  const [error, setError] = useState('');
  const summaryId = useId();

  useEffect(() => {
    const root = document.documentElement;
    const read = () => setMode(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
    read();
    const ob = new MutationObserver(read);
    ob.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => ob.disconnect();
  }, []);

  const series = useMemo(() => {
    const ma5 = movingAverage(data, 5);
    const ma20 = movingAverage(data, 20);
    return [
      {
        name: symbol,
        type: 'candlestick',
        data: data.map((d) => ({ x: new Date(d.t).getTime(), y: [d.o, d.h, d.l, d.c] })),
      },
      {
        name: 'MA5',
        type: 'line',
        data: data.map((d, i) => ({ x: new Date(d.t).getTime(), y: ma5[i] })).filter((p) => p.y != null),
      },
      {
        name: 'MA20',
        type: 'line',
        data: data.map((d, i) => ({ x: new Date(d.t).getTime(), y: ma20[i] })).filter((p) => p.y != null),
      },
    ];
  }, [data, symbol]);

  const options = useMemo<ApexOptions>(() => {
    const axis = mode === 'dark' ? '#8d949e' : '#6b7178';
    return {
      chart: {
        type: 'candlestick',
        height: 400,
        width: '100%',
        background: 'transparent',
        foreColor: mode === 'dark' ? '#c9cdd4' : '#3b3f46',
        animations: { enabled: false },
        toolbar: { show: false },
        zoom: { enabled: true },
        parentHeightOffset: 0,
      },
      theme: { mode },
      grid: { borderColor: mode === 'dark' ? 'rgba(255,255,255,.08)' : 'rgba(20,24,30,.10)', strokeStyle: 'dashed' },
      stroke: { width: 1, colors: ['transparent'] },
      plotOptions: {
        candlestick: {
          colors: { upward: UP, downward: DOWN, wick: { upward: UP, downward: DOWN } },
        },
      },
      xaxis: {
        type: 'datetime',
        labels: { style: { fontSize: '10px', colors: axis }, datetimeFormatter: { day: 'MM-dd' } },
        axisBorder: { show: false },
        axisTicks: { show: false },
      },
      yaxis: { labels: { style: { fontSize: '10px', colors: axis } } },
      legend: {
        show: true,
        position: 'top',
        horizontalAlign: 'right',
        fontSize: '11px',
        labels: { colors: mode === 'dark' ? '#c9cdd4' : '#3b3f46' },
      },
      dataLabels: { enabled: false },
      tooltip: { theme: mode, x: { format: 'yyyy-MM-dd' } },
    };
  }, [mode]);

  useEffect(() => {
    if (!data.length) return;
    let alive = true;
    let chart: ApexChartsType | null = null;
    let observer: ResizeObserver | null = null;

    import('apexcharts')
      .then((mod) => {
        if (!alive || !hostRef.current) return;
        const ApexCharts = mod.default;
        const height = hostRef.current.clientHeight || 400;
        chart = new ApexCharts(hostRef.current, { ...options, chart: { ...options.chart, height }, series });
        chart.render();
        setReady(true);
        observer = new ResizeObserver(() => {
          if (!hostRef.current || !chart) return;
          const next = hostRef.current.clientHeight;
          if (next) chart.updateOptions({ chart: { height: next, width: hostRef.current.clientWidth } }, false, false);
        });
        observer.observe(hostRef.current);
      })
      .catch((e) => {
        if (alive) setError(String(e));
      });

    return () => {
      alive = false;
      observer?.disconnect();
      try {
        chart?.destroy();
      } catch {
        /* ignore teardown errors */
      }
      chart = null;
      setReady(false);
    };
  }, [data, options, series]);

  return (
    <figure className="not-content chart-shell">
      <header className="chart-shell__head">
        <div>
          <span className="chart-shell__kicker">APEXCHARTS · CANDLESTICK</span>
          <h3>{symbol}</h3>
        </div>
        <div className="chart-shell__meta">
          <span>{range}</span>
          <span>{data.length} 根 K 线</span>
        </div>
      </header>
      <div className="chart-shell__canvas" aria-describedby={data.length ? summaryId : undefined}>
        {!data.length && <p className="chart-empty">暂无 K 线数据（合成样例为空）。</p>}
        {error && <p className="chart-error">图表加载失败：{error}</p>}
        <ChartSummary data={data} id={summaryId} className={ready && data.length ? 'sr-only' : ''} />
        {!ready && data.length > 0 && <Preview data={data} />}
        {data.length > 0 && <div className="chart-shell__host" ref={hostRef} />}
      </div>
      <figcaption>
        合成示例数据，仅用于演示组件接入。A 股配色：红涨绿跌；图例可单独关闭均线。组件通过 <code>client:visible</code>{' '}
        在进入视口后才加载图表代码。
      </figcaption>
    </figure>
  );
}
