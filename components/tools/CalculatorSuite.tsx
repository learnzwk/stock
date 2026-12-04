'use client';

import { useState } from 'react';
import type { ReactNode } from 'react';
import { Calculator, Percent, Shield, TrendingUp } from 'lucide-react';

type Tool = 'position' | 'cost' | 'return' | 'edge';

function num(value: string, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

const STAMP_RATE = 0.0005;
const TRANSFER_RATE = 0.00001;
const MIN_COMMISSION = 5;

function money(value: number) {
  return value.toLocaleString('zh-CN', { maximumFractionDigits: 2 });
}

function positive(value: number) {
  return Number.isFinite(value) && value > 0;
}

export function CalculatorSuite() {
  const [tool, setTool] = useState<Tool>('position');

  return (
    <div className="stack" style={{ gap: 16 }}>
      <div className="tabs">
        <button type="button" className={`tab ${tool === 'position' ? 'active' : ''}`} onClick={() => setTool('position')}>
          <Shield size={13} /> 仓位
        </button>
        <button type="button" className={`tab ${tool === 'cost' ? 'active' : ''}`} onClick={() => setTool('cost')}>
          <Percent size={13} /> 成本
        </button>
        <button type="button" className={`tab ${tool === 'return' ? 'active' : ''}`} onClick={() => setTool('return')}>
          <TrendingUp size={13} /> 收益
        </button>
        <button type="button" className={`tab ${tool === 'edge' ? 'active' : ''}`} onClick={() => setTool('edge')}>
          <Calculator size={13} /> 期望值
        </button>
      </div>
      {tool === 'position' ? <PositionTool /> : null}
      {tool === 'cost' ? <CostTool /> : null}
      {tool === 'return' ? <ReturnTool /> : null}
      {tool === 'edge' ? <EdgeTool /> : null}
    </div>
  );
}

function PositionTool() {
  const [capital, setCapital] = useState('100000');
  const [riskPct, setRiskPct] = useState('1');
  const [entry, setEntry] = useState('10');
  const [stop, setStop] = useState('9.5');
  const [lotSize, setLotSize] = useState('100');
  const c = Math.max(0, num(capital));
  const risk = c * Math.max(0, num(riskPct)) / 100;
  const perShare = Math.max(0, num(entry) - num(stop));
  const rawShares = perShare > 0 ? risk / perShare : 0;
  const lotInput = num(lotSize, 100);
  const lot = Math.max(1, Math.floor(lotInput));
  const shares = Math.floor(rawShares / lot) * lot;
  const position = shares * num(entry);
  const positionPct = c > 0 ? (position / c) * 100 : 0;
  const actualLoss = shares * perShare;
  const invalid = !positive(c) || !positive(num(entry)) || !positive(num(stop)) || num(riskPct) < 0 || num(riskPct) > 100 || perShare <= 0 || !positive(lotInput);

  return (
    <ToolShell title="仓位计算" note="先定风险，再定股数；不是先看仓位，再补止损。当前只支持多头，止损价必须低于入场价。">
      <div className="card-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
        <Field label="账户资金（元）" value={capital} setValue={setCapital} />
        <Field label="单笔风险（%）" value={riskPct} setValue={setRiskPct} />
        <Field label="入场价" value={entry} setValue={setEntry} />
        <Field label="止损价" value={stop} setValue={setStop} />
        <Field label="每手股数（主板 100 / 科创板 200）" value={lotSize} setValue={setLotSize} />
      </div>
      <ResultGrid
        items={[
          ['每股风险', `${money(perShare)} 元`],
          ['风险预算', `${money(risk)} 元`],
          ['可买股数（按手取整）', `${shares.toLocaleString()} 股`],
          ['持仓金额', `${money(position)} 元`],
          ['仓位占比', `${positionPct.toFixed(1)}%`],
          ['实际最大亏损', `${money(actualLoss)} 元`],
        ]}
      />
      <p className="muted" style={{ fontSize: 12, marginBottom: 0 }}>
        {invalid ? '输入无效：请检查资金、入场价和止损价；止损价必须低于入场价。' : `已按 ${lot} 股/手取整；实际还要扣佣金、印花税、过户费与滑点，最大亏损会略高于 ${money(actualLoss)} 元。`}
      </p>
    </ToolShell>
  );
}
function CostTool() {
  const [buy, setBuy] = useState('10');
  const [sell, setSell] = useState('10.5');
  const [shares, setShares] = useState('1000');
  const [commission, setCommission] = useState('0.03');
  const [slippage, setSlippage] = useState('0.1');
  const b = num(buy);
  const s = num(sell);
  const n = Math.floor(num(shares));
  const commissionRate = Math.max(0, num(commission)) / 100;
  const slip = Math.max(0, Math.min(0.5, num(slippage) / 100));
  const buyPx = b * (1 + slip);
  const sellPx = s * (1 - slip);
  const buyGross = buyPx * n;
  const sellGross = sellPx * n;
  const commissionBuy = n > 0 ? Math.max(buyGross * commissionRate, MIN_COMMISSION) : 0;
  const commissionSell = n > 0 ? Math.max(sellGross * commissionRate, MIN_COMMISSION) : 0;
  const stamp = sellGross * STAMP_RATE;
  const transferBuy = buyGross * TRANSFER_RATE;
  const transferSell = sellGross * TRANSFER_RATE;
  const buyCost = commissionBuy + transferBuy;
  const sellCost = commissionSell + stamp + transferSell;
  const gross = (sellPx - buyPx) * n;
  const net = gross - buyCost - sellCost;
  const netPct = buyGross > 0 ? (net / buyGross) * 100 : 0;
  const sellCostAt = (gross: number) =>
    Math.max(gross * commissionRate, MIN_COMMISSION) + gross * STAMP_RATE + gross * TRANSFER_RATE;
  const netAtSell = (quoted: number) => {
    const grossAt = quoted * (1 - slip) * n;
    return grossAt - sellCostAt(grossAt);
  };
  const targetNet = buyGross + buyCost;
  let breakEven = 0;
  if (n > 0 && b > 0 && slip < 1) {
    let low = 0;
    let high = Math.max(b * 2, 1);
    while (netAtSell(high) < targetNet && high < b * 100) high *= 2;
    for (let i = 0; i < 60; i += 1) {
      const mid = (low + high) / 2;
      if (netAtSell(mid) >= targetNet) high = mid;
      else low = mid;
    }
    breakEven = (low + high) / 2;
  }
  const invalid = !positive(b) || !positive(s) || n <= 0;

  return (
    <ToolShell title="交易成本" note="佣金、印花税、过户费和滑点分开算；只算佣金会低估成本。">
      <div className="card-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
        <Field label="买入价" value={buy} setValue={setBuy} />
        <Field label="卖出价" value={sell} setValue={setSell} />
        <Field label="股数" value={shares} setValue={setShares} />
        <Field label="佣金（%）" value={commission} setValue={setCommission} />
        <Field label="单边滑点（%）" value={slippage} setValue={setSlippage} />
      </div>
      <ResultGrid
        items={[
          ['滑点后买入价', `${money(buyPx)} 元`],
          ['滑点后卖出价', `${money(sellPx)} 元`],
          ['毛收益', `${money(gross)} 元`],
          ['买入成本（佣金+过户费）', `${money(buyCost)} 元`],
          ['卖出成本（佣金+印花税+过户费）', `${money(sellCost)} 元`],
          ['净收益', `${money(net)} 元`],
          ['净收益率', `${netPct.toFixed(2)}%`],
          ['盈亏平衡涨幅', `${b > 0 ? ((breakEven / b - 1) * 100).toFixed(2) : '0.00'}%`],
        ]}
      />
      <p className="muted" style={{ fontSize: 12, marginBottom: 0 }}>
        {invalid ? '输入无效：买入价、卖出价必须为正，股数必须为正整数。' : '印花税按卖出金额 0.05% 计；佣金单边最低 5 元；过户费按成交金额 0.001% 双边计。'}
      </p>
    </ToolShell>
  );
}
function ReturnTool() {
  const [initial, setInitial] = useState('100000');
  const [final, setFinal] = useState('180000');
  const [years, setYears] = useState('5');
  const i = Math.max(0, num(initial));
  const f = Math.max(0, num(final));
  const yearsInput = num(years);
  const y = yearsInput > 0 ? yearsInput : 0;
  const total = i > 0 ? (f / i - 1) * 100 : null;
  const cagr = i > 0 && f > 0 && y > 0 ? (Math.pow(f / i, 1 / y) - 1) * 100 : null;
  const multiple = i > 0 ? f / i : null;
  const invalid = num(initial) <= 0 || num(final) < 0 || yearsInput <= 0;

  return (
    <ToolShell title="复利与年化" note="总收益看结果，年化看时间；两者不能混着说。">
      <div className="card-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
        <Field label="初始资金" value={initial} setValue={setInitial} />
        <Field label="期末资金" value={final} setValue={setFinal} />
        <Field label="年数" value={years} setValue={setYears} />
      </div>
      <ResultGrid
        items={[
          ['总收益', total === null ? '—' : `${total.toFixed(2)}%`],
          ['年化收益（CAGR）', cagr === null ? '—' : `${cagr.toFixed(2)}%`],
          ['资金倍数', multiple === null ? '—' : `${multiple.toFixed(2)}x`],
          ['翻倍所需年数（按此年化）', cagr && cagr > 0 ? `${(Math.log(2) / Math.log(1 + cagr / 100)).toFixed(1)} 年` : '—'],
        ]}
      />
      <p className="muted" style={{ fontSize: 12, marginBottom: 0 }}>
        {invalid ? '输入无效：初始资金与年数必须大于 0，期末资金不能为负。' : 'CAGR 假设期间现金流稳定；有追加或赎回时，应改用资金加权收益率。'}
      </p>
    </ToolShell>
  );
}
function EdgeTool() {
  const [winRate, setWinRate] = useState('45');
  const [avgWin, setAvgWin] = useState('2');
  const [avgLoss, setAvgLoss] = useState('1');
  const rawWinRate = num(winRate);
  const validWinRate = rawWinRate >= 0 && rawWinRate <= 100;
  const w = validWinRate ? rawWinRate / 100 : 0;
  const l = 1 - w;
  const win = Math.max(0, num(avgWin));
  const loss = Math.max(0, num(avgLoss));
  const invalid = !validWinRate || num(avgWin) < 0 || num(avgLoss) < 0;
  const expectancy = invalid ? 0 : w * win - l * loss;
  const profitFactor = invalid ? 0 : l * loss > 0 ? (w * win) / (l * loss) : (w * win > 0 ? null : 0);
  const breakeven = !invalid && win + loss > 0 ? loss / (win + loss) * 100 : 0;

  return (
    <ToolShell title="期望值与盈亏比" note="胜率高不等于赚钱；期望值 = 胜率 × 平均盈利 - 败率 × 平均亏损。">
      <div className="card-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
        <Field label="胜率（%）" value={winRate} setValue={setWinRate} />
        <Field label="平均盈利（R）" value={avgWin} setValue={setAvgWin} />
        <Field label="平均亏损（R）" value={avgLoss} setValue={setAvgLoss} />
      </div>
      <ResultGrid
        items={[
          ['期望值', `${expectancy.toFixed(3)} R/笔`],
          ['盈亏比', `${loss > 0 ? (win / loss).toFixed(2) : '—'}`],
          ['利润因子', `${profitFactor === null ? '∞' : profitFactor.toFixed(2)}`],
          ['盈亏平衡胜率', `${breakeven.toFixed(1)}%`],
          ['结论', expectancy > 0 ? '正期望，可继续验证' : '负期望，先改规则'],
        ]}
      />
      <p className="muted" style={{ fontSize: 12, marginBottom: 0 }}>
        {invalid ? '输入无效：胜率必须在 0–100%，平均盈利与平均亏损不能为负。' : '这里的 R 是“1 个单位风险”。先用历史样本估，别用单次结果反推。'}
      </p>
    </ToolShell>
  );
}
function ToolShell({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <div className="glass" style={{ padding: 22 }}>
      <span className="eyebrow">计算</span>
      <h3 style={{ margin: '8px 0 4px' }}>{title}</h3>
      <p className="muted" style={{ fontSize: 13 }}>{note}</p>
      {children}
    </div>
  );
}

function Field({ label, value, setValue }: { label: string; value: string; setValue: (value: string) => void }) {
  return (
    <div className="field">
      <label>{label}</label>
      <input className="input" type="number" value={value} onChange={(event) => setValue(event.target.value)} />
    </div>
  );
}

function ResultGrid({ items }: { items: Array<[string, string]> }) {
  return (
    <div className="stat-grid mt-2" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
      {items.map(([label, value]) => (
        <div className="stat" key={label}>
          <strong style={{ fontSize: 20 }}>{value}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}
