import fs from 'node:fs';
import path from 'node:path';
const ROOT = 'K:/gp/stock';
const files = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    if (f === '_build' || f === 'tools' || f === 'node_modules' || f.startsWith('.')) continue;
    const p = path.join(d, f);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p); else files.push(p);
  }
})(ROOT);
const htmls = files.filter(f => f.endsWith('.html'));
const errors = [], warns = [];
const rel = f => path.relative(ROOT, f).replace(/\\/g, '/');
const exists = p => fs.existsSync(p);
for (const f of htmls) {
  if (f.endsWith('404.html')) continue;
  const s = fs.readFileSync(f, 'utf8');
  const r = rel(f);
  if (!/<title>[^<]{4,}<\/title>/.test(s)) errors.push(`${r}: missing title`);
  if (!/name="description" content="[^"]{20,}"/.test(s)) errors.push(`${r}: missing description`);
  if (!/name="viewport"/.test(s)) errors.push(`${r}: missing viewport`);
  const h1 = (s.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) warns.push(`${r}: h1 count ${h1}`);
  if (/href="\/(?!\/)/.test(s)) errors.push(`${r}: root-absolute link`);
  // links
  for (const m of s.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const u = m[1];
    if (/^(https?:|mailto:|tel:|#|data:)/.test(u)) continue;
    let clean = u.split('#')[0].split('?')[0];
    if (!clean) continue;
    const target = path.resolve(path.dirname(f), clean);
    if (!exists(target)) errors.push(`${r}: broken link ${u}`);
    else if (u.includes('#')) {
      const id = u.split('#')[1];
      const t = fs.readFileSync(target, 'utf8');
      if (!t.includes(`id="${id}"`)) errors.push(`${r}: missing anchor ${u}`);
    }
  }
  // duplicate ids
  const ids = [...s.matchAll(/\sid="([^"]+)"/g)].map(x => x[1]);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dup.length) errors.push(`${r}: duplicate ids ${[...new Set(dup)].slice(0,4)}`);
  // img alt
  for (const m of s.matchAll(/<img\b[^>]*>/g)) if (!/alt="/.test(m[0])) errors.push(`${r}: img without alt`);
}
// search index urls
const idx = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/data/search.json'), 'utf8'));
for (const it of idx) {
  const [p, hash] = it.u.split('#');
  const t = path.join(ROOT, p);
  if (!exists(t)) errors.push(`search: missing ${it.u}`);
  else if (hash && !fs.readFileSync(t, 'utf8').includes(`id="${hash}"`)) errors.push(`search: missing anchor ${it.u}`);
}
console.log('html', htmls.length, 'errors', errors.length, 'warnings', warns.length);
console.log(errors.slice(0, 40).join('\n'));
console.log('--- warns ---'); console.log(warns.slice(0, 20).join('\n'));
