import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const BASE = '/stock/';

const structure = JSON.parse(fs.readFileSync(path.join(root, 'src/data/structure.json'), 'utf8'));
const stages = structure.stages ?? [];

const pad = (n) => String(n).padStart(2, '0');
const write = (rel, html) => {
  const file = path.join(dist, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
};

const page = ({ title, target, note, hashMap = '' }) => `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · 股票六阶成长体系</title>
<link rel="canonical" href="https://learnzwk.github.io${BASE}${target}">
<meta name="robots" content="noindex">
<style>
  :root{color-scheme:light dark}
  body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f7f6f2;color:#16191e;font-family:system-ui,-apple-system,'PingFang SC','Microsoft YaHei',sans-serif}
  .card{max-width:34rem;padding:2.4rem 2.6rem;border:1px solid rgba(22,25,30,.12);border-radius:16px;background:#fffefb;box-shadow:0 24px 60px -40px rgba(22,25,30,.35)}
  .kicker{font-family:ui-monospace,Consolas,monospace;font-size:.66rem;letter-spacing:.18em;color:#9c7130;text-transform:uppercase}
  h1{margin:.7rem 0 .5rem;font-size:1.6rem;letter-spacing:-.02em}
  p{margin:0;color:#5f646c;line-height:1.8;font-size:.92rem}
  a{color:#2c4159;text-underline-offset:.2em}
  @media (prefers-color-scheme:dark){body{background:#0d1014;color:#e7e5df}.card{background:#141920;border-color:rgba(231,229,223,.14);box-shadow:none}p{color:#a7adb5}.kicker{color:#c79a58}a{color:#8fa9c4}}
</style>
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
<meta http-equiv="refresh" content="1;url=${BASE}${target}">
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
  if(m){location.replace('/stock/chapter/'+String(m[1]).padStart(2,'0')+'/'+m[1]+'-'+m[2]+'/');return;}
  m=h.match(/^#stage-(\\d+)/);
  if(m){location.replace('/stock/stage/'+m[1]+'/');return;}
  if(h==='#glossary'){location.replace('/stock/glossary/');return;}
  if(h==='#appendix'){location.replace('/stock/appendix/');return;}
  if(h==='#graph'){location.replace('/stock/graph/');return;}
})();
</script>`;
  if (!html.includes('data-old-hash-bridge')) {
    fs.writeFileSync(home, html.replace('</head>', `<script data-old-hash-bridge>${bridge.replace(/^<script>/, '').replace(/<\/script>/, '')}</script></head>`));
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
<style>
  :root{color-scheme:light dark}
  body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f7f6f2;color:#16191e;font-family:system-ui,-apple-system,'PingFang SC','Microsoft YaHei',sans-serif;background-image:linear-gradient(rgba(22,25,30,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(22,25,30,.05) 1px,transparent 1px);background-size:44px 44px}
  .card{max-width:38rem;margin:2rem;padding:2.6rem 2.8rem;border:1px solid rgba(22,25,30,.13);border-radius:16px;background:#fffefb;box-shadow:0 30px 70px -44px rgba(22,25,30,.4)}
  .kicker{font-family:ui-monospace,Consolas,monospace;font-size:.66rem;letter-spacing:.18em;color:#9c7130;text-transform:uppercase}
  h1{margin:.7rem 0 .6rem;font-size:clamp(1.7rem,4vw,2.3rem);letter-spacing:-.03em}
  p{margin:0;color:#5f646c;line-height:1.85;font-size:.94rem}
  .links{display:flex;flex-wrap:wrap;gap:.55rem;margin-top:1.4rem}
  .links a{padding:.5rem .85rem;border:1px solid rgba(22,25,30,.14);border-radius:999px;color:#2c4159;text-decoration:none;font-size:.82rem;background:#f7f6f2}
  .links a:hover{border-color:rgba(22,25,30,.3);color:#9c7130}
  code{font-family:ui-monospace,Consolas,monospace;font-size:.8rem;background:#f1eee6;padding:.14rem .3rem;border-radius:4px}
  @media (prefers-color-scheme:dark){body{background:#0d1014;color:#e7e5df;background-image:linear-gradient(rgba(231,229,223,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(231,229,223,.05) 1px,transparent 1px)}.card{background:#141920;border-color:rgba(231,229,223,.14);box-shadow:none}p{color:#a7adb5}.kicker{color:#c79a58}.links a{background:#101419;border-color:rgba(231,229,223,.16);color:#8fa9c4}code{background:#1b2028}}
</style>
</head>
<body>
  <div class="card">
    <div class="kicker">404 · LOST IN THE ATLAS</div>
    <h1>这一页不在知识地图上</h1>
    <p>你访问的地址可能属于旧版站点，或已经改名。旧版 <code>chapter/01.html#sec-1-1</code>、<code>stage/1.html</code> 这类链接会自动跳转到新页面；如果停留在这里，请从下面的入口继续。</p>
    <div class="links">
      <a href="/stock/">总览</a>
      <a href="/stock/stage/1/">阶与章</a>
      <a href="/stock/graph/">知识图谱</a>
      <a href="/stock/glossary/">术语速查</a>
      <a href="/stock/tools/">工具台</a>
      <a href="/stock/appendix/">附录</a>
    </div>
  </div>
<script>
(function(){
  var BASE='/stock/';
  var p=location.pathname.replace(/\\/g,'/');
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

console.log('[postbuild] redirect stubs + 404 fallback written');
