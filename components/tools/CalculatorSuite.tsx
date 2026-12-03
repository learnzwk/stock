'use client';

import { useState } from 'react';
import type { ReactNode } from 'react';
import { Calculator, Percent, Shield, TrendingUp } from 'lucide-react';

type Tool = 'position' | 'cost' | 'return' | 'edge';

function num(value: string, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function money(value: number) {
  return value.toLocaleString('zh-CN', { maximumFractionDigits: 2 });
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
  const c = num(capital);
  const risk = c * num(riskPct) / 100;
  const perShare = Math.max(0, num(entry) - num(stop));
  const shares = perShare > 0 ? Math.floor(risk / perShare) : 0;
  const position = shares * num(entry);
  const positionPct = c > 0 ? (position / c) * 100 : 0;

  return (
    <ToolShell title="仓位计算" note="先定风险，再定股数；不是先看仓位，再补止损。">
      <div className="card-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
        <Field label="账户资金（元）" value={capital} setValue={setCapital} />
        <Field label="单笔风险（%）" value={riskPct} setValue={setRiskPct} />
        <Field label="入场价" value={entry} setValue={setEntry} />
        <Field label="止损价" value={stop} setValue={setStop} />
      </div>
      <ResultGrid
        items={[
          ['每股风险', `${money(perShare)} 元`],
          ['可买股数', `${shares.toLocaleString()} 股`],
          ['持仓金额', `${money(position)} 元`],
          ['仓位占比', `${positionPct.toFixed(1)}%`],
          ['最大亏损', `${money(risk)} 元`],
          ['一手取整', `${Math.floor(shares / 100) * 100} 股`],
        ]}
      />
      <p className="muted" style={{ fontSize: 12, marginBottom: 0 }}>
        A 股按 100 股一手取整；实际还要扣佣金、印花税与滑点，最大亏损会略高于风险预算。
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
  const n = num(shares);
  const commissionRate = num(commission) / 100;
  const slip = num(slippage) / 100;
  const buyCost = b * n * (1 + slip) * commissionRate;
  const sellCost = s * n * (1 - slip) * commissionRate + s * n * 0.001;
  const gross = (s - b) * n;
  const net = gross - buyCost - sellCost;
  const netPct = b * n > 0 ? (net / (b * n)) * 100 : 0;

  return (
    <ToolShell title="交易成本" note="佣金、印花税、滑点分开算；只算佣金会低估成本。">
      <div className="card-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
        <Field label="买入价" value={buy} setValue={setBuy} />
        <Field label="卖出价" value={sell} setValue={setSell} />
        <Field label="股数" value={shares} setValue={setShares} />
        <Field label="佣金（%）" value={commission} setValue={setCommission} />
        <Field label="单边滑点（%）" value={slippage} setValue={setSlippage} />
      </div>
      <ResultGrid
        items={[
          ['毛收益', `${money(gross)} 元`],
          ['买入成本', `${money(buyCost)} 元`],
          ['卖出成本（含印花税）', `${money(sellCost)} 元`],
          ['净收益', `${money(net)} 元`],
          ['净收益率', `${netPct.toFixed(2)}%`],
          ['盈亏平衡涨幅', `${((buyCost + sellCost) / (b * n) * 100 || 0).toFixed(2)}%`],
        ]}
      />
      <p className="muted" style={{ fontSize: 12, marginBottom: 0 }}>
        印花税按卖出金额 0.1% 估算；佣金有最低 5 元限制时，小单成本会更高。
      </p>
    </ToolShell>
  );
}

function ReturnTool() {
  const [initial, setInitial] = useState('100000');
  const [final, setFinal] = useState('180000');
  const [years, setYears] = useState('5');
  const i = num(initial);
  const f = num(final);
  const y = Math.max(0.01, num(years));
  const total = i > 0 ? (f / i - 1) * 100 : 0;
  const cagr = i > 0 && f > 0 ? (Math.pow(f / i, 1 / y) - 1) * 100 : 0;

  return (
    <ToolShell title="复利与年化" note="总收益看结果，年化看时间；两者不能混着说。">
      <div className="card-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
        <Field label="初始资金" value={initial} setValue={setInitial} />
        <Field label="期末资金" value={final} setValue={setFinal} />
        <Field label="年数" value={years} setValue={setYears} />
      </div>
      <ResultGrid
        items={[
          ['总收益', `${total.toFixed(2)}%`],
          ['年化收益（CAGR）', `${cagr.toFixed(2)}%`],
          ['资金倍数', `${(f / i || 0).toFixed(2)}x`],
          ['翻倍所需年数（按此年化）', `${cagr > 0 ? (Math.log(2) / Math.log(1 + cagr / 100)).toFixed(1) : '—'} 年`],
        ]}
      />
    </ToolShell>
  );
}

function EdgeTool() {
  const [winRate, setWinRate] = useState('45');
  const [avgWin, setAvgWin] = useState('2');
  const [avgLoss, setAvgLoss] = useState('1');
  const w = num(winRate) / 100;
  const l = 1 - w;
  const win = num(avgWin);
  const loss = Math.abs(num(avgLoss));
  const expectancy = w * win - l * loss;
  const profitFactor = l * loss > 0 ? (w * win) / (l * loss) : 0;
  const breakeven = win + loss > 0 ? loss / (win + loss) * 100 : 0;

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
          ['盈亏比', `${(win / (loss || 0.0001)).toFixed(2)}`],
          ['利润因子', `${profitFactor.toFixed(2)}`],
          ['盈亏平衡胜率', `${breakeven.toFixed(1)}%`],
          ['结论', expectancy > 0 ? '正期望，可继续验证' : '负期望，先改规则'],
        ]}
      />
      <p className="muted" style={{ fontSize: 12, marginBottom: 0 }}>
        这里的 R 是“1 个单位风险”。先用历史样本估，别用单次结果反推。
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
