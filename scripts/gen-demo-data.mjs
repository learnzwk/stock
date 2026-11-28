/**
 * Deterministic synthetic OHLC demo data. Not real market data.
 * 90 trading days for charts + 260 trading days for the paper-trading sandbox.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function makeRnd(initialSeed) {
  let seed = initialSeed;
  return () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
}

function buildRows({ count, seed, startClose, startDate, regime }) {
  const rnd = makeRnd(seed);
  const start = new Date(Date.UTC(...startDate));
  const rows = [];
  let close = startClose;
  let day = 0;
  while (rows.length < count) {
    const d = new Date(start.getTime() + day * 86400000);
    day += 1;
    if (d.getUTCDay() === 0 || d.getUTCDay() === 6) continue;
    const { drift, vol } = regime(rows.length);
    const gap = (rnd() - 0.5) * vol * 0.7;
    const open = +(close * (1 + gap)).toFixed(2);
    const next = +(close * (1 + drift + (rnd() - 0.5) * vol)).toFixed(2);
    const high = +Math.max(open, next, close) * (1 + rnd() * vol * 0.55);
    const low = +Math.min(open, next, close) * (1 - rnd() * vol * 0.55);
    const impulse = Math.abs(next / close - 1);
    const volume = Math.round(1_500_000 + rnd() * 3_000_000 + impulse * 160_000_000);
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
  return rows;
}

const chartRows = buildRows({
  count: 90,
  seed: 20261126,
  startClose: 38.6,
  startDate: [2026, 5, 1],
  regime: () => ({ drift: 0.0009, vol: 0.028 }),
});

const simRows = buildRows({
  count: 260,
  seed: 20261128,
  startClose: 24.8,
  startDate: [2025, 9, 1],
  regime: (index) => {
    if (index < 80) return { drift: 0.0016, vol: 0.018 };
    if (index < 140) return { drift: 0.0001, vol: 0.012 };
    if (index < 200) return { drift: -0.0022, vol: 0.021 };
    return { drift: 0.0013, vol: 0.017 };
  },
});

fs.mkdirSync(path.join(ROOT, 'src/data'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'src/data/ohlc-demo.json'), JSON.stringify(chartRows, null, 2), 'utf8');
fs.writeFileSync(path.join(ROOT, 'src/data/sim-bars.json'), JSON.stringify(simRows, null, 2), 'utf8');
console.log('wrote', chartRows.length, 'chart candles', chartRows[0].t, '→', chartRows.at(-1).t);
console.log('wrote', simRows.length, 'simulation candles', simRows[0].t, '→', simRows.at(-1).t);
