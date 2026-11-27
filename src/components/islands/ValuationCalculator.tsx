// @ts-nocheck
import { useState } from 'react';

type Num = string;

function n(v: Num) {
  const x = Number(v);
  return Number.isFinite(x) ? x : 0;
}

export default function ValuationCalculator() {
  const [price, setPrice] = useState('42.60');
  const [eps, setEps] = useState('2.35');
  const [bvps, setBvps] = useState('16.80');
  const [dps, setDps] = useState('1.05');
  const [growth, setGrowth] = useState('12');
  const [fairPe, setFairPe] = useState('20');

  const p = n(price);
  const e = n(eps);
  const b = n(bvps);
  const d = n(dps);
  const g = n(growth);
  const fp = n(fairPe);

  const pe = e > 0 ? p / e : 0;
  const pb = b > 0 ? p / b : 0;
  const yieldPct = p > 0 ? (d / p) * 100 : 0;
  const peg = g > 0 && pe > 0 ? pe / g : 0;
  const earningsYield = pe > 0 ? (1 / pe) * 100 : 0;
  const target = e * fp;
  const upside = p > 0 ? ((target - p) / p) * 100 : 0;

  const tone = pe === 0 ? 'na' : pe < 12 ? 'cheap' : pe < 25 ? 'fair' : 'rich';
  const toneText = {
    na: '缺少正 EPS，PE 无法计算。',
    cheap: 'PE 处于低位：先确认盈利是否可持续，低 PE 也可能是“价值陷阱”。',
    fair: 'PE 在常见区间：需要结合增速、ROE 与同业比较，单看 PE 不够。',
    rich: 'PE 偏高：市场已把较高增长预期计入价格，任何低于预期都会杀估值。',
  }[tone];

  return (
    <div className="not-content calc">
      <header className="calc__head">
        <span>VALUATION · 估值计算器</span>
        <h3>PE / PB / 股息率 / PEG</h3>
        <p>输入价格与每股数据，输出可横向比较的估值指标。数字只为演示，不代表任何真实标的。</p>
      </header>
      <div className="calc__grid">
        <label><span>股价（元）</span><input inputMode="decimal" value={price} onChange={(ev) => setPrice(ev.target.value)} /></label>
        <label><span>每股收益 EPS</span><input inputMode="decimal" value={eps} onChange={(ev) => setEps(ev.target.value)} /></label>
        <label><span>每股净资产 BVPS</span><input inputMode="decimal" value={bvps} onChange={(ev) => setBvps(ev.target.value)} /></label>
        <label><span>每股分红 DPS</span><input inputMode="decimal" value={dps} onChange={(ev) => setDps(ev.target.value)} /></label>
        <label><span>预期增速（%）</span><input inputMode="decimal" value={growth} onChange={(ev) => setGrowth(ev.target.value)} /></label>
        <label><span>给定合理 PE</span><input inputMode="decimal" value={fairPe} onChange={(ev) => setFairPe(ev.target.value)} /></label>
      </div>
      <div className="calc__out">
        <div className="calc__stat"><small>市盈率 PE</small><b>{pe ? pe.toFixed(1) : '—'}</b><em>{toneText}</em></div>
        <div className="calc__stat"><small>市净率 PB</small><b>{pb ? pb.toFixed(2) : '—'}</b><em>PB 要与 ROE 一起看：高 ROE 支撑高 PB。</em></div>
        <div className="calc__stat"><small>股息率</small><b>{yieldPct ? `${yieldPct.toFixed(2)}%` : '—'}</b><em>股息率 = 每股分红 ÷ 股价；高股息要查可持续性。</em></div>
        <div className="calc__stat"><small>PEG</small><b>{peg ? peg.toFixed(2) : '—'}</b><em>PEG ≈ PE ÷ 增速；小于 1 常被视为“增长未被充分定价”。</em></div>
        <div className="calc__stat"><small>盈利收益率</small><b>{earningsYield ? `${earningsYield.toFixed(2)}%` : '—'}</b><em>E/P 的倒数视角：与债券收益率比较时更直观。</em></div>
        <div className="calc__stat"><small>按 {fp || 0} 倍 PE 的目标价</small><b>{target ? target.toFixed(2) : '—'}</b><em className={upside >= 0 ? 'is-up' : 'is-down'}>相对现价 {upside >= 0 ? '+' : ''}{upside.toFixed(1)}%</em></div>
      </div>
      <p className="calc__note">估值不是“算出一个精确数字”，而是把一个故事翻译成价格。任何单点估值都要配三个对照：自身历史分位、同业、增速与现金流。</p>
    </div>
  );
}
