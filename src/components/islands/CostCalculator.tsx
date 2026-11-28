import { useState } from 'react';

const num = (v: string) => {
  const x = Number(String(v).replace(/[,，%\s]/g, ''));
  return Number.isFinite(x) ? Math.max(0, x) : 0;
};

export default function CostCalculator() {
  const [amount, setAmount] = useState('50000');
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [commission, setCommission] = useState('0.03');
  const [minFee, setMinFee] = useState('5');
  const [stamp, setStamp] = useState('0.05');
  const [transfer, setTransfer] = useState('0.001');

  const turnover = num(amount);
  const commissionFee = Math.max((turnover * num(commission)) / 100, turnover > 0 ? num(minFee) : 0);
  const stampFee = side === 'sell' ? (turnover * num(stamp)) / 100 : 0;
  const transferFee = (turnover * num(transfer)) / 100;
  const fees = commissionFee + stampFee + transferFee;
  const feePct = turnover > 0 ? (fees / turnover) * 100 : 0;
  const cash = side === 'buy' ? turnover + fees : turnover - fees;
  const buyFees = Math.max((turnover * num(commission)) / 100, turnover > 0 ? num(minFee) : 0) + transferFee;
  const sellFees = buyFees + (turnover * num(stamp)) / 100;
  const roundTripFees = buyFees + sellFees;
  // Break-even is measured against the cash actually paid, not the raw turnover.
  const breakeven = turnover > 0 ? (roundTripFees / (turnover + buyFees)) * 100 : 0;

  return (
    <div className="not-content calc">
      <header className="calc__head">
        <span>COST · 交易成本计算器</span>
        <h3>手续费、印花税与保本线</h3>
        <p>把“赚一点就卖”翻译成数字：先看成本吃掉多少，再谈收益。默认值只作演示，实际以券商与交易所最新标准为准。</p>
      </header>
      <div className="calc__grid">
        <label>
          <span>成交金额（元）</span>
          <input inputMode="decimal" value={amount} onChange={(ev) => setAmount(ev.target.value)} />
        </label>
        <label>
          <span>方向</span>
          <select value={side} onChange={(ev) => setSide(ev.target.value as 'buy' | 'sell')}>
            <option value="buy">买入</option>
            <option value="sell">卖出</option>
          </select>
        </label>
        <label>
          <span>佣金费率（%）</span>
          <input inputMode="decimal" value={commission} onChange={(ev) => setCommission(ev.target.value)} />
        </label>
        <label>
          <span>最低佣金（元）</span>
          <input inputMode="decimal" value={minFee} onChange={(ev) => setMinFee(ev.target.value)} />
        </label>
        <label>
          <span>印花税率（%，仅卖出）</span>
          <input inputMode="decimal" value={stamp} onChange={(ev) => setStamp(ev.target.value)} />
        </label>
        <label>
          <span>过户费率（%）</span>
          <input inputMode="decimal" value={transfer} onChange={(ev) => setTransfer(ev.target.value)} />
        </label>
      </div>
      <div className="calc__out">
        <div className="calc__stat">
          <small>佣金</small>
          <b>{commissionFee.toFixed(2)} 元</b>
          <em>成交金额 × 费率，低于最低佣金时按最低值收取。</em>
        </div>
        <div className="calc__stat">
          <small>印花税</small>
          <b>{stampFee.toFixed(2)} 元</b>
          <em>只在卖出时收取；买入为 0。</em>
        </div>
        <div className="calc__stat">
          <small>过户费</small>
          <b>{transferFee.toFixed(2)} 元</b>
          <em>按成交金额计算，买卖双边。</em>
        </div>
        <div className="calc__stat">
          <small>费用合计</small>
          <b>{fees.toFixed(2)} 元</b>
          <em>占总成交额 {feePct.toFixed(3)}%。</em>
        </div>
        <div className="calc__stat">
          <small>{side === 'buy' ? '实际支出' : '实际到手'}</small>
          <b>{cash.toFixed(2)} 元</b>
          <em>{side === 'buy' ? '成交金额 + 费用' : '成交金额 − 费用'}。</em>
        </div>
        <div className="calc__stat">
          <small>往返保本涨幅</small>
          <b>{breakeven.toFixed(3)}%</b>
          <em>按同金额买入再卖出估算：双边佣金 + 双边过户费 + 卖出印花税；未计滑点与冲击成本。</em>
        </div>
      </div>
      <p className="calc__note">
        高频与低波动策略最容易死在成本上：每次来回 0.1%，一年 200 次就是 20% 的净值损耗。先算成本，再决定频率。
      </p>
    </div>
  );
}
