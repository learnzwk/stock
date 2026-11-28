import { useState } from 'react';

const num = (v: string) => {
  const x = Number(String(v).replace(/[,，%\s]/g, ''));
  return Number.isFinite(x) ? Math.max(0, x) : 0;
};

export default function ReturnCalculator() {
  const [initial, setInitial] = useState('100000');
  const [final, setFinal] = useState('1000000');
  const [years, setYears] = useState('10');
  const [drawdown, setDrawdown] = useState('35');

  const i0 = num(initial);
  const i1 = num(final);
  const y = num(years);
  const dd = Math.min(100, num(drawdown));

  const total = i0 > 0 ? (i1 / i0 - 1) * 100 : 0;
  const cagr = i0 > 0 && y > 0 ? (Math.pow(i1 / i0, 1 / y) - 1) * 100 : null;
  const multiple = i0 > 0 ? i1 / i0 : null;
  const recovery = dd >= 0 && dd < 100 ? (1 / (1 - dd / 100) - 1) * 100 : null;
  const doubleYears = cagr !== null && cagr > 0 ? Math.log(2) / Math.log(1 + cagr / 100) : null;
  const invalid = i0 <= 0 || y <= 0;

  return (
    <div className="not-content calc">
      <header className="calc__head">
        <span>RETURN · 收益率计算器</span>
        <h3>累计、年化与回撤恢复</h3>
        <p>“翻几倍”是情绪语言，“年化多少”才是可比较的语言。回撤恢复的难度，往往被低估。</p>
      </header>
      <div className="calc__grid">
        <label>
          <span>初始资金</span>
          <input inputMode="decimal" value={initial} onChange={(e) => setInitial(e.target.value)} />
        </label>
        <label>
          <span>期末资金</span>
          <input inputMode="decimal" value={final} onChange={(e) => setFinal(e.target.value)} />
        </label>
        <label>
          <span>持有年数</span>
          <input inputMode="decimal" value={years} onChange={(e) => setYears(e.target.value)} />
        </label>
        <label>
          <span>最大回撤（%）</span>
          <input inputMode="decimal" value={drawdown} onChange={(e) => setDrawdown(e.target.value)} />
        </label>
      </div>
      {invalid ? (
        <p className="calc__error">{i0 <= 0 ? '初始资金必须大于 0。' : '持有年数必须大于 0。'}</p>
      ) : (
        <div className="calc__out">
          <div className="calc__stat">
            <small>累计收益</small>
            <b className={total >= 0 ? 'is-up' : 'is-down'}>
              {total >= 0 ? '+' : ''}
              {total.toFixed(1)}%
            </b>
            <em>期末 ÷ 初始 − 1，未计税费与通胀。</em>
          </div>
          <div className="calc__stat">
            <small>年化收益 CAGR</small>
            <b>{cagr === null ? '—' : `${cagr.toFixed(2)}%`}</b>
            <em>把总收益摊平到每一年；长期比较只看这个数。</em>
          </div>
          <div className="calc__stat">
            <small>资金倍数</small>
            <b>{multiple === null ? '—' : `${multiple.toFixed(2)}×`}</b>
            <em>十年十倍 = 年化约 25.9%，不是“每年 100%”。</em>
          </div>
          <div className="calc__stat">
            <small>翻倍所需年数</small>
            <b>{doubleYears === null ? '—' : `${doubleYears.toFixed(1)} 年`}</b>
            <em>按当前年化复利计算，72 法则的精确版。</em>
          </div>
          <div className="calc__stat">
            <small>{dd || 0}% 回撤后回本需</small>
            <b>{recovery === null ? (dd >= 100 ? '无法回本' : '—') : `+${recovery.toFixed(1)}%`}</b>
            <em>亏 35% 需要涨 53.8% 才回本；回撤越大，恢复越非线性。</em>
          </div>
          <div className="calc__stat">
            <small>回撤后剩余本金</small>
            <b>{(100 - dd).toFixed(1)}%</b>
            <em>回撤是“剩余资金”的刻度，不只是情绪数字。</em>
          </div>
        </div>
      )}
      <p className="calc__note">
        长期复利的敌人不是“收益不够高”，而是大回撤与中途被迫离场。先算最坏回撤，再谈年化目标。
      </p>
    </div>
  );
}
