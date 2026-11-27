/**
 * Deterministic synthetic OHLC demo data. Not real market data.
 * 90 trading days, clearly labelled DEMO in the UI.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let seed = 20261126;
const rnd = () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};

const start = new Date(Date.UTC(2026, 5, 1));
const rows = [];
let close = 38.6;
let day = 0;
while (rows.length < 90) {
  const d = new Date(start.getTime() + day * 86400000);
  day += 1;
  if (d.getUTCDay() === 0 || d.getUTCDay() === 6) continue;
  const drift = 0.0009 + (rnd() - 0.5) * 0.028;
  const open = +(close * (1 + (rnd() - 0.5) * 0.012)).toFixed(2);
  const next = +(close * (1 + drift)).toFixed(2);
  const high = +Math.max(open, next, close) * (1 + rnd() * 0.011);
  const low = +Math.min(open, next, close) * (1 - rnd() * 0.011);
  const volume = Math.round(1_800_000 + rnd() * 4_200_000);
  rows.push({
    t: d.toISOString().slice(0, 10),
    o: open,
    h: +high.toFixed(2),
    l: +low.toFixed(2),
    c: next,
    v: volume,
  });
  close = next;
}

fs.mkdirSync(path.join(ROOT, 'src/data'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'src/data/ohlc-demo.json'), JSON.stringify(rows, null, 2), 'utf8');
console.log('wrote', rows.length, 'synthetic candles', rows[0].t, '→', rows.at(-1).t);
