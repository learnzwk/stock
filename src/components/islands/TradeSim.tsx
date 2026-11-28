import { useEffect, useMemo, useRef, useState } from 'react';

type Bar = { t: string; o: number; h: number; l: number; c: number; v: number };
type Trade = {
  id: number;
  side: 'buy' | 'sell';
  index: number;
  t: string;
  price: number;
  qty: number;
  fee: number;
  pnl?: number;
};
type Props = { symbol: string; data: Bar[] };

const INITIAL = 100000;
const START_INDEX = 40;
const COMMISSION = 0.0003;
const MIN_COMMISSION = 5;
const STAMP = 0.0005;
const TRANSFER = 0.00001;

function feeFor(turnover: number, side: 'buy' | 'sell') {
  const commission = Math.max(turnover * COMMISSION, MIN_COMMISSION);
  const stamp = side === 'sell' ? turnover * STAMP : 0;
  const transfer = turnover * TRANSFER;
  return commission + stamp + transfer;
}

function money(value: number) {
  return value.toLocaleString('zh-CN', { maximumFractionDigits: 0 });
}

function Candles({ data, cursor, trades }: { data: Bar[]; cursor: number; trades: Trade[] }) {
  if (!data.length) return null;
  const from = Math.max(0, cursor - 49);
  const view = data.slice(from, cursor + 1);
  if (!view.length) return null;
  const w = 660;
  const h = 250;
  const padX = 18;
  const padTop = 16;
  const padBottom = 26;
  const min = Math.min(...view.map((d) => d.l));
  const max = Math.max(...view.map((d) => d.h));
  const span = max - min || 1;
  const step = (w - padX * 2) / view.length;
  const bw = Math.max(2.2, step * 0.55);
  const y = (v: number) => padTop + ((max - v) / span) * (h - padTop - padBottom);
  const x = (i: number) => padX + i * step + step / 2;
  const last = view[view.length - 1];

  return (
    <svg className="sim__svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label="合成日线与买卖标记">
      <line x1={padX} y1={y(max)} x2={w - padX} y2={y(max)} className="sim__grid" />
      <line x1={padX} y1={y(min)} x2={w - padX} y2={y(min)} className="sim__grid" />
      <line
        x1={padX}
        y1={y((max + min) / 2)}
        x2={w - padX}
        y2={y((max + min) / 2)}
        className="sim__grid sim__grid--mid"
      />
      {view.map((bar, i) => {
        const up = bar.c >= bar.o;
        return (
          <g key={bar.t}>
            <line
              x1={x(i)}
              y1={y(bar.h)}
              x2={x(i)}
              y2={y(bar.l)}
              stroke={up ? '#a3453c' : '#2c6e63'}
              strokeWidth={1}
              opacity={0.85}
            />
            <rect
              x={x(i) - bw / 2}
              y={y(Math.max(bar.o, bar.c))}
              width={bw}
              height={Math.max(1, Math.abs(y(bar.o) - y(bar.c)))}
              fill={up ? '#a3453c' : '#2c6e63'}
              opacity={0.9}
            />
          </g>
        );
      })}
      {trades
        .filter((trade) => trade.index >= from && trade.index <= cursor)
        .map((trade) => {
          const i = trade.index - from;
          const bar = view[i];
          if (!bar) return null;
          const buy = trade.side === 'buy';
          const markerY = buy ? y(bar.l) + 12 : y(bar.h) - 12;
          return (
            <g key={trade.id}>
              <polygon
                points={
                  buy
                    ? `${x(i) - 5},${markerY + 7} ${x(i) + 5},${markerY + 7} ${x(i)},${markerY - 2}`
                    : `${x(i) - 5},${markerY - 7} ${x(i) + 5},${markerY - 7} ${x(i)},${markerY + 2}`
                }
                fill={buy ? '#a3453c' : '#2c6e63'}
                stroke="var(--shell)"
                strokeWidth={1}
              />
            </g>
          );
        })}
      <text x={padX} y={h - 8} className="sim__axis-label">
        {last.t} · 合成 DEMO · 显示 {view.length} 根
      </text>
    </svg>
  );
}

export default function TradeSim({ symbol, data }: Props) {
  const startIndex = data.length ? Math.min(START_INDEX, data.length - 1) : 0;
  const [cursor, setCursor] = useState(startIndex);
  const [cash, setCash] = useState(INITIAL);
  const [qty, setQty] = useState(0);
  const [avgCost, setAvgCost] = useState(0);
  const [lockedQty, setLockedQty] = useState(0);
  const [ratio, setRatio] = useState(50);
  const [playing, setPlaying] = useState(false);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [history, setHistory] = useState<number[]>([INITIAL]);
  const [note, setNote] = useState(
    data.length ? `第 ${startIndex + 1} 个交易日开盘。先写计划，再下单。` : '暂无行情数据，无法开始沙盘。',
  );
  const tradeId = useRef(0);

  const bar = data[cursor] ?? data[0];
  const price = bar?.c ?? 0;
  const equity = cash + qty * price;
  const returnPct = (equity / INITIAL - 1) * 100;
  const peak = Math.max(...history, equity);
  const maxDD = peak > 0 ? ((peak - equity) / peak) * 100 : 0;
  const closed = trades.filter((trade) => trade.side === 'sell');
  const wins = closed.filter((trade) => (trade.pnl ?? 0) > 0).length;
  const winRate = closed.length ? (wins / closed.length) * 100 : 0;
  const days = Math.max(0, cursor - startIndex);
  const sellableQty = Math.max(0, qty - lockedQty);
  const hasLocked = lockedQty > 0;
  const canSell = sellableQty > 0;
  const sellLabel = qty <= 0 ? '空仓' : sellableQty <= 0 ? 'T+1 锁定' : hasLocked ? '卖出可卖' : '卖出全部';

  const summary = useMemo(
    () => [
      { label: '总资产', value: `${money(equity)} 元`, hint: `初始 ${money(INITIAL)} 元` },
      {
        label: '收益率',
        value: `${returnPct >= 0 ? '+' : ''}${returnPct.toFixed(2)}%`,
        hint: `${days} 个交易日`,
        tone: returnPct >= 0 ? 'up' : 'down',
      },
      { label: '最大回撤', value: `${maxDD.toFixed(2)}%`, hint: '从历史峰值算起', tone: maxDD > 12 ? 'down' : '' },
      { label: '持仓', value: qty ? `${qty} 股` : '空仓', hint: qty ? `成本 ${avgCost.toFixed(2)} 元` : '现金等待' },
      { label: '已平仓胜率', value: closed.length ? `${winRate.toFixed(0)}%` : '—', hint: `${closed.length} 笔平仓` },
      { label: '交易日', value: data.length ? `${cursor + 1} / ${data.length}` : '—', hint: 'T+1 交收' },
    ],
    [equity, returnPct, maxDD, qty, avgCost, closed.length, winRate, cursor, data.length, days],
  );

  function commit(nextCash: number, nextQty: number, nextAvg: number, nextCursor = cursor) {
    setCash(nextCash);
    setQty(nextQty);
    setAvgCost(nextAvg);
    setCursor(nextCursor);
    const nextEquity = nextCash + nextQty * (data[nextCursor]?.c ?? 0);
    setHistory((prev) => [...prev, nextEquity].slice(-500));
  }

  function buy() {
    if (!bar || !Number.isFinite(price) || price <= 0) {
      setNote('当前没有有效行情，无法下单。');
      return;
    }
    const budget = cash * (ratio / 100);
    let lots = Math.floor(budget / price / 100) * 100;
    while (lots >= 100 && lots * price + feeFor(lots * price, 'buy') > cash) lots -= 100;
    if (lots < 100) {
      setNote('现金不足：按当前仓位比例买不到 1 手（100 股）。降低仓位或等价格回落。');
      return;
    }
    const turnover = lots * price;
    const fee = feeFor(turnover, 'buy');
    const nextQty = qty + lots;
    const nextAvg = (qty * avgCost + turnover + fee) / nextQty;
    const nextCash = cash - turnover - fee;
    tradeId.current += 1;
    const trade: Trade = { id: tradeId.current, side: 'buy', index: cursor, t: bar.t, price, qty: lots, fee };
    setTrades((prev) => [...prev, trade]);
    commit(nextCash, nextQty, nextAvg);
    setLockedQty((prev) => prev + lots);
    setNote(`买入 ${lots} 股 @ ${price.toFixed(2)}，费用 ${fee.toFixed(2)} 元。当天不可卖出（T+1）。`);
  }

  function sell() {
    if (!bar || !Number.isFinite(price) || price <= 0) {
      setNote('当前没有有效行情，无法下单。');
      return;
    }
    if (qty <= 0) {
      setNote('当前空仓，没有可卖出的持仓。');
      return;
    }
    if (sellableQty <= 0) {
      setNote('T+1 限制：这批股票是当天买入的，最早下一个交易日才能卖出。');
      return;
    }
    const turnover = sellableQty * price;
    const fee = feeFor(turnover, 'sell');
    const net = turnover - fee;
    const pnl = net - sellableQty * avgCost;
    const nextQty = qty - sellableQty;
    const nextLocked = Math.min(lockedQty, nextQty);
    tradeId.current += 1;
    const trade: Trade = {
      id: tradeId.current,
      side: 'sell',
      index: cursor,
      t: bar.t,
      price,
      qty: sellableQty,
      fee,
      pnl,
    };
    setTrades((prev) => [...prev, trade]);
    commit(cash + net, nextQty, nextQty ? avgCost : 0);
    setLockedQty(nextLocked);
    setNote(
      nextQty > 0
        ? `卖出 ${sellableQty} 股 @ ${price.toFixed(2)}，费用 ${fee.toFixed(2)} 元，本笔盈亏 ${pnl >= 0 ? '+' : ''}${pnl.toFixed(0)} 元；剩余 ${nextQty} 股仍受 T+1 锁定。`
        : `卖出 ${sellableQty} 股 @ ${price.toFixed(2)}，费用 ${fee.toFixed(2)} 元，本笔盈亏 ${pnl >= 0 ? '+' : ''}${pnl.toFixed(0)} 元。`,
    );
  }

  function nextBar() {
    if (!data.length) return;
    if (cursor >= data.length - 1) {
      setPlaying(false);
      setNote('已经走到合成行情的最后一天。重置沙盘可以再来一轮。');
      return;
    }
    const next = cursor + 1;
    const nextEquity = cash + qty * data[next].c;
    setCursor(next);
    setLockedQty(0);
    setHistory((prev) => [...prev, nextEquity].slice(-500));
    setNote(`${data[next].t} 收盘 ${data[next].c.toFixed(2)} 元。${qty ? '持仓可卖。' : '当前空仓。'}`);
  }

  function togglePlay() {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (cursor >= data.length - 1) {
      setNote('已经到最后一天，先重置再播放。');
      return;
    }
    setPlaying(true);
  }

  // advance while playing. Position state is a dependency on purpose: a buy/sell
  // during autoplay must not leave the timer using a stale cash/qty snapshot.
  useEffect(() => {
    if (!playing) return;
    if (!data.length) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      if (cursor >= data.length - 1) {
        setPlaying(false);
        setNote('已经走到合成行情的最后一天。重置沙盘可以再来一轮。');
        return;
      }
      nextBar();
    }, 780);
    return () => clearTimeout(timer);
  }, [playing, cursor, cash, qty, data.length]);

  function reset() {
    setCursor(startIndex);
    setCash(INITIAL);
    setQty(0);
    setAvgCost(0);
    setLockedQty(0);
    setTrades([]);
    setHistory([INITIAL]);
    setPlaying(false);
    tradeId.current = 0;
    setNote(`沙盘已重置：10 万现金，回到第 ${startIndex + 1} 个交易日。`);
  }

  return (
    <div className="not-content sim">
      <header className="sim__head">
        <div>
          <span>PAPER TRADING · 模拟交易</span>
          <h2>{symbol}</h2>
        </div>
        <div className="sim__ticker">
          <b>{bar ? price.toFixed(2) : '—'}</b>
          <em className={bar && bar.c >= bar.o ? 'up' : 'down'}>
            {bar ? (
              <>
                {bar.c >= bar.o ? '▲' : '▼'} {(bar.c / bar.o - 1) * 100 >= 0 ? '+' : ''}
                {((bar.c / bar.o - 1) * 100).toFixed(2)}%
              </>
            ) : (
              '暂无行情'
            )}
          </em>
          <small>{bar?.t ?? '—'}</small>
        </div>
      </header>

      <div className="sim__chart">
        <Candles data={data} cursor={cursor} trades={trades} />
      </div>

      <div className="sim__stats">
        {summary.map((item) => (
          <div key={item.label}>
            <small>{item.label}</small>
            <b className={item.tone === 'up' ? 'is-up' : item.tone === 'down' ? 'is-down' : ''}>{item.value}</b>
            <em>{item.hint}</em>
          </div>
        ))}
      </div>

      <div className="sim__controls">
        <div className="sim__ratio" role="group" aria-label="买入使用的现金比例">
          <span>买入仓位</span>
          {[25, 50, 100].map((value) => (
            <button
              key={value}
              type="button"
              className={ratio === value ? 'is-active' : ''}
              aria-pressed={ratio === value}
              onClick={() => setRatio(value)}
            >
              {value}%
            </button>
          ))}
        </div>
        <div className="sim__actions">
          <button type="button" className="sim__buy" onClick={buy}>
            买入
          </button>
          <button type="button" className="sim__sell" onClick={sell} disabled={!canSell}>
            {sellLabel}
          </button>
          <button type="button" onClick={nextBar}>
            下一日
          </button>
          <button type="button" className={playing ? 'is-playing' : ''} onClick={togglePlay}>
            {playing ? '暂停' : '自动播放'}
          </button>
          <button type="button" className="sim__reset" onClick={reset}>
            重置
          </button>
        </div>
      </div>

      <p className="sim__note" aria-live="polite">
        {note}
        {hasLocked && <span className="sim__lock"> · T+1 锁定 {lockedQty} 股</span>}
      </p>

      <ol className="sim__log" aria-label="成交记录">
        {trades.length === 0 ? (
          <li className="sim__log-empty">还没有成交。先定规则，再按“买入”。</li>
        ) : (
          trades
            .slice(-6)
            .reverse()
            .map((trade) => (
              <li key={trade.id}>
                <span className={trade.side === 'buy' ? 'up' : 'down'}>{trade.side === 'buy' ? '买' : '卖'}</span>
                <b>{trade.qty} 股</b>
                <em>@ {trade.price.toFixed(2)}</em>
                <small>{trade.t}</small>
                {trade.side === 'sell' && (
                  <i className={(trade.pnl ?? 0) >= 0 ? 'is-up' : 'is-down'}>
                    {(trade.pnl ?? 0) >= 0 ? '+' : ''}
                    {money(trade.pnl ?? 0)}
                  </i>
                )}
              </li>
            ))
        )}
      </ol>
    </div>
  );
}
