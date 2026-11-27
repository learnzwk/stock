import fs from 'node:fs';
const src = fs.readFileSync('K:/gp/股票六阶成长体系.html', 'utf8');

function openTagEnd(html, i) { return html.indexOf('>', i) + 1; }
function matchElement(html, start) {
  const m = /^<([a-zA-Z][a-zA-Z0-9]*)/.exec(html.slice(start));
  if (!m) throw new Error('not a tag at ' + start);
  const tag = m[1];
  const re = new RegExp(`<(/?)${tag}\\b`, 'g');
  re.lastIndex = start;
  let depth = 0, mm;
  while ((mm = re.exec(html))) {
    if (mm[1] === '/') {
      depth--;
      if (depth === 0) return { html: html.slice(start, openTagEnd(html, mm.index)), end: openTagEnd(html, mm.index), tag, inner: html.slice(openTagEnd(html, start), mm.index) };
    } else {
      const gt = html.indexOf('>', mm.index);
      if (html[gt - 1] !== '/') depth++;
    }
  }
  throw new Error('unclosed ' + tag);
}
function byId(id) {
  const i = src.indexOf(`id="${id}"`);
  if (i < 0) throw new Error('missing ' + id);
  const start = src.lastIndexOf('<', i);
  return matchElement(src, start);
}
const strip = s => s.replace(/\s+/g, ' ').trim();
const textOf = s => strip(s.replace(/<[^>]+>/g, ''));

function innerDiv(html, cls) {
  const i = html.indexOf(`<div class="${cls}">`);
  if (i < 0) return '';
  return matchElement(html, i).inner;
}

const out = { training: [], appendix: [], front: {} };

for (let n = 1; n <= 10; n++) {
  const el = byId(`train-${n}`);
  const h2 = /<h2>([\s\S]*?)<\/h2>/.exec(el.html);
  out.training.push({
    id: `train-${n}`,
    no: String(n).padStart(2, '0'),
    title: textOf(h2[1]),
    body: innerDiv(el.html, 'train-body')
  });
}

for (const id of ['app-cases','app-pro-training','app-math','app-faq','app-checklist','app-rules','app-sources']) {
  const el = byId(id);
  const h3 = /<h3[^>]*>([\s\S]*?)<\/h3>/.exec(el.html);
  const headM = /<div class="app-head">[\s\S]*?<\/div>/.exec(el.html);
  const from = headM ? el.html.indexOf(headM[0]) + headM[0].length : el.html.indexOf('</h3>') + 5;
  const body = el.html.slice(from, el.html.lastIndexOf('</div>'));
  out.appendix.push({ id, title: textOf(h3[1]), body });
}

for (const [key, id] of [['preface','preface'],['howto','howto'],['part0','part-0'],['cover','cover']]) {
  const el = byId(id);
  const kicker = /<div class="kicker">([\s\S]*?)<\/div>/.exec(el.html);
  const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(el.html);
  const h2 = /<h2[^>]*>([\s\S]*?)<\/h2>/.exec(el.html);
  out.front[key] = {
    kicker: kicker ? textOf(kicker[1]) : '',
    title: h1 ? textOf(h1[1]) : (h2 ? textOf(h2[1]) : ''),
    html: el.html
  };
}
fs.writeFileSync('static.json', JSON.stringify(out, null, 1));
console.log('training', out.training.length, out.training.map(t=>t.title));
console.log('appendix', out.appendix.map(a=>a.title));
console.log('front', Object.keys(out.front), out.front.preface.title, out.front.howto.title, out.front.part0.title);
