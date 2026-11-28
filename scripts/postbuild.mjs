import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');

const structure = JSON.parse(fs.readFileSync(path.join(root, 'src/data/structure.json'), 'utf8'));
const stages = structure.stages ?? [];
const BASE = structure.base.endsWith('/') ? structure.base : `${structure.base}/`;
const SITE = (structure.site ?? 'https://learnzwk.github.io').replace(/\/$/, '');

const pad = (n) => String(n).padStart(2, '0');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const write = (rel, html) => {
  const file = path.join(dist, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
};

const shellCss = `
  :root{color-scheme:dark}
  *{box-sizing:border-box}
  body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0B0E14;color:#EDF1F7;font-family:"Geist",system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;background-image:radial-gradient(ellipse 80% 50% at 50% -10%,rgba(125,211,252,.10),transparent 65%),linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:auto,42px 42px,42px 42px}
  .card{width:min(38rem,calc(100% - 2rem));margin:1rem;padding:2.6rem 2.8rem;border:1px solid rgba(255,255,255,.10);border-radius:18px;background:rgba(18,22,32,.86);box-shadow:0 40px 90px -52px rgba(0,0,0,.95);backdrop-filter:blur(10px)}
  .kicker{font-family:ui-monospace,"Geist Mono",Consolas,monospace;font-size:.66rem;letter-spacing:.18em;color:#7DD3FC;text-transform:uppercase}
  h1{margin:.75rem 0 .6rem;font-size:clamp(1.7rem,4vw,2.3rem);line-height:1.15;letter-spacing:-.03em;color:#EDF1F7}
  p{margin:0;color:#A9B3C2;line-height:1.85;font-size:.94rem}
  a{color:#7DD3FC;text-underline-offset:.22em;text-decoration-thickness:1px}
  a:hover{color:#5EEAD4}
  .links{display:flex;flex-wrap:wrap;gap:.6rem;margin-top:1.5rem}
  .links a{padding:.75rem 1rem;border:1px solid rgba(255,255,255,.12);border-radius:999px;color:#DDE4EE;text-decoration:none;font-size:.82rem;background:#111722;min-height:44px;display:inline-flex;align-items:center}
  .links a:hover{border-color:rgba(125,211,252,.55);color:#7DD3FC}
  code{font-family:ui-monospace,"Geist Mono",Consolas,monospace;font-size:.8rem;background:#171d28;color:#DDE4EE;padding:.16rem .38rem;border-radius:5px;border:1px solid rgba(255,255,255,.08)}
  :focus-visible{outline:2px solid #7DD3FC;outline-offset:3px;border-radius:4px}
  @media (max-width:520px){.card{padding:1.8rem 1.4rem}.links{gap:.5rem}.links a{padding:.7rem .9rem}}
`;

const page = ({ title, target, note, hashMap = '' }) => `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · 股票六阶成长体系</title>
<link rel="canonical" href="${SITE}${BASE}${target}">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#0B0E14">
<meta http-equiv="refresh" content="1;url=${BASE}${target}">
<style>${shellCss}</style>
</head>
<body>
  <div class="card">
    <div class="kicker">MOVED · ${BASE}</div>
    <h1>${title}</h1>
    <p>${note}</p>
    <p style="margin-top:1rem">正在前往 <a href="${BASE}${target}">${BASE}${target}</a> …</p>
  </div>
<script>
(function(){
  var BASE=${JSON.stringify(BASE)};
  ${hashMap}
  location.replace(BASE+${JSON.stringify(target)});
})();
</script>
</body>
</html>`;

// old chapter pages: /stock/chapter/01.html (+ #sec-1-1)
for (const stage of stages) {
  for (const ch of stage.chapters ?? []) {
    const num = ch.no ?? ch.n;
    const nn = pad(num);
    const sectionMap = Array.from({ length: ch.sectionCount ?? 0 }, (_, i) => i + 1)
      .map((s) => `if(h==='#sec-${num}-${s}'){location.replace(BASE+'chapter/${nn}/${num}-${s}/');return;}`)
      .join('\n      ');
    write(
      `chapter/${nn}.html`,
      page({
        title: `第 ${num} 章 · ${ch.title ?? ch.name}`,
        target: `chapter/${nn}/`,
        note: '旧版章节页已迁移到新的知识库结构，正在跳转。',
        hashMap: `var h=location.hash;
      ${sectionMap}
      if(h==='#chapter-${num}'||h==='#ch-${num}'){location.replace(BASE+'chapter/${nn}/');return;}`,
      }),
    );
  }
}

// old stage pages: /stock/stage/1.html
for (const stage of stages) {
  write(
    `stage/${stage.n}.html`,
    page({
      title: `第 ${stage.n} 阶 · ${stage.name}`,
      target: `stage/${stage.n}/`,
      note: '旧版阶段页已迁移，正在跳转。',
    }),
  );
}

// old preface
write(
  'preface.html',
  page({
    title: '前言与读法',
    target: 'preface/',
    note: '前言已迁入新的知识库，正在跳转。',
  }),
);

// old appendix pages (appendix/index.html already is the new page)
const appendixMap = {
  cases: 'cases',
  checklist: 'checklist',
  derivatives: 'derivatives',
  faq: 'faq',
  formulas: 'formulas',
  glossary: '__glossary',
  indicators: 'indicators',
  math: 'math',
  patterns: 'patterns',
  'pro-training': 'pro-training',
  routes: 'routes',
  rules: 'rules',
  schools: 'schools',
  sources: 'sources',
  training: 'training',
};
for (const [oldName, slug] of Object.entries(appendixMap)) {
  const target = slug === '__glossary' ? 'glossary/' : `appendix/${slug}/`;
  write(
    `appendix/${oldName}.html`,
    page({
      title: oldName === 'glossary' ? '术语速查' : `附录 · ${oldName}`,
      target,
      note: '旧版附录页已迁入新的知识库，正在跳转。',
    }),
  );
}

// hash bridge for old home links: /stock/#sec-1-1, #stage-1 ...
const home = path.join(dist, 'index.html');
if (fs.existsSync(home)) {
  const html = fs.readFileSync(home, 'utf8');
  const bridge = `<script>
(function(){
  var h=location.hash||'';
  var m=h.match(/^#sec-(\\d+)-(\\d+)/);
  if(m){location.replace('${BASE}chapter/'+String(m[1]).padStart(2,'0')+'/'+m[1]+'-'+m[2]+'/');return;}
  m=h.match(/^#stage-(\\d+)/);
  if(m){location.replace('${BASE}stage/'+m[1]+'/');return;}
  if(h==='#glossary'){location.replace('${BASE}glossary/');return;}
  if(h==='#appendix'){location.replace('${BASE}appendix/');return;}
  if(h==='#graph'){location.replace('${BASE}graph/');return;}
})();
</script>`;
  if (!html.includes('data-old-hash-bridge')) {
    fs.writeFileSync(
      home,
      html.replace(
        '</head>',
        `<script data-old-hash-bridge>${bridge.replace(/^<script>/, '').replace(/<\/script>/, '')}</script></head>`,
      ),
    );
  }
}

// 404 fallback: map old-style paths, otherwise show a branded page
const notFound = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>页面不存在 · 股票六阶成长体系</title>
<meta name="robots" content="noindex">
<meta name="theme-color" content="#0B0E14">
<link rel="icon" href="${BASE}favicon.svg" type="image/svg+xml">
<style>${shellCss}</style>
</head>
<body>
  <main class="card">
    <div class="kicker">404 · LOST IN THE ATLAS</div>
    <h1>这一页不在知识地图上</h1>
    <p>你访问的地址可能属于旧版站点，或已经改名。旧版 <code>chapter/01.html#sec-1-1</code>、<code>stage/1.html</code> 这类链接会自动跳转到新页面；如果停留在这里，请从下面的入口继续。</p>
    <div class="links">
      <a href="${BASE}">总览</a>
      <a href="${BASE}stage/1/">阶与章</a>
      <a href="${BASE}graph/">知识图谱</a>
      <a href="${BASE}glossary/">术语速查</a>
      <a href="${BASE}tools/">工具台</a>
      <a href="${BASE}appendix/">附录</a>
    </div>
  </main>
<script>
(function(){
  var BASE=${JSON.stringify(BASE)};
  var p=location.pathname.replace(/\\/+/g,'/');
  var rel=p.startsWith(BASE)?p.slice(BASE.length):p.replace(/^\\//,'');
  var h=location.hash||'';
  var m;
  m=rel.match(/^chapter\\/(\\d+)\\.html$/);
  if(m){
    var nn=m[1];
    var sec=h.match(/^#sec-(\\d+)-(\\d+)/);
    location.replace(BASE+'chapter/'+nn+'/'+(sec?sec[1]+'-'+sec[2]+'/':''));
    return;
  }
  m=rel.match(/^stage\\/(\\d+)\\.html$/);
  if(m){location.replace(BASE+'stage/'+m[1]+'/');return;}
  if(rel==='index.html'||rel===''){location.replace(BASE);return;}
  if(rel==='preface.html'){location.replace(BASE+'preface/');return;}
  m=rel.match(/^appendix\\/([a-z0-9-]+)\\.html$/);
  if(m){
    if(m[1]==='index'){location.replace(BASE+'appendix/');return;}
    if(m[1]==='glossary'){location.replace(BASE+'glossary/');return;}
    location.replace(BASE+'appendix/'+m[1]+'/');
    return;
  }
  if(h==='#glossary'){location.replace(BASE+'glossary/');return;}
  if(h==='#graph'){location.replace(BASE+'graph/');return;}
  if(h==='#appendix'){location.replace(BASE+'appendix/');return;}
})();
</script>
</body>
</html>`;

fs.writeFileSync(path.join(dist, '404.html'), notFound);

// The black theme's header button hardcodes aria-controls="starlight__sidebar",
// but the panel it actually opens is `.mobile-nav` (and splash pages have no
// Starlight sidebar at all). Retarget the relationship to the real panel so
// assistive technology always finds the controlled element.
function walkIndex(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkIndex(full, out);
    else if (entry.isFile() && entry.name === 'index.html') out.push(full);
  }
  return out;
}

let mobileNavFixed = 0;
for (const file of walkIndex(dist)) {
  let html = fs.readFileSync(file, 'utf8');
  if (!html.includes('aria-controls="starlight__sidebar"') || !html.includes('class="mobile-nav"')) continue;
  html = html
    .replace(/<div class="mobile-nav"/g, '<div id="site-mobile-nav" class="mobile-nav"')
    .replace(/aria-controls="starlight__sidebar"/g, 'aria-controls="site-mobile-nav"');
  fs.writeFileSync(file, html);
  mobileNavFixed += 1;
}

console.log(`[postbuild] redirect stubs + 404 fallback written; mobile menu aria fixed on ${mobileNavFixed} pages`);
