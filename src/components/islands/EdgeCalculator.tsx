import { useState } from 'react';

const num = (v: string) => {
  const x = Number(String(v).replace(/[,，%\s]/g, ''));
  return Number.isFinite(x) ? Math.max(0, x) : 0;
};

export default function EdgeCalculator() {
  const [equity, setEquity] = useState('100000');
  const [riskPct, setRiskPct] = useState('1');
  const [winRate, setWinRate] = useState('42');
  const [avgWin, setAvgWin] = useState('2.6');
  const [avgLoss, setAvgLoss] = useState('1');

  const eq = num(equity);
  const rp = Math.min(100, num(riskPct));
  const p = Math.min(100, Math.max(0, num(winRate))) / 100;
  const win = num(avgWin);
  const loss = num(avgLoss);

  const expectancy = p * win - (1 - p) * loss;
  const grossWin = p * win;
  const grossLoss = (1 - p) * loss;
  const profitFactor = grossLoss > 0 ? grossWin / grossLoss : grossWin > 0 ? Infinity : null;
  const breakeven = win + loss > 0 ? (loss / (win + loss)) * 100 : null;
  const payoff = loss > 0 ? win / loss : win > 0 ? Infinity : null;
  const kellyRaw = payoff === null ? 0 : payoff === Infinity ? p : payoff > 0 ? p - (1 - p) / payoff : 0;
  const fullKelly = Math.max(0, kellyRaw);
  const halfKelly = Math.min(0.125, fullKelly / 2);
  const riskAmount = (eq * rp) / 100;
  const expectedCash = riskAmount * expectancy;
  const tone = expectancy === 0 ? 'is-down' : expectancy > 0.2 ? 'is-up' : expectancy > 0 ? '' : 'is-down';
  const toneText =
    expectancy < 0
      ? '负期望：交易次数越多，亏损越确定。先改规则，不要加大仓位。'
      : expectancy === 0
        ? '零期望：扣掉成本后长期不赚钱。规则还没有优势，不要用仓位放大噪音。'
        : expectancy < 0.2
          ? '边际正期望：扣掉滑点与情绪失误后可能归零，谨慎放大。'
          : '正期望：仍需样本外验证与连续止损压力测试。';

  return (
    <div className="not-content calc">
      <header className="calc__head">
        <span>EDGE · 期望值与凯利</span>
        <h3>胜率、盈亏比与仓位上限</h3>
        <p>每笔以 R 为单位（R = 初始止损金额）。期望值回答“这套规则长期赚不赚钱”，凯利回答“最多能下多少”。</p>
      </header>
      <div className="calc__grid">
        <label>
          <span>账户权益（元）</span>
          <input inputMode="decimal" value={equity} onChange={(ev) => setEquity(ev.target.value)} />
        </label>
        <label>
          <span>单笔风险（%）</span>
          <input inputMode="decimal" value={riskPct} onChange={(ev) => setRiskPct(ev.target.value)} />
        </label>
        <label>
          <span>胜率（%）</span>
          <input inputMode="decimal" value={winRate} onChange={(ev) => setWinRate(ev.target.value)} />
        </label>
        <label>
          <span>平均盈利（R）</span>
          <input inputMode="decimal" value={avgWin} onChange={(ev) => setAvgWin(ev.target.value)} />
        </label>
        <label>
          <span>平均亏损（R）</span>
          <input inputMode="decimal" value={avgLoss} onChange={(ev) => setAvgLoss(ev.target.value)} />
        </label>
      </div>
      <div className="calc__out">
        <div className="calc__stat">
          <small>每笔期望值</small>
          <b className={tone}>{expectancy.toFixed(2)} R</b>
          <em>{toneText}</em>
        </div>
        <div className="calc__stat">
          <small>盈亏比</small>
          <b>{payoff === Infinity ? '∞' : payoff === null ? '—' : payoff.toFixed(2)}</b>
          <em>平均盈利 ÷ 平均亏损；胜率低时，盈亏比必须更高。</em>
        </div>
        <div className="calc__stat">
          <small>盈亏平衡胜率</small>
          <b>{breakeven === null ? '—' : `${breakeven.toFixed(1)}%`}</b>
          <em>当前盈亏比下，胜率低于此值就是负期望。</em>
        </div>
        <div className="calc__stat">
          <small>利润因子</small>
          <b>{profitFactor === Infinity ? '∞' : profitFactor === null ? '—' : profitFactor.toFixed(2)}</b>
          <em>总盈利 ÷ 总亏损；低于 1 说明规则不成立。</em>
        </div>
        <div className="calc__stat">
          <small>半凯利风险预算（封顶 12.5%）</small>
          <b>{`${(halfKelly * 100).toFixed(1)}%`}</b>
          <em>
            指单笔风险金额占权益的比例，不是持仓市值占比。全凯利 {`${(fullKelly * 100).toFixed(1)}%`}；实务通常只用
            1/4–1/2 凯利。
          </em>
        </div>
        <div className="calc__stat">
          <small>按 {rp || 0}% 风险的单笔期望</small>
          <b className={tone}>{`${expectedCash.toFixed(0)} 元`}</b>
          <em>期望值是平均值，不是下一笔的结果；连续亏损是常态。</em>
        </div>
      </div>
      <p className="calc__note">
        期望值必须来自样本外、扣完成本的真实交易分布。用回测里的漂亮胜率填这张表，只会得到一张更漂亮的幻觉。
      </p>
    </div>
  );
}
