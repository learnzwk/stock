import fs from 'node:fs';
import { C, T, L, R, P, Circle, frame, grid, candle, arrowHead, rand, pathOf } from './lib/svg.mjs';

const OUT = 'K:/gp/stock/assets/img/fig';
fs.mkdirSync(OUT, { recursive: true });
const write = (name, svg) => { fs.writeFileSync(`${OUT}/${name}.svg`, svg); console.log('·', name); };

function ohlc(n, start, drift, vol, seed) {
  const r = rand(seed); let prev = start; const out = [];
  for (let i = 0; i < n; i++) {
    const o = prev;
    const c = o * (1 + drift + (r() - 0.5) * vol);
    const hi = Math.max(o, c) * (1 + r() * vol * 0.6);
    const lo = Math.min(o, c) * (1 - r() * vol * 0.6);
    out.push({ o, c, hi, lo }); prev = c;
  }
  return out;
}
const ma = (arr, n) => arr.map((_, i) => i < n - 1 ? null : arr.slice(i - n + 1, i + 1).reduce((a, b) => a + b, 0) / n);

/* 01 K 线解剖 */
{
  const W = 760, H = 420;
  const yOf = v => 340 - v * 3.0;
  let b = '';
  b += grid(210, 50, 380, 290, 4, 4);
  b += candle(300, 45, 76, 88, 32, yOf, { width: 36 });
  b += candle(500, 76, 48, 90, 34, yOf, { width: 36 });
  b += T(300, 380, '阳线 · 收盘 > 开盘', { anchor: 'middle', size: 13, weight: 600, fill: C.red });
  b += T(300, 400, '红涨绿跌，是 A 股的读图约定', { anchor: 'middle', size: 10.5, fill: C.muted });
  b += T(500, 380, '阴线 · 收盘 < 开盘', { anchor: 'middle', size: 13, weight: 600, fill: C.green });
  b += T(500, 400, '同样四个价格，方向相反', { anchor: 'middle', size: 10.5, fill: C.muted });
  // 左侧引线
  b += L(150, yOf(88), 272, yOf(88), { stroke: C.muted, w: 1, dash: '3 3' });
  b += L(150, yOf(76), 276, yOf(76), { stroke: C.muted, w: 1, dash: '3 3' });
  b += L(150, yOf(45), 276, yOf(45), { stroke: C.muted, w: 1, dash: '3 3' });
  b += L(150, yOf(32), 272, yOf(32), { stroke: C.muted, w: 1, dash: '3 3' });
  b += T(142, yOf(88) + 4, '最高价', { anchor: 'end', size: 11.5, fill: C.ink2 });
  b += T(142, yOf(76) + 4, '收盘价', { anchor: 'end', size: 11.5, fill: C.ink2 });
  b += T(142, yOf(45) + 4, '开盘价', { anchor: 'end', size: 11.5, fill: C.ink2 });
  b += T(142, yOf(32) + 4, '最低价', { anchor: 'end', size: 11.5, fill: C.ink2 });
  // 实体说明
  b += L(318, yOf(45), 360, yOf(45), { stroke: C.red, w: 1 });
  b += L(318, yOf(76), 360, yOf(76), { stroke: C.red, w: 1 });
  b += L(360, yOf(45), 360, yOf(76), { stroke: C.red, w: 1 });
  b += T(370, (yOf(45) + yOf(76)) / 2 + 4, '实体', { size: 11, fill: C.red });
  b += T(370, (yOf(45) + yOf(76)) / 2 + 22, '开盘到收盘', { size: 10, fill: C.muted });
  b += T(318, yOf(88) - 8, '上影线', { size: 10.5, fill: C.muted });
  b += T(318, yOf(32) + 18, '下影线', { size: 10.5, fill: C.muted });
  b += T(300, 34, '一根 K 线 = 开、高、低、收四个价格', { anchor: 'middle', size: 11, fill: C.muted });
  write('kline-anatomy', frame(W, H, b, 'K 线解剖：一根 K 线记录四个价格'));
}

/* 02 交易时段 */
{
  const W = 760, H = 300;
  const x0 = 40, x1 = 720;
  const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const min0 = toMin('09:15'), min1 = toMin('15:30');
  const xOf = t => x0 + (toMin(t) - min0) / (min1 - min0) * (x1 - x0);
  const y = 128, h = 38;
  const seg = [
    ['09:15', '09:25', C.red, C.white, ''],
    ['09:30', '11:30', C.paper2, C.ink2, '连续竞价'],
    ['11:30', '13:00', C.grid, C.muted, '午休'],
    ['13:00', '14:57', C.paper2, C.ink2, '连续竞价'],
    ['14:57', '15:00', C.red, C.white, ''],
    ['15:05', '15:30', C.green, C.white, '盘后固定价格'],
  ];
  let b = '';
  seg.forEach(([a, z, fill, fg, label]) => {
    const xa = xOf(a), xz = xOf(z);
    b += R(xa, y, Math.max(4, xz - xa), h, { fill, stroke: C.paper, sw: 2 });
    if (label && xz - xa > 70) b += T((xa + xz) / 2, y + 24, label, { anchor: 'middle', size: 11.5, fill: fg, weight: 600 });
  });
  // 时间刻度
  const ticks = [['09:15', 0], ['09:30', 0], ['11:30', 0], ['13:00', 0], ['14:57', 0], ['15:30', 0]];
  ticks.forEach(([t]) => {
    const x = xOf(t);
    b += L(x, y + h, x, y + h + 8, { stroke: C.muted, w: 1 });
    b += T(x, y + h + 24, t, { anchor: 'middle', size: 10, fill: C.muted, mono: true });
  });
  // 上方标注
  b += T(xOf('09:15') - 2, 96, '开盘集合竞价 9:15–9:25', { size: 10.5, fill: C.red, weight: 600 });
  b += L(xOf('09:20'), 104, xOf('09:20'), y, { stroke: C.red, w: 1, dash: '3 3' });
  b += T(xOf('09:20') + 4, 118, '9:20 后不可撤单', { size: 9.5, fill: C.red });
  b += T(xOf('14:57') - 6, 96, '收盘集合竞价 14:57–15:00', { anchor: 'end', size: 10.5, fill: C.red, weight: 600 });
  b += L(xOf('14:57') - 4, 104, xOf('14:58'), y, { stroke: C.red, w: 1, dash: '3 3' });
  b += T(40, y + h + 48, '15:05–15:30 盘后固定价格：按当日收盘价逐笔撮合，未成交部分自动作废', { size: 9.5, fill: C.green });
  b += T(40, 46, 'A 股一个交易日', { size: 14, weight: 600, fill: C.ink });
  b += T(40, 66, '两个集合竞价 + 两段连续竞价 + 盘后固定价格', { size: 10.5, fill: C.muted });
  b += T(40, 258, '注：2026-07-06 起盘后固定价格交易覆盖全部 A 股与沪深 ETF，北交所暂未实施；', { size: 10, fill: C.muted });
  b += T(40, 274, '半日市、临时停牌与各板块细则以交易所公告为准。', { size: 10, fill: C.muted });
  write('session-timeline', frame(W, H, b, 'A 股交易时段时间轴'));
}

/* 03 价格笼子 */
{
  const W = 720, H = 430;
  const prices = [10.24, 10.22, 10.20, 10.10, 10.00, 9.90, 9.80, 9.78, 9.76];
  const y0 = 70, gap = 32;
  const yOf = p => y0 + (10.24 - p) / 0.48 * 280;
  let b = '';
  // 有效区间
  b += R(250, yOf(10.20), 170, yOf(9.80) - yOf(10.20), { fill: C.greenSoft, opacity: .55 });
  b += T(260, yOf(10.20) + 18, '有效申报区间', { size: 11, fill: C.green, weight: 600 });
  b += T(260, yOf(10.20) + 36, '买入 ≤ 10.20', { size: 10, fill: C.muted });
  b += T(260, yOf(10.20) + 52, '卖出 ≥ 9.80', { size: 10, fill: C.muted });
  // 轴
  b += L(180, 60, 180, 370, { stroke: C.ink, w: 1.2 });
  prices.forEach(p => {
    const y = yOf(p);
    const inZone = p <= 10.201 && p >= 9.799;
    const base = Math.abs(p - 10) < 0.001;
    b += L(174, y, 430, y, { stroke: C.grid, w: 1 });
    b += L(180, y, base ? 210 : 192, y, { stroke: base ? C.ink : C.rule, w: base ? 2 : 1 });
    b += T(168, y + 4, p.toFixed(2), { anchor: 'end', size: 11.5, mono: true, fill: base ? C.ink : C.ink2, weight: base ? 700 : 400 });
    if (!inZone) {
      b += T(446, y + 4, '废单', { size: 11, fill: C.red, weight: 600 });
      b += L(436, y, 446, y, { stroke: C.red, w: 1 });
    }
    if (base) b += T(260, y - 8, '基准价 10.00', { size: 10.5, fill: C.ink, weight: 600 });
    if (p === 10.20) b += T(446, y + 4, '买入上限', { size: 10, fill: C.green });
    if (p === 9.80) b += T(446, y + 4, '卖出下限', { size: 10, fill: C.green });
  });
  b += T(40, 46, '价格笼子：基准价 ±2% 与 ±0.10 元的孰宽值', { size: 12.5, weight: 600 });
  b += T(40, 398, '主板：买入价 ≤ max(基准价×102%, 基准价+0.10)；卖出价 ≥ min(基准价×98%, 基准价−0.10)。', { size: 10, fill: C.muted });
  b += T(40, 414, '科创板另设 2% 有效报价区间；连续竞价与集合竞价的规则不同，废单不成交、不占资金。', { size: 10, fill: C.muted });
  write('price-cage', frame(W, H, b, '价格笼子：越界的限价委托会变废单'));
}

/* 04 均线系统 */
{
  const W = 720, H = 420;
  const data = ohlc(96, 9.0, 0.005, 0.04, 11);
  const closes = data.map(d => d.c);
  const m5 = ma(closes, 5), m20 = ma(closes, 20), m60 = ma(closes, 60);
  const all = data.flatMap(d => [d.hi, d.lo]).concat(m60.filter(Boolean));
  const min = Math.min(...all) * .97, max = Math.max(...all) * 1.03;
  const xOf = i => 60 + i * 600 / (data.length - 1);
  const yOf = v => 350 - (v - min) / (max - min) * 270;
  let b = grid(60, 56, 600, 294, 6, 4);
  data.forEach((d, i) => { b += candle(xOf(i), d.o, d.c, d.hi, d.lo, yOf, { width: 5.4 }); });
  const line = (arr, color, w = 1.6) => {
    const pts = arr.map((v, i) => v == null ? null : [xOf(i), yOf(v)]).filter(Boolean);
    return P(pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '), { stroke: color, w });
  };
  b += line(m60, C.red, 1.9); b += line(m20, C.blue, 1.7); b += line(m5, C.gold, 1.4);
  // 图例
  const lx = 78, ly = 78;
  b += L(lx, ly, lx + 18, ly, { stroke: C.gold, w: 2 }); b += T(lx + 24, ly + 4, 'MA5', { size: 10, fill: C.muted, mono: true });
  b += L(lx + 70, ly, lx + 88, ly, { stroke: C.blue, w: 2 }); b += T(lx + 94, ly + 4, 'MA20', { size: 10, fill: C.muted, mono: true });
  b += L(lx + 140, ly, lx + 158, ly, { stroke: C.red, w: 2 }); b += T(lx + 164, ly + 4, 'MA60', { size: 10, fill: C.muted, mono: true });
  // 多头排列
  b += T(78, 112, '多头排列：MA5 > MA20 > MA60', { size: 10.5, fill: C.ink2, weight: 600 });
  b += T(78, 128, '短、中、长期成本依次抬高', { size: 9.5, fill: C.muted });
  // 回踩
  const i2 = 74;
  b += Circle(xOf(i2), yOf(closes[i2]), 5, { fill: C.paper, stroke: C.blue, sw: 1.6 });
  b += L(xOf(i2), yOf(closes[i2]) + 8, xOf(i2) - 6, 392, { stroke: C.blue, w: 1, dash: '3 3' });
  b += T(xOf(i2) - 10, 408, '回踩 MA20 不破', { anchor: 'end', size: 10.5, fill: C.blue });
  b += T(60, 44, '均线 = 过去 N 日平均成本', { size: 11, fill: C.muted });
  write('ma-system', frame(W, H, b, '均线系统：多头排列与回踩支撑'));
}

/* 05 量价六场景 */
{
  const W = 760, H = 500;
  const panels = [
    { t: '价涨量增', v: '健康', c: C.green, price: [20, 28, 26, 36, 44, 52, 60], vol: [18, 22, 20, 30, 38, 44, 50] },
    { t: '价涨量缩', v: '背离', c: C.red, price: [22, 30, 42, 50, 58, 64, 70], vol: [44, 40, 32, 26, 20, 16, 12] },
    { t: '价跌量增', v: '恐慌 / 出货', c: C.red, price: [68, 60, 52, 46, 38, 30, 24], vol: [14, 20, 28, 36, 44, 52, 58] },
    { t: '价跌量缩', v: '缩量止跌', c: C.gold, price: [64, 56, 48, 42, 38, 36, 35], vol: [50, 44, 34, 26, 18, 12, 9] },
    { t: '天量天价', v: '顶部警示', c: C.red, price: [24, 34, 48, 60, 68, 64, 58], vol: [10, 18, 26, 40, 72, 60, 44] },
    { t: '地量地价', v: '变盘前夜', c: C.blue, price: [58, 46, 38, 32, 30, 32, 35], vol: [40, 30, 22, 14, 8, 10, 14] },
  ];
  let b = '';
  panels.forEach((p, k) => {
    const col = k % 3, row = Math.floor(k / 3);
    const x = 24 + col * 244, y = 24 + row * 236, w = 224, h = 206;
    b += R(x, y, w, h, { fill: C.white, stroke: C.grid });
    const min = Math.min(...p.price), max = Math.max(...p.price);
    const px = i => x + 18 + i * (w - 36) / 6;
    const py = v => y + 78 + (max - v) / (max - min || 1) * 70;
    b += T(x + 16, y + 26, p.t, { size: 12.5, weight: 600, fill: C.ink });
    b += T(x + w - 16, y + 26, p.v, { size: 9.5, fill: p.c, anchor: 'end' });
    b += P(p.price.map((v, i) => `${i ? 'L' : 'M'}${px(i).toFixed(1)},${py(v).toFixed(1)}`).join(' '), { stroke: p.c, w: 1.9 });
    p.price.forEach((v, i) => { if (i === 3) b += Circle(px(i), py(v), 2.6, { fill: p.c }); });
    const vmax = Math.max(...p.vol);
    b += L(x + 16, y + 186, x + w - 16, y + 186, { stroke: C.rule });
    p.vol.forEach((v, i) => {
      const bh = 8 + v / vmax * 34;
      b += R(px(i) - 6, y + 184 - bh, 12, bh, { fill: p.c, opacity: .3 });
    });
    b += T(x + 16, y + 199, '量', { size: 8.5, fill: C.muted });
    b += T(x + w - 16, y + 199, '价', { size: 8.5, fill: C.muted, anchor: 'end' });
  });
  b += T(24, 488, '量价只描述分歧大小，不直接给方向；同一形态在趋势不同位置的含义可能相反。', { size: 10.5, fill: C.muted });
  write('volume-scenarios', frame(W, H, b, '六种量价场景'));
}

/* 06 BOLL */
{
  const W = 720, H = 400;
  const closes = [];
  let v = 40; const r = rand(21);
  for (let i = 0; i < 80; i++) {
    if (i > 42 && i < 54) v += (r() - .5) * .5; else v += .22 + (r() - .5) * 2.4;
    closes.push(v);
  }
  const mid = ma(closes, 20);
  const sd = closes.map((_, i) => { if (i < 19) return null; const s = closes.slice(i - 19, i + 1); const m = mid[i]; return Math.sqrt(s.reduce((a, b) => a + (b - m) ** 2, 0) / 20); });
  const up = mid.map((m, i) => m == null ? null : m + 2 * sd[i]);
  const lo = mid.map((m, i) => m == null ? null : m - 2 * sd[i]);
  const min = Math.min(...lo.filter(Boolean)) - 3, max = Math.max(...up.filter(Boolean)) + 3;
  const xOf = i => 60 + i * 600 / 79, yOf = v => 330 - (v - min) / (max - min) * 260;
  let b = grid(60, 50, 600, 280, 6, 4);
  const upP = up.map((v, i) => v == null ? null : [xOf(i), yOf(v)]).filter(Boolean);
  const loP = lo.map((v, i) => v == null ? null : [xOf(i), yOf(v)]).filter(Boolean);
  const area = upP.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ') +
    loP.slice().reverse().map(p => `L${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ') + 'Z';
  b += R(xOf(43), 50, xOf(54) - xOf(43), 280, { fill: C.gold, opacity: .06 });
  b += P(area, { fill: C.blue, opacity: .06, stroke: 'none' });
  b += P(pathOf(closes, xOf, yOf), { stroke: C.ink, w: 1.5 });
  b += P(pathOf(mid.filter(Boolean), i => xOf(i + 19), yOf), { stroke: C.blue, w: 1.2, dash: '4 4' });
  b += P(pathOf(up.filter(Boolean), i => xOf(i + 19), yOf), { stroke: C.blue, w: 1, opacity: .55 });
  b += P(pathOf(lo.filter(Boolean), i => xOf(i + 19), yOf), { stroke: C.blue, w: 1, opacity: .55 });
  b += T(xOf(48.5), 42, '收口（波动率压缩）', { anchor: 'middle', size: 10.5, fill: C.gold });
  b += Circle(xOf(66), yOf(closes[66]), 3, { fill: C.red });
  b += T(60, 358, '中轨 = MA20；上下轨 = 中轨 ± 2 倍标准差。带宽是波动率，不是方向。', { size: 10.5, fill: C.muted });
  b += T(60, 376, '收口后突破常伴随放量；但假突破同样常见，需用收盘价与量能确认。', { size: 10.5, fill: C.muted });
  write('boll', frame(W, H, b, '布林带：收口与开口'));
}

/* 07 RSI 背离 */
{
  const W = 720, H = 430;
  const closes = [30, 33, 31, 38, 42, 39, 46, 50, 46, 54, 58, 53, 60, 64, 58, 67, 72, 66, 74, 78];
  const rsi = [40, 46, 42, 52, 56, 50, 58, 63, 55, 60, 65, 57, 61, 64, 58, 62, 66, 59, 63, 65];
  const xOf = i => 70 + i * 580 / 19;
  let b = '';
  const yP = v => 190 - (v - 28) / 58 * 110;
  const yR = v => 370 - (v - 20) / 60 * 90;
  b += grid(70, 60, 580, 130, 6, 2);
  b += P(closes.map((v, i) => `${i ? 'L' : 'M'}${xOf(i)},${yP(v)}`).join(' '), { stroke: C.ink, w: 1.7 });
  b += T(70, 50, '价格', { size: 11, fill: C.muted });
  // 价格两个高点
  b += Circle(xOf(8), yP(closes[8]), 3.5, { fill: C.red });
  b += Circle(xOf(16), yP(closes[16]), 3.5, { fill: C.red });
  b += L(xOf(8), yP(closes[8]) - 8, xOf(8), yP(closes[8]) - 26, { stroke: C.red, w: 1, dash: '3 3' });
  b += L(xOf(16), yP(closes[16]) - 8, xOf(16), yP(closes[16]) - 26, { stroke: C.red, w: 1, dash: '3 3' });
  b += L(xOf(8), yP(closes[8]) - 26, xOf(16), yP(closes[16]) - 26, { stroke: C.red, w: 1, dash: '3 3' });
  b += T(xOf(16) + 10, yP(closes[16]) - 6, '价格 HH', { size: 10, fill: C.red });
  // RSI 面板
  b += grid(70, 240, 580, 130, 6, 2);
  b += L(70, yR(70), 650, yR(70), { stroke: C.red, w: 1, dash: '5 4' });
  b += L(70, yR(30), 650, yR(30), { stroke: C.green, w: 1, dash: '5 4' });
  b += T(656, yR(70) + 4, '70', { size: 9, fill: C.red, mono: true });
  b += T(656, yR(30) + 4, '30', { size: 9, fill: C.green, mono: true });
  b += P(rsi.map((v, i) => `${i ? 'L' : 'M'}${xOf(i)},${yR(v)}`).join(' '), { stroke: C.blue, w: 1.6 });
  b += T(70, 232, 'RSI(14)', { size: 11, fill: C.muted });
  b += Circle(xOf(10), yR(rsi[10]), 3.5, { fill: C.blue });
  b += Circle(xOf(16), yR(rsi[16]), 3.5, { fill: C.blue });
  b += L(xOf(10), yR(rsi[10]) + 8, xOf(10), yR(rsi[10]) + 24, { stroke: C.blue, w: 1, dash: '3 3' });
  b += L(xOf(16), yR(rsi[16]) + 8, xOf(16), yR(rsi[16]) + 24, { stroke: C.blue, w: 1, dash: '3 3' });
  b += L(xOf(10), yR(rsi[10]) + 24, xOf(16), yR(rsi[16]) + 24, { stroke: C.blue, w: 1, dash: '3 3' });
  b += T(xOf(16) + 10, yR(rsi[16]) + 18, 'RSI LH', { size: 10, fill: C.blue });
  b += T(70, 410, '顶背离只是“动能减弱”的证据，不是卖出指令；需等价格结构破坏或均线失守确认。', { size: 10.5, fill: C.muted });
  write('rsi-divergence', frame(W, H, b, 'RSI 顶背离'));
}

/* 08 头肩顶 */
{
  const W = 720, H = 430;
  const pts = [[70, 300], [130, 180], [190, 230], [280, 110], [370, 230], [430, 170], [520, 300], [600, 330]];
  let b = grid(60, 50, 600, 290, 6, 4);
  b += P(pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' '), { stroke: C.ink, w: 1.8 });
  b += L(70, 230, 620, 230, { stroke: C.blue, w: 1.2, dash: '6 4' });
  b += T(624, 234, '颈线', { size: 10, fill: C.blue });
  b += T(130, 164, '左肩', { anchor: 'middle', size: 10.5, fill: C.muted });
  b += T(280, 94, '头', { anchor: 'middle', size: 10.5, fill: C.muted });
  b += T(430, 154, '右肩', { anchor: 'middle', size: 10.5, fill: C.muted });
  b += T(280, 72, '头部量能通常最大，右肩缩量', { anchor: 'middle', size: 10, fill: C.muted });
  // 量能
  const vols = [30, 46, 38, 66, 44, 26, 42, 34];
  vols.forEach((v, i) => { b += R(pts[i][0] - 7, 396 - v, 14, v, { fill: C.ink2, opacity: .16 }); });
  b += T(60, 412, '量能', { size: 9, fill: C.muted });
  // 量度跌幅
  b += L(560, 230, 560, 340, { stroke: C.red, w: 1, dash: '4 4' });
  b += arrowHead(560, 340, Math.PI / 2, C.red, 5);
  b += T(330, 344, '量度跌幅 ≈ 头部到颈线的高度', { size: 10, fill: C.red });
  b += L(470, 340, 556, 340, { stroke: C.red, w: 1, dash: '3 3' });
  b += T(60, 46, '跌破颈线才算确认；只跌破右肩不算。', { size: 10.5, fill: C.muted });
  write('pattern-neckline', frame(W, H, b, '头肩顶：颈线与量度跌幅'));
}

/* 09 波浪 */
{
  const W = 720, H = 400;
  const pts = [[70, 300], [130, 200], [170, 245], [260, 130], [310, 175], [400, 80], [470, 190], [520, 155], [580, 235], [645, 210]];
  let b = grid(50, 50, 620, 280, 6, 4);
  b += P(pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' '), { stroke: C.ink, w: 1.8 });
  const labels = ['0', '1', '2', '3', '4', '5', 'A', 'B', 'C'];
  const above = [false, true, false, true, false, true, false, true, false];
  for (let i = 0; i < 9; i++) {
    const [x, y] = pts[i];
    b += Circle(x, y, 3, { fill: i <= 5 ? C.red : C.green });
    b += T(x, above[i] ? y - 12 : y + 20, labels[i], { anchor: 'middle', size: 11.5, weight: 600, fill: i <= 5 ? C.red : C.green });
  }
  b += T(50, 360, '推动浪 1–3–5 向上，2–4 回调；之后 A–B–C 三浪调整。', { size: 10.5, fill: C.muted });
  b += T(50, 378, '失效条件：2 浪跌破 0 点、4 浪进入 1 浪区间、3 浪不是最长——任一成立就重新数。', { size: 10.5, fill: C.muted });
  write('elliott', frame(W, H, b, '五浪推动与三浪调整'));
}

/* 10 风险与仓位 */
{
  const W = 800, H = 410;
  const yOf = v => 330 - (v - 9) / 3.2 * 250;
  let b = grid(60, 70, 560, 260, 6, 4);
  b += L(60, yOf(10), 620, yOf(10), { stroke: C.ink, w: 1.2 });
  b += L(60, yOf(9.4), 620, yOf(9.4), { stroke: C.red, w: 1.1, dash: '5 4' });
  b += L(60, yOf(11.8), 620, yOf(11.8), { stroke: C.green, w: 1.1, dash: '5 4' });
  b += R(60, yOf(10), 560, yOf(9.4) - yOf(10), { fill: C.red, opacity: .09 });
  b += R(60, yOf(11.8), 560, yOf(10) - yOf(11.8), { fill: C.green, opacity: .09 });
  b += T(632, yOf(10) + 4, '入场 10.00', { size: 10, fill: C.ink, mono: true });
  b += T(632, yOf(9.4) + 4, '止损 9.40', { size: 10, fill: C.red, mono: true });
  b += T(632, yOf(11.8) + 4, '目标 11.80', { size: 10, fill: C.green, mono: true });
  b += T(72, yOf(9.7), '风险 1R = 0.60（6%）', { size: 10.5, fill: C.red });
  b += T(72, yOf(11.4), '收益 3R = 1.80（18%）', { size: 10.5, fill: C.green });
  b += T(60, 46, '仓位 = 总资金 × 单笔风险% ÷ 止损幅度%', { size: 12.5, weight: 600, fill: C.ink });
  b += T(60, 64, '例：100 万 × 1% ÷ 6% ≈ 16.7 万市值（约 16,700 股，按 10 元计）', { size: 10.5, fill: C.muted });
  b += T(60, 390, '盈亏比 3:1 时，胜率 30% 仍有正期望；但滑点与跳空会让实际亏损超过 1R。', { size: 10.5, fill: C.muted });
  write('risk-position', frame(W, H, b, '以风险定仓位：1R 与 3R'));
}

/* 11 回撤 */
{
  const W = 720, H = 380;
  const eq = [100, 104, 102, 110, 118, 115, 126, 132, 128, 138, 150, 146, 155, 162, 158, 168, 176, 170, 180, 188, 184, 192, 200];
  const xOf = i => 70 + i * 580 / (eq.length - 1), yOf = v => 320 - (v - 90) / 120 * 240;
  let b = grid(70, 50, 580, 270, 6, 4);
  b += P(eq.map((v, i) => `${i ? 'L' : 'M'}${xOf(i)},${yOf(v)}`).join(' '), { stroke: C.ink, w: 1.8 });
  const pi = 14, ti = 11;
  b += P(`M${xOf(pi)},${yOf(eq[pi])} L${xOf(ti)},${yOf(eq[ti])}`, { stroke: C.red, w: 1, dash: '4 4' });
  b += Circle(xOf(pi), yOf(eq[pi]), 4, { fill: C.red });
  b += Circle(xOf(ti), yOf(eq[ti]), 4, { fill: C.green });
  b += R(xOf(pi) - 34, yOf(eq[pi]) - 30, 68, 18, { fill: C.paper });
  b += T(xOf(pi), yOf(eq[pi]) - 16, '峰值 162', { anchor: 'middle', size: 10, fill: C.red });
  b += R(xOf(ti) - 34, yOf(eq[ti]) + 12, 68, 18, { fill: C.paper });
  b += T(xOf(ti), yOf(eq[ti]) + 26, '谷底 104', { anchor: 'middle', size: 10, fill: C.green });
  b += R(xOf(pi) + 12, (yOf(eq[pi]) + yOf(eq[ti])) / 2 - 8, 70, 18, { fill: C.paper });
  b += T(xOf(pi) + 16, (yOf(eq[pi]) + yOf(eq[ti])) / 2 + 5, '回撤 −36%', { size: 10.5, fill: C.red });
  b += T(70, 360, '从 162 跌到 104 是 −36%；要从 104 回到 162，需要 +56%。跌幅与恢复涨幅不对称。', { size: 10.5, fill: C.muted });
  write('drawdown', frame(W, H, b, '回撤与恢复的不对称'));
}

/* 12 订单簿 */
{
  const W = 720, H = 430;
  const asks = [[10.05, 3200], [10.04, 2100], [10.03, 1600], [10.02, 900], [10.01, 400]];
  const bids = [[10.00, 700], [9.99, 1200], [9.98, 2000], [9.97, 2800], [9.96, 3600]];
  let b = '';
  b += T(40, 38, '卖盘 Ask', { size: 11, fill: C.red, weight: 600 });
  b += T(680, 38, '挂单量（手）', { size: 10, fill: C.muted, anchor: 'end' });
  const maxV = 3600;
  asks.forEach(([p, v], i) => {
    const y = 60 + i * 30;
    b += T(52, y + 14, p.toFixed(2), { size: 12, mono: true, fill: C.red });
    b += R(110, y + 3, v / maxV * 380, 14, { fill: C.red, opacity: .16 });
    b += T(500, y + 14, v.toLocaleString(), { size: 10.5, mono: true, fill: C.muted });
  });
  b += L(40, 218, 680, 218, { stroke: C.rule });
  b += T(40, 244, '买盘 Bid', { size: 11, fill: C.green, weight: 600 });
  bids.forEach(([p, v], i) => {
    const y = 256 + i * 30;
    b += T(52, y + 14, p.toFixed(2), { size: 12, mono: true, fill: C.green });
    b += R(110, y + 3, v / maxV * 380, 14, { fill: C.green, opacity: .16 });
    b += T(500, y + 14, v.toLocaleString(), { size: 10.5, mono: true, fill: C.muted });
  });
  b += L(540, 204, 540, 232, { stroke: C.ink, w: 1.4 });
  b += T(548, 220, '价差 0.01 元', { size: 10, fill: C.ink });
  b += T(40, 404, '盘口是“意愿”，不是“成交”：挂单可撤、可隐藏，单看某一档的堆量容易被诱导。', { size: 10.5, fill: C.muted });
  b += T(40, 420, '主动买入吃掉卖一叫外盘，主动卖出砸向买一叫内盘；对倒可以让内外盘同时失真。', { size: 10.5, fill: C.muted });
  write('order-book', frame(W, H, b, '订单簿：买卖五档与价差'));
}

/* 13 期权损益 */
{
  const W = 720, H = 460;
  const xOf = s => 70 + (s - 70) / 60 * 580, yOf = v => 310 - v / 25 * 230;
  let b = grid(70, 60, 580, 250, 6, 4);
  b += L(70, yOf(0), 650, yOf(0), { stroke: C.ink, w: 1.2 });
  b += T(656, yOf(0) + 4, '损益', { size: 9.5, fill: C.muted });
  const call = s => Math.max(0, s - 100) - 3;
  const put = s => Math.max(0, 100 - s) - 3;
  const p1 = [], p2 = [];
  for (let s = 70; s <= 130; s += 2) { p1.push([xOf(s), yOf(call(s))]); p2.push([xOf(s), yOf(put(s))]); }
  b += P(p1.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' '), { stroke: C.red, w: 2 });
  b += P(p2.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' '), { stroke: C.blue, w: 2 });
  b += L(xOf(103), yOf(0), xOf(103), yOf(-8), { stroke: C.red, w: 1, dash: '4 4' });
  b += L(xOf(97), yOf(0), xOf(97), yOf(-8), { stroke: C.blue, w: 1, dash: '4 4' });
  b += T(xOf(103), yOf(-9) + 12, '103', { anchor: 'middle', size: 10, fill: C.red, mono: true });
  b += T(xOf(97), yOf(-9) + 12, '97', { anchor: 'middle', size: 10, fill: C.blue, mono: true });
  // 图例（图下方）
  b += L(90, 374, 108, 374, { stroke: C.red, w: 2 });
  b += T(116, 378, '买入认购（K=100，权利金 3）', { size: 10.5, fill: C.muted });
  b += L(380, 374, 398, 374, { stroke: C.blue, w: 2 });
  b += T(406, 378, '买入认沽（K=100，权利金 3）', { size: 10.5, fill: C.muted });
  b += T(70, 438, '买方最大亏损是权利金，卖方最大亏损理论无限；损益图只描述到期日，不描述过程中的保证金与波动。', { size: 10.5, fill: C.muted });
  write('option-payoff', frame(W, H, b, '期权到期损益：买入认购与买入认沽'));
}

/* 14 收益率曲线 */
{
  const W = 720, H = 390;
  const tenors = [1, 2, 5, 10, 30];
  const curves = [
    { name: '正常（陡峭）', color: C.green, vals: [2.1, 2.4, 2.8, 3.1, 3.5] },
    { name: '平坦', color: C.gold, vals: [2.7, 2.75, 2.8, 2.82, 2.85] },
    { name: '倒挂', color: C.red, vals: [3.6, 3.5, 3.2, 2.9, 2.8] },
  ];
  const xOf = i => 80 + i * 540 / 4, yOf = v => 320 - (v - 1.8) / 2.2 * 220;
  let b = grid(80, 100, 540, 220, 5, 4);
  b += L(80, 320, 620, 320, { stroke: C.ink });
  tenors.forEach((t, i) => { b += T(xOf(i), 342, t + 'Y', { anchor: 'middle', size: 10, fill: C.muted, mono: true }); });
  b += T(80, 42, '到期收益率', { size: 10, fill: C.muted });
  curves.forEach((cu, k) => {
    b += P(cu.vals.map((v, i) => `${i ? 'L' : 'M'}${xOf(i)},${yOf(v)}`).join(' '), { stroke: cu.color, w: 2 });
    cu.vals.forEach((v, i) => b += Circle(xOf(i), yOf(v), 2.8, { fill: cu.color }));
    b += L(200 + k * 150, 66, 222 + k * 150, 66, { stroke: cu.color, w: 2 });
    b += T(228 + k * 150, 70, cu.name, { size: 10, fill: cu.color });
  });
  [2, 3, 4].forEach(v => { b += T(72, yOf(v) + 4, v + '%', { anchor: 'end', size: 9, fill: C.muted, mono: true }); });
  b += T(80, 368, '曲线形状反映期限溢价与增长/通胀预期；倒挂是预警，不是精确的衰退时点。', { size: 10.5, fill: C.muted });
  write('yield-curve', frame(W, H, b, '收益率曲线的三种形状'));
}

/* 15 周期象限 */
{
  const W = 720, H = 480;
  const L0 = 90, T0 = 70, R0 = 630, B0 = 400, cx = (L0 + R0) / 2, cy = (T0 + B0) / 2;
  let b = '';
  b += R(L0, T0, R0 - L0, B0 - T0, { fill: C.white, stroke: C.rule });
  b += L(cx, T0, cx, B0, { stroke: C.rule });
  b += L(L0, cy, R0, cy, { stroke: C.rule });
  b += T(cx, 46, '通胀 ↑', { anchor: 'middle', size: 11, fill: C.muted });
  b += T(cx, 428, '通胀 ↓', { anchor: 'middle', size: 11, fill: C.muted });
  b += T(76, cy + 4, '增长弱', { anchor: 'start', size: 10.5, fill: C.muted });
  b += T(644, cy + 4, '增长强', { anchor: 'end', size: 10.5, fill: C.muted });
  const q = [
    [L0 + 120, T0 + 70, '滞胀', C.red, ['现金', '商品 / 能源'], '增长弱 · 通胀高'],
    [cx + 120, T0 + 70, '过热', C.gold, ['商品 / 周期', '谨慎久期'], '增长强 · 通胀高'],
    [L0 + 120, cy + 110, '衰退', C.blue, ['债券 / 防御', '等待政策'], '增长弱 · 通胀低'],
    [cx + 120, cy + 110, '复苏', C.green, ['股票 / 成长', '信用扩张'], '增长强 · 通胀低'],
  ];
  q.forEach(([x, y, name, col, items, sub]) => {
    b += R(x - 78, y - 28, 156, 92, { fill: C.paper, stroke: 'none' });
    b += T(x, y, name, { anchor: 'middle', size: 17, weight: 700, fill: col });
    b += T(x, y + 20, sub, { anchor: 'middle', size: 9.5, fill: C.muted });
    b += T(x, y + 42, items[0], { anchor: 'middle', size: 10.5, fill: C.ink2 });
    b += T(x, y + 58, items[1], { anchor: 'middle', size: 10.5, fill: C.ink2 });
  });
  b += T(60, 462, '美林时钟是叙事框架，不是择时开关：周期长度、政策干预与资产定价会改变轮动顺序。', { size: 10.5, fill: C.muted });
  write('cycle-clock', frame(W, H, b, '增长—通胀四象限与资产偏好'));
}

/* 16 复利（对数轴） */
{
  const W = 720, H = 380;
  const xOf = y => 70 + y * 560 / 30;
  const yOf = v => 320 - Math.log2(v) / 7 * 250;
  let b = grid(70, 60, 560, 260, 6, 7);
  b += L(70, 320, 630, 320, { stroke: C.ink });
  b += L(70, 60, 70, 320, { stroke: C.ink });
  [0, 5, 10, 15, 20, 25, 30].forEach(y => b += T(xOf(y), 340, y + ' 年', { anchor: 'middle', size: 9.5, fill: C.muted, mono: true }));
  [1, 2, 4, 8, 16, 32, 64, 128].forEach(v => b += T(62, yOf(v) + 4, v + '×', { anchor: 'end', size: 9, fill: C.muted, mono: true }));
  [[0.05, C.blue, '5%'], [0.10, C.gold, '10%'], [0.15, C.red, '15%']].forEach(([r, c, lab]) => {
    const pts = [];
    for (let y = 0; y <= 30; y++) pts.push([xOf(y), yOf(Math.pow(1 + r, y))]);
    b += P(pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '), { stroke: c, w: 2 });
    b += T(xOf(30) - 6, yOf(Math.pow(1 + r, 30)) - 10, lab, { anchor: 'end', size: 10, fill: c, mono: true });
  });
  b += T(70, 48, '1 元本金，按年复利（纵轴为对数刻度）', { size: 10.5, fill: C.muted });
  b += T(70, 362, '10% 年化约 7.2 年翻倍（72 法则）；15% 约 4.8 年。复利的分母是时间，不是运气。', { size: 10.5, fill: C.muted });
  write('compound', frame(W, H, b, '复利曲线'));
}

/* 17 清偿顺序 */
{
  const W = 720, H = 390;
  const rows = [
    ['营业收入', 100, C.ink2, ''],
    ['供应商 / 员工', -28, C.gold, '−'],
    ['利息', -12, C.gold, '−'],
    ['税费', -15, C.gold, '−'],
    ['债权人本金', -20, C.red, '−'],
    ['股东剩余', 25, C.green, ''],
  ];
  let b = '';
  let acc = 0;
  const yOf = v => 330 - v * 2.3;
  b += L(50, yOf(0), 670, yOf(0), { stroke: C.ink, w: 1.2 });
  rows.forEach(([label, v, c, sign], i) => {
    const x = 60 + i * 100;
    const start = (i === 0 || i === 5) ? 0 : acc;
    const top = v >= 0 ? yOf(start + v) : yOf(start);
    b += R(x, top, 62, Math.abs(v) * 2.3, { fill: c, opacity: .85 });
    b += T(x + 31, top - 8, sign + Math.abs(v), { anchor: 'middle', size: 10, mono: true, fill: c });
    const lines = label.split(' / ');
    lines.forEach((ln, k) => b += T(x + 31, 352 + k * 13, ln, { anchor: 'middle', size: 9.5, fill: C.muted }));
    acc = i === 0 ? v : (i === 5 ? acc : acc + v);
    if (i < 5) b += L(x + 62, yOf(acc), x + 100, yOf(acc), { stroke: C.rule, w: 1, dash: '3 3' });
  });
  b += T(50, 44, '公司价值分配：股东排在最后', { size: 12.5, weight: 600 });
  b += T(50, 62, '数字为示意，单位：元 / 每 100 元收入', { size: 10, fill: C.muted });
  b += T(50, 388, '普通股是剩余索取权：供应商、员工、债权人拿完，剩下的才归股东；清算时可能一分不剩。', { size: 10.5, fill: C.muted });
  write('ownership-waterfall', frame(W, H, b, '公司价值分配与股东剩余索取权'));
}

/* 18 利润到现金流 */
{
  const W = 720, H = 370;
  const rows = [['净利润', 100, C.ink2], ['折旧摊销', 30, C.gold], ['应收增加', -25, C.red], ['存货增加', -15, C.red], ['经营现金流', 90, C.green]];
  let b = '';
  let acc = 0;
  const yOf = v => 300 - v * 2.1;
  b += L(50, yOf(0), 670, yOf(0), { stroke: C.ink, w: 1.2 });
  rows.forEach(([label, v, c], i) => {
    const x = 70 + i * 116;
    const start = (i === 0 || i === 4) ? 0 : acc;
    const top = v >= 0 ? yOf(start + v) : yOf(start);
    b += R(x, top, 64, Math.abs(v) * 2.1, { fill: c, opacity: .82 });
    b += T(x + 32, top - 9, i === 0 || i === 4 ? String(v) : (v > 0 ? '+' : '−') + Math.abs(v), { anchor: 'middle', size: 10.5, mono: true, fill: c });
    b += T(x + 32, 324, label, { anchor: 'middle', size: 9.5, fill: C.muted });
    acc = i === 0 ? v : (i === 4 ? acc : acc + v);
    if (i < 4) b += L(x + 64, yOf(acc), x + 116, yOf(acc), { stroke: C.rule, w: 1, dash: '3 3' });
  });
  b += T(50, 44, '利润是会计结果，现金流是生存底线', { size: 12.5, weight: 600 });
  b += T(50, 62, '单位：百万元；应收与存货增加会占用现金，折旧不消耗现金。', { size: 10, fill: C.muted });
  b += T(50, 356, '连续多年“净利润高、经营现金流低”，要么是高速扩张，要么是回款/存货出了问题。', { size: 10.5, fill: C.muted });
  write('profit-to-cash', frame(W, H, b, '净利润到经营现金流的桥'));
}

/* 19 ETF 折溢价 */
{
  const W = 720, H = 370;
  const nav = [1.00, 1.01, 1.02, 1.03, 1.02, 1.04, 1.05, 1.04, 1.06, 1.07];
  const px = [1.00, 1.02, 1.05, 1.08, 1.05, 1.04, 1.09, 1.07, 1.07, 1.08];
  const xOf = i => 70 + i * 560 / 9, yOf = v => 300 - (v - .98) / .12 * 230;
  let b = grid(70, 60, 560, 240, 6, 4);
  b += P(nav.map((v, i) => `${i ? 'L' : 'M'}${xOf(i)},${yOf(v)}`).join(' '), { stroke: C.blue, w: 2 });
  b += P(px.map((v, i) => `${i ? 'L' : 'M'}${xOf(i)},${yOf(v)}`).join(' '), { stroke: C.red, w: 2 });
  b += L(80, 84, 98, 84, { stroke: C.red, w: 2 }); b += T(106, 88, '二级市场价格', { size: 10, fill: C.muted });
  b += L(80, 104, 98, 104, { stroke: C.blue, w: 2 }); b += T(106, 108, '基金净值 / IOPV', { size: 10, fill: C.muted });
  b += R(xOf(3) - 9, yOf(px[3]), 18, yOf(nav[3]) - yOf(px[3]), { fill: C.red, opacity: .18 });
  b += T(xOf(3) + 14, yOf(1.062), '溢价 8%', { size: 10, fill: C.red });
  b += T(70, 350, '溢价套利：申购份额 → 二级卖出；折价反向。额度受限、流动性枯竭时套利会失效，溢价可以更高。', { size: 10.5, fill: C.muted });
  write('etf-premium', frame(W, H, b, 'ETF 折溢价与套利'));
}
