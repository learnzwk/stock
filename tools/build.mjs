import fs from 'node:fs';
import path from 'node:path';
import { page, sidebar, esc, fmt, arr, cn, pad } from './lib/render.mjs';

const OUT = 'K:/gp/stock';
const src = JSON.parse(fs.readFileSync('K:/gp/stock/tools/source.json', 'utf8'));
const stat = JSON.parse(fs.readFileSync('K:/gp/stock/tools/static.json', 'utf8'));
const ENR = JSON.parse(fs.readFileSync('K:/gp/stock/tools/enrichment.json', 'utf8')).sections;
const gFix = src.GLOSSARY.find(g => g.t === '一手');
if (gFix) gFix.d = 'A 股最小交易单位。沪深主板与创业板通常 1 手 = 100 股；科创板 200 股起、北交所 100 股起，均可按 1 股递增。';
const PAT = JSON.parse(fs.readFileSync('K:/gp/stock/tools/pattern-index.json', 'utf8'));

/* ---------------- 模型 ---------------- */
const stages = src.DATA;
const chapters = [];
const points = [];
let no = 0;
stages.forEach((stage, si) => {
  stage.modules.forEach((mod, mi) => {
    no += 1;
    const ch = { no, si, mi, key: `${si + 1}-${mi + 1}`, mod, stage, points: [] };
    mod.points.forEach((p, pi) => {
      const sec = Object.assign({}, p, {
        pi, key: `${no}.${pi + 1}`, id: `sec-${no}-${pi + 1}`,
        chapter: ch,
        mins: Math.max(1, Math.round(textLen([p.plain, p.analogy, ...(p.logic || []), ...(p.use || []), p.fit, p.fail, p.trap, p.sum].join('')) / 330))
      });
      ch.points.push(sec); points.push(sec);
    });
    chapters.push(ch);
  });
});
const chByNo = Object.fromEntries(chapters.map(c => [c.no, c]));
const TOTAL = points.length;

function textLen(s) { return String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, '').length; }
function wrapTables(html) {
  return String(html || '').replace(/<table\b[\s\S]*?<\/table>/g, (tbl, offset, full) => {
    const before = full.slice(Math.max(0, offset - 60), offset);
    return before.includes('table-scroll') ? tbl : `<div class="table-scroll">${tbl}</div>`;
  });
}
function chapterHref(fromRoot, n) { return `${fromRoot}chapter/${pad(n)}.html`; }
function secHref(fromRoot, sec) { return `${chapterHref(fromRoot, sec.chapter.no)}#${sec.id}`; }

/* 前置与关联 */
const PREREQ = { 2:1,3:2,4:3,5:4,6:5,7:6,8:7,9:8,10:9,11:10,12:11,13:12,14:13,15:14,16:15,17:15,18:14,19:16,20:19,21:20,22:16,23:20,24:23,25:23,26:2,27:19,28:2,29:20,30:23,31:25,32:9,33:28,34:26,35:27,36:30,37:31,38:36,39:38,40:16,41:17,42:33,43:30,44:21,45:25,46:36,47:20,48:23,49:10,50:10,51:2,52:27 };
const RELATED = { 16:[40],17:[41],21:[44],25:[45],28:[33,42],30:[43],33:[42],36:[46],37:[46],40:[16],41:[17],42:[28,33],43:[30],44:[21],45:[25],46:[36,37] };

/* 第六阶分群 */
const S6_GROUPS = [
  { title: '核心 · 市场、系统与风险', from: 26, to: 31, desc: '先把微观结构、因子、衍生品、全球宏观、风险工程与顶级认知打成一个可运转的系统。' },
  { title: '工具箱 · 流派、品种、执行与模型', from: 32, to: 35, desc: '把技术流派、衍生品品种、执行架构与机器学习当作工具箱，而不是新的信仰。' },
  { title: '演练 · 把前五阶合成方案', from: 36, to: 46, desc: '综合实战、能力模型、职业一天、短线/长线全书、组合与心理、案例与毕业考核。' },
  { title: '实务 · 跨资产、合规与研究工程', from: 47, to: 52, desc: '债券利率、基金 ETF、公司行为、会计税务、监管合规、数据建模——职业化的六块底板。' },
];
const ROLE = {};
S6_GROUPS.forEach(g => { for (let n = g.from; n <= g.to; n++) ROLE[n] = g.title.split(' · ')[0]; });

/* ---------------- 文本修复 ---------------- */
const TEXT_FIX = [
  ['收盘集合竞价不能撤单？规则要按交易所最新；不确定就不参与。', '收盘集合竞价阶段不接受撤单（以交易所规则为准）；不确定就不参与。'],
  ['**一手** = 100 股（A 股）', '**一手** = 100 股（沪深主板与创业板）；科创板 200 股起，北交所 100 股起、1 股递增'],
  ['A 股 100 股；不同市场规则不同。', '沪深主板/创业板 100 股；科创板 200 股起、北交所 100 股起，均可 1 股递增。'],
];
function fixText(s) {
  let out = String(s == null ? '' : s);
  for (const [a, b] of TEXT_FIX) out = out.split(a).join(b);
  return out;
}
function deepHtml(key) {
  let h = src.DEEP[key] || '';
  h = h.replace('<h4>逐讲精讲</h5>', '<h4>逐讲精讲</h4>');
  h = h.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  h = h.replace(/<h4>/g, '<h3>').replace(/<\/h4>/g, '</h3>').replace(/<h5>/g, '<h4>').replace(/<\/h5>/g, '</h4>');
  return h;
}
function splitDeep(html) {
  const re = /<h3>\s*本章要解决的问题\s*<\/h3>\s*<p>([\s\S]*?)<\/p>/;
  const m = html.match(re);
  if (!m) return { intro: '', rest: html };
  return { intro: m[1], rest: html.replace(m[0], '') };
}

/* ---------------- 图示 ---------------- */
const FIG_CACHE = {};
function figSize(name) {
  if (FIG_CACHE[name]) return FIG_CACHE[name];
  try {
    const s = fs.readFileSync(`${OUT}/assets/img/fig/${name}.svg`, 'utf8');
    const m = /viewBox="0 0 (\d+) (\d+)"/.exec(s);
    FIG_CACHE[name] = m ? { w: +m[1], h: +m[2] } : { w: 720, h: 400 };
  } catch (e) { FIG_CACHE[name] = { w: 720, h: 400 }; }
  return FIG_CACHE[name];
}

/* ---------------- 公共片段 ---------------- */
function stageChip(ch) {
  return `<span class="chip chip--stage">第${cn(ch.si + 1)}阶 · ${esc(ch.stage.name)}</span>`;
}
function readMins(ch) {
  const body = ch.points.reduce((a, p) => a + textLen([p.plain, p.analogy, ...(p.logic || []), ...(p.use || []), p.fit, p.fail, p.trap, p.sum].join('')), 0);
  return Math.max(4, Math.round((body + textLen(src.DEEP[ch.key] || '')) / 340));
}
function railHtml(ch) {
  const keys = ch.points.map(p => p.key).join(',');
  const toc = ch.points.map(p => `<a href="#${p.id}"><span>${p.chapter.no}.${p.pi + 1}</span>${esc(p.t)}</a>`).join('');
  return `<aside class="rail" aria-label="本章导航">
  <div class="rail__block">
    <div class="rail__title">本章目录</div>
    <nav class="toc">${toc}</nav>
  </div>
  <div class="rail__block">
    <div class="rail__title">阅读进度</div>
    <div class="rail__meter"><span>本章已读</span><b data-chcount>0 / ${ch.points.length}</b></div>
    <div class="meter"><i data-chmeter="${keys}"></i></div>
    <p class="rail__hint">全书进度 <span data-readcount>0 / ${TOTAL}</span> · 保存在本机</p>
    <div class="rail__actions" style="margin-top:12px"><button class="markbtn" data-markchapter="${keys}" aria-pressed="false">标记本章已读</button></div>
  </div>
  <div class="rail__block">
    <div class="rail__title">本章信息</div>
    <p class="rail__hint" style="margin:0">第 ${ch.no} 章 · ${ch.points.length} 节<br>约 ${readMins(ch)} 分钟<br>${esc(ch.stage.n)} ${esc(ch.stage.name)}</p>
  </div>
</aside>`;
}

/* ---------------- 首页 ---------------- */
function homePage() {
  const ladder = stages.map((s, si) => {
    const list = chapters.filter(c => c.si === si);
    const secs = list.reduce((a, c) => a + c.points.length, 0);
    return `<a class="ladder__row" href="stage/${si + 1}.html" data-stage="${si + 1}">
      <span class="ladder__no">${pad(si + 1)}</span>
      <span class="ladder__name">${esc(s.name)}<small>${esc(s.tag)}</small></span>
      <span class="ladder__meta"><b>${secs} 节</b> · ${list.length} 章<br>${esc(s.period)}</span>
    </a>`;
  }).join('');

  const ticks = chapters.map(ch => ch.points.map((p, i) => {
    const h = 16 + ((ch.no + i) % 5) * 7;
    return `<a href="chapter/${pad(ch.no)}.html#${p.id}" data-stage="${ch.si + 1}" style="--h:${h}px" title="${ch.no}.${i + 1} ${esc(p.t)}" aria-label="${ch.no}.${i + 1} ${esc(p.t)}"></a>`;
  }).join('')).join('');

  const system = stages.map((s, si) => {
    const list = chapters.filter(c => c.si === si);
    return `<div class="system__row" data-stage="${si + 1}">
      <span class="system__n">${pad(si + 1)}</span>
      <span class="system__name">${esc(s.name)}</span>
      <span class="system__desc">${fmt(s.goal)}</span>
      <span class="system__out">${esc(s.output)}</span>
    </div>`;
  }).join('');

  const routes = src.ROUTES.map(r => {
    const links = arr(r.links).map(l => {
      const m = String(l.href).match(/#mod-(\d+)-(\d+)/);
      if (!m) return '';
      const ch = chapters.find(c => c.si === +m[1] - 1 && c.mi === +m[2] - 1);
      return ch ? `<a href="chapter/${pad(ch.no)}.html">${esc(l.t)}</a>` : '';
    }).filter(Boolean).join(' · ');
    return `<article class="route">
      <div class="route__top"><span class="chip">${esc(r.tag)}</span><span class="chip chip--accent">${esc(r.cycle)}</span></div>
      <h3>${esc(r.name)}</h3>
      <p class="route__sub">${esc(r.sub)}</p>
      <dl><dt>投入</dt><dd>${esc(r.time)}</dd><dt>核心</dt><dd>${esc(r.core)}</dd></dl>
      <div class="route__steps">${arr(r.steps).map(s => `<span>${esc(s)}</span>`).join('')}</div>
      <p class="route__links">${links}</p>
      <ul>${arr(r.rules).map(x => `<li>${fmt(x)}</li>`).join('')}</ul>
      <p class="route__death"><b>最常见死法：</b>${fmt(r.death)}</p>
    </article>`;
  }).join('');

  const appCards = [
    ['术语表', `${src.GLOSSARY.length} 条`, '按拼音与主题查概念，附常见误区。', 'appendix/glossary.html'],
    ['指标手册', `${src.INDICATORS.length} 个`, '参数、信号、失效场景一页看完。', 'appendix/indicators.html'],
    ['公式库', `${src.FORMULAS.length} 条`, '从均线到 Greeks，含口径与边界。', 'appendix/formulas.html'],
    ['形态图鉴', `${src.PATTERNS.length} 种`, 'K 线组合与反转/整理形态图解。', 'appendix/patterns.html'],
    ['流派地图', `${src.SCHOOLS.length} 派`, '技术、价值、量化、宏观的坐标。', 'appendix/schools.html'],
    ['衍生品', `${src.DERIVS.length} 种`, '期货、期权、互换、结构化。', 'appendix/derivatives.html'],
    ['规则速查', '2026-11', 'A 股交易、退市、税负、披露。', 'appendix/rules.html'],
    ['执行清单', '50 条', '下单前、持仓中、复盘时的检查项。', 'appendix/checklist.html'],
  ].map(([t, n, d, u]) => `<a class="appcard" href="${u}"><b>${n}</b><span>${t}</span><small>${d}</small></a>`).join('');

  const content = `
<section class="home-hero">
  <div class="hero-grid">
    <div class="hero-title">
      <div class="hero-kicker"><span class="chip chip--accent">2026 版</span><span class="chip">规则基准日 2026-11-26</span></div>
      <h1>股票<br><em>六阶</em>成长体系</h1>
      <p class="hero-dek">从「我买的到底是什么」到「如何活得久」：<b>6 阶、52 章、335 节</b>的股票训练教程。每个方法都写清适用、失效与陷阱，每章都有可执行清单。</p>
      <div class="hero-actions">
        <a class="btn" href="appendix/training.html">从第 0 篇开始 ${arrow()}</a>
        <a class="btn btn--ghost" href="#structure">看全书结构</a>
      </div>
      <div class="hero-facts">
        <div><b>6</b>阶</div><div><b>52</b>章</div><div><b>335</b>节</div><div><b>433</b>术语</div>
      </div>
    </div>
    <div class="ladder" aria-label="六阶概览">${ladder}</div>
  </div>
  <div class="tape" aria-hidden="true">${ticks}</div>
  <div class="tape-legend"><span><span class="legend-full">每一道刻度 = 一节正文 · 颜色 = 所属阶段 · 悬停看标题</span><span class="legend-short">每道刻度 = 一节 · 颜色 = 阶段</span></span><span>335 SECTIONS</span></div>
</section>

<section class="stats" aria-label="全书数据">
  <div class="stat"><b>6</b><span>STAGES</span></div>
  <div class="stat"><b>52</b><span>CHAPTERS</span></div>
  <div class="stat"><b>335</b><span>SECTIONS</span></div>
  <div class="stat"><b>433</b><span>GLOSSARY</span></div>
  <div class="stat"><b>67</b><span>FORMULAS</span></div>
  <div class="stat"><b>16</b><span>PATTERNS</span></div>
</section>

<section class="home-section" id="structure">
  <div class="section-head">
    <div><p class="eyebrow">STRUCTURE</p><h2>六阶不是章节，<br>是六层能力</h2></div>
    <p>每一阶都有明确的前置能力与产出。前一篇没过，后一篇的高阶工具只会变成噪音。第六阶的 27 章按「核心 → 工具箱 → 演练 → 实务」四层组织，后段是前段的应用，不是重复。</p>
  </div>
  <div class="system">${system}</div>
</section>

<section class="home-section" id="routes">
  <div class="section-head">
    <div><p class="eyebrow">TWO ROUTES</p><h2>先选一条路，<br>至少走 90 天</h2></div>
    <p>短线赚情绪与流动性的钱，长线赚企业价值与分红的钱。两条路的投入、能力与死法完全不同。最常见的亏损，是在两条路之间来回跳。</p>
  </div>
  <div class="routes">${routes}</div>
</section>

<section class="home-section" id="appendix">
  <div class="section-head">
    <div><p class="eyebrow">REFERENCE</p><h2>速查、图鉴与清单</h2></div>
    <p>正文之外的工具层：术语、指标、公式、形态、流派、衍生品、规则与执行清单。写交易计划时，从这里查数。</p>
  </div>
  <div class="appgrid">${appCards}</div>
</section>

<section class="home-section" id="preface">
  <div class="section-head">
    <div><p class="eyebrow">PREFACE</p><h2>这本书不承诺<br>让你快速赚钱</h2></div>
    <div>
      <p style="font-family:var(--serif);font-size:19px;line-height:1.85;color:var(--ink)">它承诺的是：让你少用错误的方法，少在错误的地方重仓，少把运气当能力。</p>
      <p style="margin-top:16px"><a class="linkarrow" href="preface.html">读前言与三遍读法</a></p>
    </div>
  </div>
</section>`;
  return page({
    title: '股票六阶成长体系 · 2026',
    desc: '从零基础到顶尖交易者的股票训练教程：6 阶、52 章、335 节，涵盖技术分析、基本面、资金面、交易系统、宏观配置、债券基金、衍生品、合规与研究工程。',
    root: '', active: 'index.html', bodyClass: 'page-home', content, showSide: false, plain: true
  });
}

function arrow() {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" width="15" height="15" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
}

/* ---------------- 阶段页 ---------------- */
function stagePage(si) {
  const stage = stages[si];
  const list = chapters.filter(c => c.si === si);
  const secs = list.reduce((a, c) => a + c.points.length, 0);
  let rows = '';
  if (si === 5) {
    rows = S6_GROUPS.map(g => {
      const items = list.filter(c => c.no >= g.from && c.no <= g.to).map(chrow).join('');
      return `<section class="stage-block">
        <h2>${esc(g.title)}</h2>
        <p class="muted" style="font-size:13.5px;margin-top:-8px">${esc(g.desc)}</p>
        <div class="chlist" style="margin-top:16px">${items}</div>
      </section>`;
    }).join('');
  } else {
    rows = `<div class="chlist">${list.map(chrow).join('')}</div>`;
  }
  const tasks = arr(stage.tasks).map((t, i) => `<li><span class="n">${pad(i + 1)}</span><div><b>${fmt(t.t)}</b><p>${fmt(t.d)}</p></div></li>`).join('');
  const exam = arr(stage.exam).map(x => `<li>${fmt(x)}</li>`).join('');
  const nav = `<div class="pager">
    ${si > 0 ? `<a href="${si}.html"><small>上一阶</small>第${cn(si)}阶 · ${esc(stages[si - 1].name)}</a>` : `<a class="is-empty"><small>上一阶</small>—</a>`}
    ${si < 5 ? `<a class="next" href="${si + 2}.html"><small>下一阶</small>第${cn(si + 2)}阶 · ${esc(stages[si + 1].name)}</a>` : `<a class="next" href="../appendix/index.html"><small>继续</small>附录与速查</a>`}
  </div>`;
  const content = `
<header class="stage-head" data-stage="${si + 1}">
  <div class="ch-eyebrow"><span class="chip chip--stage">PART ${pad(si + 1)}</span><span class="chip">${esc(stage.n)}</span><span class="chip">${esc(stage.period)}</span></div>
  <h1>第${cn(si + 1)}篇 · ${esc(stage.name)}</h1>
  <p class="dek">${fmt(stage.desc)}</p>
  <dl class="stage-facts">
    <div><dt>阶段目标</dt><dd>${fmt(stage.goal)}</dd></div>
    <div><dt>阶段产出</dt><dd>${fmt(stage.output)}</dd></div>
    <div><dt>规模</dt><dd>${list.length} 章 · ${secs} 节 · 约 ${list.reduce((a, c) => a + readMins(c), 0)} 分钟</dd></div>
  </dl>
</header>
${rows}
<section class="stage-block">
  <h2>实操任务</h2>
  <ul class="tasklist">${tasks}</ul>
  ${stage.taskNote ? `<p class="muted" style="font-size:12.5px;margin-top:12px">${fmt(stage.taskNote)}</p>` : ''}
</section>
<section class="stage-block">
  <h2>阶段考核</h2>
  <ol class="exercise" style="border:0;margin:0;padding:0">${exam}</ol>
  ${stage.examNote ? `<p class="muted" style="font-size:12.5px;margin-top:12px">${fmt(stage.examNote)}</p>` : ''}
  <p class="callout" style="margin-top:20px">这一篇的考核不是「背出来」，而是「做出来」。任何一条做不到，都建议回到对应章节重读，不要带着漏洞进入下一篇。</p>
</section>
${nav}`;
  return page({
    title: `第${cn(si + 1)}阶 · ${stage.name}｜股票六阶成长体系`,
    desc: `${stage.desc} 阶段目标：${stage.goal}`,
    root: '../', active: `stage/${si + 1}.html`, stage: si + 1, bodyClass: 'page-stage',
    content, side: sidebar('../', chapters, null, stages, si), showSide: true, plain: false
  });
}
function chrow(ch) {
  const deep = splitDeep(deepHtml(ch.key));
  const lead = textLen(deep.intro) > 10 ? deep.intro : ch.stage.desc;
  const short = lead.replace(/<[^>]+>/g, '').slice(0, 54);
  return `<a class="chrow" href="../chapter/${pad(ch.no)}.html">
    <span class="chrow__no">${pad(ch.no)}</span>
    <span class="chrow__name">${esc(ch.mod.name)}<small>${esc(short)}${short.length >= 54 ? '…' : ''}</small></span>
    <span class="chrow__meta">${ch.points.length} 节<br>${readMins(ch)} 分钟</span>
    <span class="chrow__arrow">→</span>
  </a>`;
}

/* ---------------- 章节页 ---------------- */
function sectionHtml(sec, figNo) {
  const p = sec;
  const en = ENR[p.key] || {};
  const ch = p.chapter;
  let fig = '';
  if (en.fig) {
    const sz = figSize(en.fig);
    fig = `<figure class="plate">
      <div class="plate__scroll"><img src="../assets/img/fig/${en.fig}.svg" alt="${esc(en.figCap || p.t)}" width="${sz.w}" height="${sz.h}" loading="lazy" decoding="async"></div>
      <figcaption><b>图 ${ch.no}-${figNo}</b><span>${fmt(en.figCap || '')}${en.figNote ? `<br><span class="muted">${fmt(en.figNote)}</span>` : ''}<span class="plate__hint">左右滑动查看完整图示</span></span></figcaption>
    </figure>`;
  }
  const inset = en.inset ? `<div class="inset"><h4>${fmt(en.insetTitle || '补充')}</h4>${wrapTables(en.inset)}</div>` : '';
  const logic = arr(p.logic).length ? `<div class="block"><div class="block__head"><h3>底层原理</h3><i>WHY</i></div><ol>${p.logic.map(x => `<li>${fmt(fixText(x))}</li>`).join('')}</ol></div>` : '';
  const use = arr(p.use).length ? `<div class="block"><div class="block__head"><h3>实战用法</h3><i>HOW</i></div><ol>${p.use.map(x => `<li>${fmt(fixText(x))}</li>`).join('')}</ol></div>` : '';
  const bounds = (p.fit || p.fail || p.trap) ? `<div class="bounds">
    <div class="bound bound--fit"><b>适用</b><p>${fmt(fixText(p.fit || '—'))}</p></div>
    <div class="bound bound--fail"><b>失效</b><p>${fmt(fixText(p.fail || '—'))}</p></div>
    <div class="bound bound--trap"><b>陷阱</b><p>${fmt(fixText(p.trap || '—'))}</p></div>
  </div>` : '';
  const prev = points[points.indexOf(p) - 1], next = points[points.indexOf(p) + 1];
  return `<section class="sec" id="${p.id}" data-key="${p.key}">
    <header class="sec-head">
      <span class="sec-no">${ch.no}.${p.pi + 1}</span>
      <div><h2>${fmt(fixText(p.t))}</h2><span class="sec-en">${esc(p.en || '')}</span></div>
      <button class="markbtn" data-mark="${p.key}" aria-pressed="false">标记已读</button>
    </header>
    <p class="sec-lead">${fmt(fixText(p.plain))}</p>
    ${fig}
    ${inset}
    ${p.analogy ? `<div class="analogy"><b>生活类比</b>${fmt(fixText(p.analogy))}</div>` : ''}
    ${logic}
    ${use}
    ${bounds}
    <div class="summary"><b>一句话记住</b><p>${fmt(fixText(p.sum))}</p></div>
    <div class="sec-foot">
      <span>第 ${ch.no} 章 · 第 ${p.pi + 1} 节</span><span class="dot"></span><span>约 ${p.mins} 分钟</span><span class="dot"></span>
      <button class="copybtn" data-copy="${p.id}">复制链接</button>
    </div>
    <nav class="secnav" aria-label="上下节">
      ${prev ? `<a href="#${prev.id}"><small>上一节</small>${prev.chapter.no}.${prev.pi + 1} ${esc(prev.t)}</a>` : `<a class="is-empty"><small>上一节</small>—</a>`}
      ${next ? `<a class="next" href="#${next.id}"><small>下一节</small>${next.chapter.no}.${next.pi + 1} ${esc(next.t)}</a>` : `<a class="next is-empty"><small>下一节</small>—</a>`}
    </nav>
  </section>`;
}

function chapterPage(ch) {
  const deepRaw = deepHtml(ch.key);
  const deep = splitDeep(deepRaw);
  const intro = deep.intro || fmt(ch.stage.desc);
  const figNos = {};
  let figCount = 0;
  const secs = ch.points.map(p => {
    const en = ENR[p.key] || {};
    if (en.fig) { figCount += 1; figNos[p.key] = figCount; }
    return sectionHtml(p, figNos[p.key] || 0);
  }).join('');
  const review = ch.points.map(p => `<li><b>${p.chapter.no}.${p.pi + 1} ${esc(p.t)}：</b>${fmt(fixText(p.sum))}</li>`).join('');
  const p1 = ch.points[0], p2 = ch.points[1] || p1, p3 = ch.points[2] || p1;
  const prevCh = chByNo[ch.no - 1], nextCh = chByNo[ch.no + 1];
  const prereq = PREREQ[ch.no] ? chByNo[PREREQ[ch.no]] : null;
  const related = (RELATED[ch.no] || []).map(n => chByNo[n]).filter(Boolean);
  const role = ch.si === 5 ? `<span class="chip">定位 · ${esc(ROLE[ch.no] || '')}</span>` : '';
  const content = `
<header class="ch-head">
  <span class="ch-num" aria-hidden="true">${pad(ch.no)}</span>
  <div class="ch-eyebrow">${stageChip(ch)}<span class="chip">CHAPTER ${pad(ch.no)}</span>${role}</div>
  <h1>${esc(ch.mod.name)}</h1>
  <p class="ch-lead">${intro}</p>
  <div class="ch-meta">
    <span><b>${ch.points.length}</b> 节</span>
    <span>约 <b>${readMins(ch)}</b> 分钟</span>
    ${prereq ? `<span>前置 <a href="../chapter/${pad(prereq.no)}.html">第 ${prereq.no} 章 · ${esc(prereq.mod.name)}</a></span>` : '<span>全书起点</span>'}
    ${related.length ? `<span>同主题 <a href="../chapter/${pad(related[0].no)}.html">第 ${related[0].no} 章</a></span>` : ''}
  </div>
  <details class="ch-map" open>
    <summary><span>本章 ${ch.points.length} 节目录</span><i>点击收起</i></summary>
    <div class="ch-map__list">${ch.points.map(p => `<a href="#${p.id}">${ch.no}.${p.pi + 1} ${esc(p.t)}</a>`).join('')}</div>
  </details>
  <div class="ch-tools">
    <button class="markbtn" data-markchapter="${ch.points.map(p => p.key).join(',')}" aria-pressed="false">标记本章已读</button>
    <a class="btn btn--ghost btn--sm" href="../stage/${ch.si + 1}.html">回到第${cn(ch.si + 1)}阶</a>
  </div>
</header>
${secs}
<section class="deep" id="deep">
  <div class="deep__head"><h2>章末深读</h2><span>约 ${textLen(deep.rest)} 字 · 概念地图 / 逐讲 / 案例 / 清单</span></div>
  <div class="prose">${wrapTables(deep.rest)}</div>
</section>
<section class="review">
  <h2>本章复盘</h2>
  <ol>${review}</ol>
</section>
<section class="exercise">
  <h2>章末练习</h2>
  <ol>
    <li>用一句话分别解释「${esc(p1.t)}」与「${esc(p2.t)}」，并各举一个反例。</li>
    <li>选一只真实标的，用「${esc(p3.t)}」的方法做一次分析，写下判断、依据、反证与失效条件。</li>
    <li>从本章挑 3 个「失效」条件，说明哪一个最容易让你亏钱，并写一条对应的 if-then 规则。</li>
  </ol>
</section>
${related.length ? `<p class="callout" style="margin-top:32px"><b>同主题继续：</b>${related.map(r => `<a href="../chapter/${pad(r.no)}.html">第 ${r.no} 章 · ${esc(r.mod.name)}</a>`).join(' · ')}</p>` : ''}
<div class="pager">
  ${prevCh ? `<a href="${pad(prevCh.no)}.html"><small>上一章</small>第 ${prevCh.no} 章 · ${esc(prevCh.mod.name)}</a>` : `<a class="is-empty"><small>上一章</small>—</a>`}
  ${nextCh ? `<a class="next" href="${pad(nextCh.no)}.html"><small>下一章</small>第 ${nextCh.no} 章 · ${esc(nextCh.mod.name)}</a>` : `<a class="next is-empty"><small>下一章</small>—</a>`}
</div>`;
  return page({
    title: `第 ${ch.no} 章 · ${ch.mod.name}｜股票六阶成长体系`,
    desc: `${intro.replace(/<[^>]+>/g, '').slice(0, 120)} 本章 ${ch.points.length} 节。`,
    root: '../', active: '', stage: ch.si + 1, bodyClass: 'page-chapter',
    content, side: sidebar('../', chapters, ch, stages), rail: railHtml(ch), showSide: true, showRail: true
  });
}

/* ---------------- 前言 ---------------- */
function prefacePage() {
  const stripHead = html => html
    .replace(/^\s*<section[^>]*>/, '').replace(/<\/section>\s*$/, '')
    .replace(/^\s*<div class="kicker">[\s\S]*?<\/div>\s*/, '')
    .replace(/^\s*<h2[^>]*>[\s\S]*?<\/h2>\s*/, '');
  const p = stripHead(stat.front.preface.html);
  const h = stripHead(stat.front.howto.html);
  const content = `
<header class="page-head">
  <p class="eyebrow">PREFACE · 前言</p>
  <h1>为什么写这本书</h1>
  <p>从股票的本质到订单流与机器学习：一条按阶段递进的路。每个方法都写明适用、失效与陷阱，每章都有可执行清单。</p>
</header>
<div class="prose">${p}</div>
<section class="home-section" style="padding-top:56px">
  <div class="page-head" style="border-bottom:2px solid var(--ink);margin-bottom:24px">
    <p class="eyebrow">HOW TO READ · 怎么读</p>
    <h2 style="font-size:clamp(28px,3.4vw,40px)">三遍读法：先通读，再精读，最后做</h2>
  </div>
  <div class="prose">${h}</div>
</section>`;
  return page({
    title: '前言与读法｜股票六阶成长体系', desc: '为什么写这本书、三遍读法、本书体例与规则基准日。',
    root: '', active: 'preface.html', bodyClass: 'page-preface', content, showSide: false, plain: true
  });
}

/* ---------------- 训练页 ---------------- */
function trainingPage() {
  const toc = stat.training.map(t => `<a href="#${t.id}"><b>${t.no}</b><span>${esc(t.title)}</span></a>`).join('');
  const units = stat.training.map(t => `<section class="train-unit" id="${t.id}">
    <div class="train-unit__head"><span class="train-unit__no">TRAIN ${t.no}</span><h2>${esc(t.title)}</h2></div>
    <div class="prose">${wrapTables(fixText(t.body))}</div>
  </section>`).join('');
  const content = `
<header class="train-hero">
  <p class="eyebrow">PART 00 · ORIENTATION &amp; TRAINING</p>
  <h1>第 0 篇 · 学习与训练</h1>
  <p>这一篇不教你更多指标，而是教你「怎么学、先学什么、怎么判断自己会了、短线长线怎么分」。零基础最常见的失败，不是不努力，而是顺序错、没有反馈、把「看懂」当成「会做」。</p>
  <div class="ch-meta"><span><b>10</b> 个训练单元</span><span>每天 <b>45</b> 分钟</span><span><b>90</b> 天一轮</span><span>不计入 335 节阅读进度</span></div>
</header>
<nav class="train-toc" aria-label="训练单元">${toc}</nav>
${units}
<div class="pager"><a href="index.html"><small>返回</small>总览</a><a class="next" href="../stage/1.html"><small>开始</small>第一阶 · 零基础筑基</a></div>`;
  return page({
    title: '第 0 篇 · 学习与训练｜股票六阶成长体系', desc: '10 个训练单元：诊断、45 分钟学习循环、短线与长线 SOP、交易日志、90 天计划与模板库。',
    root: '../', active: 'appendix/training.html', bodyClass: 'page-training', content, side: sidebar('../', chapters, null, stages), showSide: true
  });
}

/* ---------------- 附录 ---------------- */
function appendixPage({ slug, kicker, title, desc, body, meta = '' }) {
  const content = `
<header class="page-head">
  <p class="eyebrow">${kicker}</p>
  <h1>${esc(title)}</h1>
  <p>${desc}</p>
  ${meta ? `<div class="meta">${meta}</div>` : ''}
</header>
${body}`;
  return page({
    title: `${title}｜股票六阶成长体系`, desc: desc.replace(/<[^>]+>/g, '').slice(0, 150),
    root: '../', active: 'appendix/index.html', bodyClass: 'page-appendix', content, plain: true
  });
}

function glossaryPage() {
  const rows = src.GLOSSARY.map((g, i) => `<tr id="g-${i}"><td>${esc(g.t)}</td><td>${fmt(g.d)}</td><td>${fmt(g.w)}</td></tr>`).join('');
  return appendixPage({
    slug: 'glossary', kicker: 'APPENDIX A · GLOSSARY', title: '术语表',
    desc: `全书最常用的 ${src.GLOSSARY.length} 个概念，按「定义 + 常见误区」两列给出。看到不懂的词，先在这里查，再回到章节。`,
    meta: `${src.GLOSSARY.length} 条 · 支持即时筛选`,
    body: `<div class="filterbar"><input id="filterInput" type="search" placeholder="筛选术语，如：换手率、回撤、可转债" aria-label="筛选术语"><span class="count" id="filterCount">${src.GLOSSARY.length} 条</span></div>
    <div class="table-scroll"><table class="book-table tablepage" id="filterTable"><thead><tr><th style="width:150px">术语</th><th>定义</th><th style="width:34%">常见误区</th></tr></thead><tbody>${rows}</tbody></table></div>`
  });
}

function tablePage({ slug, kicker, title, desc, headers, rows, meta, cls = '' }) {
  return appendixPage({
    slug, kicker, title, desc, meta,
    body: `<div class="filterbar"><input id="filterInput" type="search" placeholder="筛选…" aria-label="筛选"><span class="count" id="filterCount">${rows.length} 条</span></div>
    <div class="table-scroll"><table class="book-table tablepage ${cls}" id="filterTable"><thead><tr>${headers.map(h => `<th${h.w ? ` style="width:${h.w}"` : ''}>${h.t}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
  });
}

const appendixList = [
  ['A', '术语表', `${src.GLOSSARY.length} 条`, '定义 + 常见误区，支持即时筛选。', 'appendix/glossary.html'],
  ['B', '指标手册', `${src.INDICATORS.length} 个`, '参数、信号、失效场景。', 'appendix/indicators.html'],
  ['C', '公式库', `${src.FORMULAS.length} 条`, '计算式、参数、读数与边界。', 'appendix/formulas.html'],
  ['D', '形态图鉴', `${src.PATTERNS.length} 种`, '单 K、组合、反转与整理。', 'appendix/patterns.html'],
  ['E', '流派地图', `${src.SCHOOLS.length} 派`, '核心假设、适用、失效、代表。', 'appendix/schools.html'],
  ['F', '衍生品', `${src.DERIVS.length} 种`, '合约、保证金、用途与风险。', 'appendix/derivatives.html'],
  ['G', '教学案例', '20 个', '把方法放进真实情境。', 'appendix/cases.html'],
  ['H', '90 天训练', '职业向', '从复盘到实盘的训练计划。', 'appendix/pro-training.html'],
  ['I', '数学与统计', '基础', '期望值、方差、回归、凯利。', 'appendix/math.html'],
  ['J', '高频问题', '127 问', '零基础最常卡住的地方。', 'appendix/faq.html'],
  ['K', '执行清单', '50 条', '下单前、持仓中、复盘。', 'appendix/checklist.html'],
  ['L', '规则速查', '2026-11', '交易、退市、税负、披露。', 'appendix/rules.html'],
  ['M', '来源与核对', '证据等级', '每条结论的来源与边界。', 'appendix/sources.html'],
  ['—', '两条路线', '短 / 长', '投入、规则、死法对照。', 'appendix/routes.html'],
  ['0', '第 0 篇 · 训练', '10 单元', '诊断、学习循环、90 天计划。', 'appendix/training.html'],
];

function appendixIndex() {
  const cards = appendixList.map(([k, t, n, d, u]) => `<a href="${u.replace('appendix/', './')}"><b>${k} · ${n}</b><span>${t}</span><small>${d}</small></a>`).join('');
  const content = `
<header class="page-head">
  <p class="eyebrow">APPENDIX · 速查与工具</p>
  <h1>附录</h1>
  <p>正文是「怎么想」，附录是「查什么」。术语、指标、公式、形态、流派、衍生品、规则与清单，写交易计划时从这里取数。</p>
  <div class="meta">15 个入口 · 433 条术语 · 67 条公式 · 56 个指标 · 16 种形态</div>
</header>
<div class="appindex">${cards}</div>
<section class="home-section" style="padding-bottom:0">
  <div class="section-head">
    <div><p class="eyebrow">NOTE</p><h2>规则基准日</h2></div>
    <p>本书按 2024 年退市新规、2026-07-06 交易新规与 ST 涨跌幅调整校订，基准日 <b>2026-11-26</b>。A 股规则会继续调整，实盘以交易所、券商与最新公告为准。附录 L 给出逐条规则与校订记录。</p>
  </div>
</section>`;
  return page({
    title: '附录与速查｜股票六阶成长体系', desc: '术语表、指标手册、公式库、形态图鉴、流派地图、衍生品、教学案例、规则速查与执行清单。',
    root: '../', active: 'appendix/index.html', bodyClass: 'page-appendix', content, plain: true
  });
}

function routesPage() {
  const cards = src.ROUTES.map(r => {
    const links = arr(r.links).map(l => {
      const m = String(l.href).match(/#mod-(\d+)-(\d+)/);
      if (!m) return '';
      const ch = chapters.find(c => c.si === +m[1] - 1 && c.mi === +m[2] - 1);
      return ch ? `<a href="../chapter/${pad(ch.no)}.html">${esc(l.t)}</a>` : '';
    }).filter(Boolean).join(' · ');
    return `<article class="route">
      <div class="route__top"><span class="chip">${esc(r.tag)}</span><span class="chip chip--accent">${esc(r.cycle)}</span></div>
      <h3>${esc(r.name)}</h3>
      <p class="route__sub">${esc(r.sub)}</p>
      <dl><dt>投入</dt><dd>${esc(r.time)}</dd><dt>核心</dt><dd>${esc(r.core)}</dd></dl>
      <div class="route__steps">${arr(r.steps).map(s => `<span>${esc(s)}</span>`).join('')}</div>
      <p class="route__links">${links}</p>
      <ul>${arr(r.rules).map(x => `<li>${fmt(x)}</li>`).join('')}</ul>
      <p class="route__death"><b>最常见死法：</b>${fmt(r.death)}</p>
    </article>`;
  }).join('');
  return appendixPage({
    slug: 'routes', kicker: 'ROUTES · 两条路', title: '短线与长线：两套赚钱逻辑',
    desc: '短线赚情绪与流动性的钱，长线赚企业价值与分红的钱。两条路的投入、能力、规则与死法完全不同，先选一条，至少走 90 天。',
    meta: '周期 · 投入 · 核心 · 规则 · 死法',
    body: `<div class="routes">${cards}</div>
    <table class="book-table" style="margin-top:40px"><thead><tr><th>维度</th><th>短线</th><th>长线</th></tr></thead><tbody>
    <tr><td>收益来源</td><td>情绪、流动性、接力</td><td>企业盈利、分红、估值修复</td></tr>
    <tr><td>持有周期</td><td>1–10 个交易日</td><td>1–5 年</td></tr>
    <tr><td>每日投入</td><td>2 小时以上盯盘</td><td>每周 2–3 小时研究</td></tr>
    <tr><td>核心能力</td><td>情绪周期、盘口、止损</td><td>商业模式、财报、估值</td></tr>
    <tr><td>最大风险</td><td>退潮期接力、满仓过夜</td><td>买贵、逻辑破坏、死扛</td></tr>
    <tr><td>最常见死法</td><td>亏了就把短线改长线</td><td>用急用钱做长线</td></tr>
    </tbody></table>`
  });
}

function patternsPage() {
  const cards = PAT.map(p => `<article class="pattern-card">
    <div class="pattern-card__head"><h2>${esc(p.name)}</h2><span class="tag">${esc(p.tag)}</span></div>
    <div class="fig"><img src="../assets/img/pattern/${p.file}" alt="${esc(p.name)}形态示意图" width="420" height="220" loading="lazy"></div>
    <p>${fmt(p.note)}</p>
  </article>`).join('');
  return appendixPage({
    slug: 'patterns', kicker: 'APPENDIX D · PATTERNS', title: '形态图鉴',
    desc: '16 种常见 K 线组合与反转/整理形态。形态不是公式：位置、量能与失效条件比名字更重要。',
    meta: '单 K · 组合 · 反转 · 整理 · 缺口',
    body: `<div class="patterngrid">${cards}</div>
    <p class="callout" style="margin-top:32px"><b>读图顺序：</b>先看位置（高位/低位/均线附近），再看量能（放量/缩量），最后才看形态名字。跌破形态的失效点，才是你真正要写进交易计划的东西。</p>`
  });
}

/* ---------------- 搜索索引 ---------------- */
function searchIndex() {
  const secs = points.map(p => ({
    k: 's', t: p.t, c: `${p.chapter.mod.name}`, n: p.chapter.no,
    u: `chapter/${pad(p.chapter.no)}.html#${p.id}`,
    d: `${p.plain} ${p.sum}`.replace(/<[^>]+>/g, '').replace(/\*\*/g, '').slice(0, 160)
  }));
  const gl = src.GLOSSARY.map((g, i) => ({
    k: 'g', t: g.t, c: '术语表', n: '', u: `appendix/glossary.html#g-${i}`,
    d: `${g.d} ${g.w}`.replace(/<[^>]+>/g, '').slice(0, 160)
  }));
  return JSON.stringify(secs.concat(gl));
}

/* ---------------- 404 ---------------- */
function notFound() {
  return `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>页面不存在｜股票六阶成长体系</title><style>
  body{margin:0;background:#F6F5EF;color:#15181A;font-family:"PingFang SC","Microsoft YaHei",system-ui,sans-serif;display:grid;place-items:center;min-height:100vh}
  .box{max-width:560px;padding:40px;text-align:left}
  b{font-family:ui-monospace,Consolas,monospace;font-size:11px;letter-spacing:.16em;color:#AC3A2A}
  h1{font-family:"Noto Serif SC","Songti SC",serif;font-size:64px;margin:12px 0 8px;line-height:1}
  p{color:#6C7376;line-height:1.8}
  a{display:inline-block;margin-top:20px;padding:10px 18px;background:#15181A;color:#F6F5EF;text-decoration:none;font-size:14px}
  </style></head><body><div class="box"><b>404 · NOT FOUND</b><h1>这一页不在书里</h1><p>链接可能过期，或者章节编号有误。回到总览，从六阶目录重新进入。</p><a href="/stock/index.html">返回总览</a> <a href="javascript:history.back()" style="background:none;color:#AC3A2A;border:1px solid #DAD6C7;margin-left:8px">返回上一页</a></div></body></html>`;
}

/* ---------------- 输出 ---------------- */
const written = [];
function write(rel, html) {
  const p = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, html);
  written.push(rel);
}

write('index.html', homePage());
write('preface.html', prefacePage());
stages.forEach((s, si) => write(`stage/${si + 1}.html`, stagePage(si)));
chapters.forEach(ch => write(`chapter/${pad(ch.no)}.html`, chapterPage(ch)));
write('appendix/index.html', appendixIndex());
write('appendix/training.html', trainingPage());
write('appendix/glossary.html', glossaryPage());
write('appendix/indicators.html', tablePage({
  slug: 'indicators', kicker: 'APPENDIX B · INDICATORS', title: '指标手册',
  desc: '56 个常用指标：类别、计算方法、常见参数、信号读法与失效场景。指标是语言，不是答案。',
  meta: '56 个 · 参数 · 信号 · 失效',
  headers: [{ t: '指标', w: '110px' }, { t: '类别', w: '80px' }, { t: '含义' }, { t: '参数', w: '100px' }, { t: '信号', w: '24%' }, { t: '失效', w: '22%' }],
  rows: src.INDICATORS.map(x => [`<b>${esc(x.t)}</b>`, esc(x.c), fmt(x.d), `<span class="mono" style="font-size:12px">${esc(x.p)}</span>`, fmt(x.s), fmt(x.f)])
}));
write('appendix/formulas.html', tablePage({
  slug: 'formulas', kicker: 'APPENDIX C · FORMULAS', title: '公式库',
  desc: '67 条从均线到 Greeks 的计算式。每个公式都给出参数、读数与边界，避免「会算不会用」。',
  meta: '67 条 · 计算式 · 参数 · 边界',
  headers: [{ t: '名称', w: '110px' }, { t: '公式' }, { t: '参数', w: '110px' }, { t: '读数', w: '24%' }, { t: '边界', w: '22%' }],
  rows: src.FORMULAS.map(x => [`<b>${esc(x.t)}</b>`, `<span class="mono" style="font-size:11.5px">${esc(x.f)}</span>`, esc(x.p), fmt(x.r), fmt(x.n)])
}));
write('appendix/patterns.html', patternsPage());
write('appendix/schools.html', tablePage({
  slug: 'schools', kicker: 'APPENDIX E · SCHOOLS', title: '流派地图',
  desc: '28 个技术、价值、量化与宏观流派。没有唯一真理，只有适用条件与失效边界。',
  meta: '28 派 · 假设 · 适用 · 失效',
  headers: [{ t: '流派', w: '110px' }, { t: '核心', w: '18%' }, { t: '工具' }, { t: '适用', w: '20%' }, { t: '失效', w: '20%' }, { t: '代表', w: '15%' }],
  rows: src.SCHOOLS.map(x => [`<b>${esc(x.n)}</b>`, fmt(x.c), fmt(x.t), fmt(x.u), fmt(x.f), esc(x.v)])
}));
write('appendix/derivatives.html', tablePage({
  slug: 'derivatives', kicker: 'APPENDIX F · DERIVATIVES', title: '衍生品图鉴',
  desc: '28 种衍生品：合约结构、保证金、用途与主要风险。先看懂规则，再谈策略。',
  meta: '28 种 · 合约 · 保证金 · 风险',
  headers: [{ t: '品种', w: '110px' }, { t: '类别', w: '90px' }, { t: '机制' }, { t: '保证金/杠杆', w: '16%' }, { t: '用途', w: '20%' }, { t: '风险', w: '20%' }],
  rows: src.DERIVS.map(x => [`<b>${esc(x.n)}</b>`, esc(x.c), fmt(x.m), fmt(x.g), fmt(x.u), fmt(x.r)])
}));
write('appendix/routes.html', routesPage());

const staticMap = {
  cases: ['APPENDIX G · CASES', '附录 G · 20 个完整教学案例', stat.appendix.find(a => a.id === 'app-cases')],
  'pro-training': ['APPENDIX H · 90 DAYS', '附录 H · 职业交易员 90 天训练计划', stat.appendix.find(a => a.id === 'app-pro-training')],
  math: ['APPENDIX I · MATH', '附录 I · 交易员的数学与统计基础', stat.appendix.find(a => a.id === 'app-math')],
  faq: ['APPENDIX J · FAQ', '附录 J · 127 个高频问题', stat.appendix.find(a => a.id === 'app-faq')],
  checklist: ['APPENDIX K · CHECKLIST', '附录 K · 50 条执行检查清单', stat.appendix.find(a => a.id === 'app-checklist')],
  rules: ['APPENDIX L · RULES', '附录 L · A 股规则速查与校订表（2026-11）', stat.appendix.find(a => a.id === 'app-rules')],
  sources: ['APPENDIX M · SOURCES', '附录 M · 来源、证据等级与逐章核对地图', stat.appendix.find(a => a.id === 'app-sources')],
};
for (const [slug, [kicker, title, obj]] of Object.entries(staticMap)) {
  write(`appendix/${slug}.html`, appendixPage({
    slug, kicker, title, desc: obj.title.replace(/^附录 [A-Z] · /, '') + '：完整正文、执行清单与 2026-11 规则校订，可直接用于训练与复盘。', meta: '正文内容 · 2026-11 校订',
    body: `<div class="prose">${wrapTables(fixText(obj.body))}</div>`
  }));
}

write('assets/data/search.json', searchIndex());
write('404.html', notFound());
write('.nojekyll', '');

/* sitemap & robots */
const urls = written.filter(f => f.endsWith('.html') && f !== '404.html').map(f => f === 'index.html' ? '' : f);
const SITE_BASE = 'https://learnzwk.github.io/stock/';
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${SITE_BASE}${u}</loc></url>`).join('\n')}\n</urlset>`);
write('robots.txt', 'User-agent: *\nAllow: /\nSitemap: https://learnzwk.github.io/stock/sitemap.xml\n');

console.log('pages', written.filter(f => f.endsWith('.html')).length, 'sections', TOTAL, 'search', points.length + src.GLOSSARY.length);
