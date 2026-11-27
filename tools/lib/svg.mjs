export const C = {
  paper: '#FBFAF6', paper2: '#F3F1E9', ink: '#171A1C', ink2: '#3C4245',
  muted: '#6E7476', rule: '#D8D4C6', grid: '#E9E5D8',
  red: '#B03A2C', redSoft: '#EBD5CF', green: '#1F5B47', greenSoft: '#D9E6DF',
  gold: '#8A6D2F', blue: '#2A4A66', white: '#FFFFFF'
};
const FONT = "'Noto Sans SC','PingFang SC','Microsoft YaHei',sans-serif";
const MONO = "ui-monospace,'SFMono-Regular',Consolas,monospace";

export const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

export function T(x, y, s, o = {}) {
  const { size = 12, fill = C.ink2, anchor = 'start', weight = 400, mono = false, opacity = 1, ls = 0 } = o;
  return `<text x="${x}" y="${y}" font-family="${mono ? MONO : FONT}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="${weight}" letter-spacing="${ls}" opacity="${opacity}">${esc(s)}</text>`;
}
export const L = (x1,y1,x2,y2,o={}) => {
  const { stroke = C.rule, w = 1, dash = '', opacity = 1, cap = 'butt' } = o;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}"${dash?` stroke-dasharray="${dash}"`:''} stroke-linecap="${cap}" opacity="${opacity}"/>`;
};
export const R = (x,y,w,h,o={}) => {
  const { fill = 'none', stroke = 'none', sw = 1, rx = 0, opacity = 1, dash = '' } = o;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${stroke!=='none'?` stroke="${stroke}" stroke-width="${sw}"`:''} rx="${rx}"${dash?` stroke-dasharray="${dash}"`:''} opacity="${opacity}"/>`;
};
export const P = (d,o={}) => {
  const { fill='none', stroke=C.ink, w=1.5, dash='', opacity=1 } = o;
  return `<path d="${d}" fill="${fill}"${stroke!=='none'?` stroke="${stroke}" stroke-width="${w}"`:''}${dash?` stroke-dasharray="${dash}"`:''} stroke-linejoin="round" stroke-linecap="round" opacity="${opacity}"/>`;
};
export const Circle = (x,y,r,o={}) => {
  const { fill=C.red, stroke='none', sw=1, opacity=1 } = o;
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${stroke!=='none'?` stroke="${stroke}" stroke-width="${sw}"`:''} opacity="${opacity}"/>`;
};
export function frame(w, h, body, title) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(title)}">
<rect width="${w}" height="${h}" fill="${C.paper}"/>
${body}
</svg>`;
}
export function grid(x, y, w, h, cols = 6, rows = 4, color = C.grid) {
  let s = '';
  for (let i = 1; i < cols; i++) s += L(x + w*i/cols, y, x + w*i/cols, y+h, { stroke: color, w: 1 });
  for (let j = 1; j < rows; j++) s += L(x, y + h*j/rows, x+w, y + h*j/rows, { stroke: color, w: 1 });
  return s;
}
export function candle(x, o, c, hi, lo, yOf, o2 = {}) {
  const { width = 9, up = C.red, down = C.green } = o2;
  const isUp = c >= o;
  const col = isUp ? up : down;
  const yO = yOf(o), yC = yOf(c), yHi = yOf(hi), yLo = yOf(lo);
  const top = Math.min(yO, yC), hgt = Math.max(1.2, Math.abs(yC - yO));
  return L(x, yHi, x, yLo, { stroke: col, w: 1.2 }) +
    R(x - width/2, top, width, hgt, { fill: col, stroke: col, sw: 1 });
}
export function arrowHead(x, y, angle, color = C.muted, size = 6) {
  const a1 = angle + Math.PI * 0.85, a2 = angle - Math.PI * 0.85;
  const p1 = `${x + Math.cos(a1)*size},${y + Math.sin(a1)*size}`;
  const p2 = `${x + Math.cos(a2)*size},${y + Math.sin(a2)*size}`;
  return `<polygon points="${x},${y} ${p1} ${p2}" fill="${color}"/>`;
}
export function leader(x1, y1, x2, y2, label, o = {}) {
  const { color = C.muted, size = 11, anchor = 'start', dx = 0, dy = 0, dash = '3 3' } = o;
  return L(x1, y1, x2, y2, { stroke: color, w: 1, dash }) + Circle(x2, y2, 2.4, { fill: color }) +
    T(x1 + dx, y1 + dy, label, { size, fill: color, anchor });
}
export function rand(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export function series(n, start, drift, vol, seed) {
  const r = rand(seed); const out = []; let v = start;
  for (let i = 0; i < n; i++) { v = v * (1 + drift + (r() - 0.5) * vol); out.push(v); }
  return out;
}
export function pathOf(vals, xOf, yOf) {
  return vals.map((v, i) => `${i ? 'L' : 'M'}${xOf(i).toFixed(1)},${yOf(v).toFixed(1)}`).join(' ');
}
export function wrapLabel(s, n) {
  const out = []; let cur = '';
  for (const ch of s) { cur += ch; if (cur.length >= n) { out.push(cur); cur = ''; } }
  if (cur) out.push(cur);
  return out;
}
