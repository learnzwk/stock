import { useState } from 'react';

const num = (v: string) => {
  const x = Number(String(v).replace(/[,，%\s]/g, ''));
  return Number.isFinite(x) ? Math.max(0, x) : 0;
};

export default function PositionCalculator() {
  const [equity, setEquity] = useState('100000');
  const [riskPct, setRiskPct] = useState('1');
  const [entry, setEntry] = useState('12.50');
  const [stop, setStop] = useState('11.80');
  const [target, setTarget] = useState('14.60');

  const eq = num(equity);
  const rp = Math.min(100, num(riskPct));
  const en = num(entry);
  const st = num(stop);
  const tg = num(target);

  const riskAmount = eq * (rp / 100);
  const perShareRisk = Math.max(0, en - st);
  const riskShares = perShareRisk > 0 ? Math.floor(riskAmount / perShareRisk / 100) * 100 : 0;
  const affordableShares = en > 0 ? Math.floor(eq / en / 100) * 100 : 0;
  const shares = Math.min(riskShares, affordableShares);
  const positionValue = shares * en;
  const positionPct = eq > 0 ? (positionValue / eq) * 100 : 0;
  const rr = perShareRisk > 0 && tg > en ? (tg - en) / perShareRisk : 0;
  const maxLoss = shares * perShareRisk;
  const cashCapped = riskShares > affordableShares;

  const invalid = eq <= 0 || en <= 0 || st <= 0 || en <= st;
  const overWeight = positionPct > 30;

  return (
    <div className="not-content calc">
      <header className="calc__head">
        <span>POSITION · 仓位计算器</span>
        <h3>先定亏损，再定手数</h3>
        <p>
          按 A 股常见 100 股整手向下取整（科创板最低 200 股，按标的规则调整）。核心不是“买多少”，而是“错了会亏多少”。
        </p>
      </header>
      <div className="calc__grid">
        <label>
          <span>账户权益（元）</span>
          <input inputMode="decimal" value={equity} onChange={(e) => setEquity(e.target.value)} />
        </label>
        <label>
          <span>单笔风险（%）</span>
          <input inputMode="decimal" value={riskPct} onChange={(e) => setRiskPct(e.target.value)} />
        </label>
        <label>
          <span>买入价</span>
          <input inputMode="decimal" value={entry} onChange={(e) => setEntry(e.target.value)} />
        </label>
        <label>
          <span>止损价</span>
          <input inputMode="decimal" value={stop} onChange={(e) => setStop(e.target.value)} />
        </label>
        <label>
          <span>目标价（可选）</span>
          <input inputMode="decimal" value={target} onChange={(e) => setTarget(e.target.value)} />
        </label>
      </div>
      {invalid ? (
        <p className="calc__error">
          {eq <= 0
            ? '账户权益必须大于 0。'
            : '买入价与止损价必须为正，且止损价低于买入价；先想清楚“跌到哪里证明我错了”。'}
        </p>
      ) : (
        <div className="calc__out">
          <div className="calc__stat">
            <small>可承受亏损</small>
            <b>{riskAmount.toFixed(0)} 元</b>
            <em>权益 × 单笔风险比例。单笔 1% 意味着连错 10 次仍保留约 90% 本金。</em>
          </div>
          <div className="calc__stat">
            <small>每股风险</small>
            <b>{perShareRisk.toFixed(2)} 元</b>
            <em>买入价 − 止损价；含滑点时应再留缓冲。</em>
          </div>
          <div className="calc__stat">
            <small>建议手数</small>
            <b>{shares} 股</b>
            <em>
              {Math.floor(shares / 100)} 手（按 100 股/手）· 约 {positionValue.toFixed(0)} 元
              {cashCapped ? '；已按账户现金上限下调' : ''}
            </em>
          </div>
          <div className="calc__stat">
            <small>仓位占比</small>
            <b className={overWeight ? 'is-down' : ''}>{positionPct.toFixed(1)}%</b>
            <em>{overWeight ? '单票超过 30%，除非有强理由，否则先减仓。' : '单票仓位在常见风控区间内。'}</em>
          </div>
          <div className="calc__stat">
            <small>盈亏比（至目标）</small>
            <b>{rr ? rr.toFixed(2) : '—'}</b>
            <em>盈亏比低于 2 时，胜率要求显著上升。</em>
          </div>
          <div className="calc__stat">
            <small>触发止损的实际亏损</small>
            <b>{maxLoss.toFixed(0)} 元</b>
            <em>理论值；跳空与流动性会让实际更大。</em>
          </div>
        </div>
      )}
      <p className="calc__note">
        仓位公式只是上限，不是指令。流动性、相关性、连续止损后的心理状态，都要在按下买入前再打一次折。
      </p>
    </div>
  );
}
