export const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
export const fmt = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
export const arr = v => Array.isArray(v) ? v : (v == null || v === '' ? [] : [v]);
export const cn = n => ['零','一','二','三','四','五','六','七','八','九'][n] || String(n);
export const pad = n => String(n).padStart(2, '0');

export const ICON = {
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4 4"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/></svg>',
  print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-2"/><rect x="6" y="14" width="12" height="7"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="1"/><path d="M15 5H5a1 1 0 0 0-1 1v10"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
};

const NAV = [
  ['总览', 'index.html'],
  ['一阶', 'stage/1.html'],
  ['二阶', 'stage/2.html'],
  ['三阶', 'stage/3.html'],
  ['四阶', 'stage/4.html'],
  ['五阶', 'stage/5.html'],
  ['六阶', 'stage/6.html'],
  ['附录', 'appendix/index.html'],
];

export function masthead(root, active) {
  const nav = NAV.map(([label, href]) => {
    const isActive = active === href || (active.startsWith('stage/') && href === active);
    return `<a href="${root}${href}"${isActive ? ' aria-current="page"' : ''}>${label}</a>`;
  }).join('');
  return `<header class="masthead">
  <div class="masthead__in">
    <button class="iconbtn drawerbtn" id="drawerBtn" aria-label="打开目录" aria-controls="sidebar" aria-expanded="false">${ICON.menu}</button>
    <a class="brand" href="${root}index.html" aria-label="股票六阶成长体系 · 返回首页">
      <span class="brand__seal" aria-hidden="true">六</span>
      <span class="brand__text"><b>股票六阶成长体系</b><small>STOCK LEARNING ATLAS · 2026</small></span>
    </a>
    <nav class="nav" aria-label="主导航">${nav}</nav>
    <div class="utilities">
      <button class="searchbtn" data-search-open aria-label="搜索全书">
        <span class="s-ico">${ICON.search}</span><span>搜索</span><kbd>Ctrl K</kbd>
      </button>
      <button class="iconbtn" id="sizeBtn" aria-label="切换正文字号" title="切换正文字号"><span style="font-family:var(--serif);font-size:15px">Aa</span></button>
      <button class="iconbtn" id="themeBtn" aria-label="切换夜间模式" title="切换夜间模式"><span id="themeIcon">${ICON.moon}</span></button>
      <button class="iconbtn" id="printBtn" aria-label="打印当前页" title="打印当前页">${ICON.print}</button>
    </div>
  </div>
</header>
<div class="readbar" id="readbar" aria-hidden="true"></div>`;
}

export function sidebar(root, chapters, activeChapter, stages, openStage = 0) {
  const groups = stages.map((stage, si) => {
    const list = chapters.filter(c => c.si === si);
    const open = activeChapter ? activeChapter.si === si : si === openStage;
    const items = list.map(c => {
      const cur = activeChapter && activeChapter.no === c.no ? ' aria-current="page"' : '';
      return `<a href="${root}chapter/${pad(c.no)}.html"${cur}><i>${pad(c.no)}</i><span>${esc(c.mod.name)}</span></a>`;
    }).join('');
    return `<details class="side__group" data-stage="${si + 1}"${open ? ' open' : ''}>
      <summary><span class="side__no">${stage.n}</span><span>${esc(stage.name)}</span><span class="side__count">${list.length}</span></summary>
      <div class="side__list">${items}</div>
    </details>`;
  }).join('');
  return `<aside class="sidebar" id="sidebar" aria-label="全书目录">
  <div class="side__head"><b>全书目录</b><span>6 阶 · 52 章</span>
    <button class="iconbtn sidebar__close" id="drawerClose" aria-label="关闭目录" style="display:none;margin-left:auto">${ICON.close}</button>
  </div>
  ${groups}
  <div class="side__foot">
    <a href="${root}appendix/index.html">附录与速查</a>
    <a href="${root}appendix/training.html">第 0 篇 · 训练</a>
    <a href="${root}index.html#routes">两条路线</a>
    <p style="margin-top:12px;line-height:1.7">规则基准日 2026-11-26。A 股规则会继续调整，实盘以交易所与券商最新公告为准。</p>
  </div>
</aside>`;
}

export function searchLayer(root) {
  return `<div class="searchlayer" id="searchLayer" role="dialog" aria-modal="true" aria-label="搜索全书">
  <div class="searchlayer__backdrop" data-search-close></div>
  <div class="searchpanel">
    <div class="searchpanel__head">
      ${ICON.search}
      <input id="searchInput" type="search" placeholder="搜索章节、概念、术语…" autocomplete="off" aria-label="搜索关键词">
      <button class="searchpanel__close" data-search-close aria-label="关闭搜索">ESC</button>
    </div>
    <div class="searchpanel__body" id="searchResults">
      <div class="searchempty">输入关键词，检索 335 节正文与 433 条术语。</div>
    </div>
  </div>
</div>`;
}

export function footer(root) {
  return `<footer class="colophon">
  <div class="colophon__in">
    <div>
      <b>股票六阶成长体系</b> · 2026 版
      <p style="margin-top:6px">从零基础到顶尖交易者的训练教程。6 阶 · 52 章 · 335 节 · 433 条术语。本书为教学框架，不构成任何投资建议。</p>
    </div>
    <div class="colophon__links">
      <a href="${root}appendix/sources.html">来源与证据等级</a>
      <a href="${root}appendix/rules.html">规则速查</a>
      <a href="${root}appendix/glossary.html">术语表</a>
      <a href="${root}index.html">返回总览</a>
    </div>
  </div>
</footer>`;
}

export function page({ title, desc, root = '', active = '', stage = null, bodyClass = '', content, side = '', rail = '', showSide = true, showRail = false, plain = false }) {
  const cls = ['page', bodyClass].filter(Boolean).join(' ');
  const shellCls = plain ? 'shell shell--plain' : (showRail ? 'shell' : 'shell shell--wide');
  return `<!DOCTYPE html>
<html lang="zh-CN" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#F6F5EF">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="article">
<link rel="icon" href="${root}assets/img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${root}assets/css/tokens.css">
<link rel="stylesheet" href="${root}assets/css/base.css">
<link rel="stylesheet" href="${root}assets/css/layout.css">
<link rel="stylesheet" href="${root}assets/css/components.css">
<link rel="stylesheet" href="${root}assets/css/pages.css">
<link rel="stylesheet" href="${root}assets/css/print.css" media="print">
<script>try{var t=localStorage.getItem('gp.theme');if(t==='dark')document.documentElement.setAttribute('data-theme','dark');var s=localStorage.getItem('gp.size');if(s)document.documentElement.style.setProperty('--fs-body',s+'px');}catch(e){}</script>
</head>
<body class="${cls}" data-root="${root}" data-total="335"${stage ? ` data-stage="${stage}"` : ''}>
<a class="skip" href="#main">跳到正文</a>
${masthead(root, active)}
<div class="${shellCls}">
${showSide ? side : ''}
<main class="main" id="main">
${content}
</main>
${showRail ? rail : ''}
</div>
${footer(root)}
${searchLayer(root)}
<script src="${root}assets/js/site.js" defer></script>
</body>
</html>`;
}
