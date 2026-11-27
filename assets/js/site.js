/* ============================================================
   股票六阶成长体系 · 站点脚本
   无依赖：主题、字号、抽屉、搜索、滚动目录、进度、已读
   ============================================================ */
(function () {
  'use strict';
  var doc = document;
  var root = doc.body.dataset.root || '';
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };

  /* ---------- 主题 ---------- */
  var THEME_KEY = 'gp.theme';
  var themeBtn = $('#themeBtn');
  var themeIcon = $('#themeIcon');
  var ICON_SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19"/></svg>';
  var ICON_MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/></svg>';
  function applyTheme(t) {
    doc.documentElement.setAttribute('data-theme', t);
    if (themeIcon) themeIcon.innerHTML = t === 'dark' ? ICON_SUN : ICON_MOON;
    if (themeBtn) themeBtn.setAttribute('aria-label', t === 'dark' ? '切换日间模式' : '切换夜间模式');
  }
  applyTheme(doc.documentElement.getAttribute('data-theme') || 'light');
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = doc.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
  });

  /* ---------- 正文字号 ---------- */
  var sizes = [16, 17, 18, 19];
  var sizeBtn = $('#sizeBtn');
  var curSize = 17;
  try { curSize = parseInt(localStorage.getItem('gp.size'), 10) || 17; } catch (e) {}
  if (sizes.indexOf(curSize) < 0) curSize = 17;
  function applySize(n) {
    doc.documentElement.style.setProperty('--fs-body', n + 'px');
    if (sizeBtn) sizeBtn.setAttribute('title', '正文字号 ' + n + 'px（点击切换）');
  }
  applySize(curSize);
  if (sizeBtn) sizeBtn.addEventListener('click', function () {
    curSize = sizes[(sizes.indexOf(curSize) + 1) % sizes.length];
    applySize(curSize);
    try { localStorage.setItem('gp.size', String(curSize)); } catch (e) {}
  });

  /* ---------- 目录抽屉 ---------- */
  var side = $('#sidebar');
  var drawerBtn = $('#drawerBtn');
  var backdrop = doc.createElement('div');
  backdrop.className = 'backdrop';
  doc.body.appendChild(backdrop);
  function openDrawer() {
    if (!side) return;
    side.classList.add('is-open');
    backdrop.classList.add('is-open');
    doc.body.style.overflow = 'hidden';
    if (drawerBtn) drawerBtn.setAttribute('aria-expanded', 'true');
  }
  function closeDrawer() {
    if (!side) return;
    side.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    doc.body.style.overflow = '';
    if (drawerBtn) drawerBtn.setAttribute('aria-expanded', 'false');
  }
  if (drawerBtn) drawerBtn.addEventListener('click', openDrawer);
  backdrop.addEventListener('click', closeDrawer);
  var drawerClose = $('#drawerClose');
  if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });

  /* ---------- 本章目录：桌面展开，移动端收起 ---------- */
  var chMap = doc.querySelector('.ch-map');
  if (chMap) {
    var chMapLabel = chMap.querySelector('summary i');
    var syncMap = function () { if (chMapLabel) chMapLabel.textContent = chMap.open ? '点击收起' : '展开目录'; };
    if (window.innerWidth > 720) chMap.open = true; else chMap.removeAttribute('open');
    chMap.addEventListener('toggle', syncMap);
    syncMap();
  }

  /* ---------- 搜索 ---------- */
  var layer = $('#searchLayer');
  var input = $('#searchInput');
  var results = $('#searchResults');
  var index = null;
  var loading = false;
  var activeIdx = -1;
  var currentItems = [];

  function escHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function highlight(text, q) {
    var safe = escHtml(text);
    if (!q) return safe;
    try {
      var re = new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
      return safe.replace(re, '<mark>$1</mark>');
    } catch (e) { return safe; }
  }
  function loadIndex(cb) {
    if (index) { cb(); return; }
    if (loading) return;
    loading = true;
    fetch(root + 'assets/data/search.json')
      .then(function (r) { return r.json(); })
      .then(function (data) { index = data; loading = false; if (input && input.value.trim()) renderSearch(input.value); cb(); })
      .catch(function () {
        loading = false;
        results.innerHTML = '<div class="searchempty">搜索索引加载失败。请通过本地服务器或 GitHub Pages 打开本站（file:// 下浏览器会拦截 fetch）。</div>';
      });
  }
  function openSearch() {
    if (!layer) return;
    layer.classList.add('is-open');
    doc.body.style.overflow = 'hidden';
    if (input) { input.value = ''; input.focus(); }
    results.innerHTML = '<div class="searchempty">输入关键词，检索 335 节正文与 433 条术语。</div>';
    activeIdx = -1;
    loadIndex(function () { if (input && input.value.trim()) renderSearch(input.value); });
  }
  function closeSearch() {
    if (!layer) return;
    layer.classList.remove('is-open');
    doc.body.style.overflow = '';
  }
  function renderSearch(q) {
    if (!index) return;
    q = q.trim();
    if (!q) {
      results.innerHTML = '<div class="searchempty">输入关键词，检索 335 节正文与 433 条术语。</div>';
      currentItems = [];
      return;
    }
    var ql = q.toLowerCase();
    var hits = [];
    for (var i = 0; i < index.length; i++) {
      var it = index[i];
      var hay = (it.t + ' ' + it.c + ' ' + (it.d || '')).toLowerCase();
      var pos = hay.indexOf(ql);
      if (pos < 0) continue;
      var score = (it.t.toLowerCase().indexOf(ql) >= 0 ? 0 : 2) + (it.k === 'g' ? 1 : 0);
      hits.push({ it: it, score: score, pos: pos });
    }
    hits.sort(function (a, b) { return a.score - b.score; });
    currentItems = hits.slice(0, 40);
    if (!currentItems.length) {
      results.innerHTML = '<div class="searchempty">没有找到「' + escHtml(q) + '」。试试更短的关键词，或去<a href="' + root + 'appendix/glossary.html">术语表</a>。</div>';
      return;
    }
    results.innerHTML = '<div class="searchmeta">' + currentItems.length + ' 条结果</div>' + currentItems.map(function (h) {
      var it = h.it;
      var kind = it.k === 'g' ? '术语' : '第 ' + it.n + ' 章 · ' + it.c;
      var snippet = it.d || '';
      if (snippet.length > 90) {
        var at = snippet.toLowerCase().indexOf(ql);
        var start = at > 30 ? at - 24 : 0;
        snippet = (start > 0 ? '…' : '') + snippet.slice(start, start + 90) + (snippet.length > start + 90 ? '…' : '');
      }
      return '<a class="searchitem" href="' + root + it.u + '"><b>' + highlight(it.t, q) + '</b><span>' + escHtml(kind) + ' · ' + highlight(snippet, q) + '</span></a>';
    }).join('');
  }
  if (input) {
    input.addEventListener('input', function () { renderSearch(input.value); activeIdx = -1; });
    input.addEventListener('keydown', function (e) {
      var items = $$('.searchitem', results);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!items.length) return;
        activeIdx = e.key === 'ArrowDown' ? Math.min(activeIdx + 1, items.length - 1) : Math.max(activeIdx - 1, 0);
        items.forEach(function (el, i) { el.style.background = i === activeIdx ? 'var(--paper-2)' : ''; });
        items[activeIdx].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        if (items[activeIdx]) { window.location.href = items[activeIdx].getAttribute('href'); }
        else if (items[0]) { window.location.href = items[0].getAttribute('href'); }
      } else if (e.key === 'Escape') {
        closeSearch();
      }
    });
  }
  $$('[data-search-open]').forEach(function (b) { b.addEventListener('click', openSearch); });
  $$('[data-search-close]').forEach(function (b) { b.addEventListener('click', closeSearch); });
  doc.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
      e.preventDefault(); openSearch();
    } else if (e.key === '/' && tag !== 'input' && tag !== 'textarea') {
      e.preventDefault(); openSearch();
    }
  });

  /* ---------- 滚动目录 ---------- */
  var tocLinks = $$('.toc a[href^="#"]');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    tocLinks.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          tocLinks.forEach(function (a) { a.classList.remove('is-active'); });
          var a = map[en.target.id];
          if (a) a.classList.add('is-active');
        }
      });
    }, { rootMargin: '-15% 0px -70% 0px', threshold: 0 });
    $$('.sec[id]').forEach(function (s) { obs.observe(s); });
  }

  /* ---------- 阅读进度条 ---------- */
  var bar = $('#readbar');
  function onScroll() {
    if (!bar) return;
    var h = doc.documentElement.scrollHeight - window.innerHeight;
    var p = h > 0 ? Math.min(1, window.scrollY / h) : 0;
    bar.style.width = (p * 100).toFixed(2) + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- 已读 ---------- */
  var READ_KEY = 'gp.read';
  var read = {};
  try { read = JSON.parse(localStorage.getItem(READ_KEY) || '{}') || {}; } catch (e) { read = {}; }
  function saveRead() { try { localStorage.setItem(READ_KEY, JSON.stringify(read)); } catch (e) {} }
  function updateMeters() {
    var total = parseInt(doc.body.dataset.total || '335', 10);
    var count = Object.keys(read).filter(function (k) { return read[k]; }).length;
    $$('[data-readcount]').forEach(function (el) { el.textContent = count + ' / ' + total; });
    var totalMeter = $('[data-totalmeter]');
    if (totalMeter) totalMeter.style.width = (count / total * 100).toFixed(2) + '%';
    var chapterMeter = $('[data-chmeter]');
    if (chapterMeter) {
      var keys = (chapterMeter.dataset.chmeter || '').split(',').filter(Boolean);
      var done = keys.filter(function (k) { return read[k]; }).length;
      chapterMeter.style.width = keys.length ? (done / keys.length * 100).toFixed(1) + '%' : '0%';
      var label = $('[data-chcount]');
      if (label) label.textContent = done + ' / ' + keys.length;
    }
    $$('[data-mark]').forEach(function (btn) {
      var k = btn.dataset.mark;
      btn.setAttribute('aria-pressed', read[k] ? 'true' : 'false');
      btn.textContent = read[k] ? '已读' : '标记已读';
    });
    $$('[data-markchapter]').forEach(function (btn) {
      var keys = (btn.dataset.markchapter || '').split(',').filter(Boolean);
      var all = keys.length && keys.every(function (k) { return read[k]; });
      btn.setAttribute('aria-pressed', all ? 'true' : 'false');
      btn.textContent = all ? '本章已读' : '标记本章已读';
    });
  }
  $$('[data-mark]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var k = btn.dataset.mark;
      if (read[k]) delete read[k]; else read[k] = 1;
      saveRead(); updateMeters();
    });
  });
  $$('[data-markchapter]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var keys = (btn.dataset.markchapter || '').split(',').filter(Boolean);
      var all = keys.every(function (k) { return read[k]; });
      keys.forEach(function (k) { if (all) delete read[k]; else read[k] = 1; });
      saveRead(); updateMeters();
    });
  });
  updateMeters();

  /* ---------- 复制链接 ---------- */
  $$('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var url = location.origin + location.pathname + '#' + btn.dataset.copy;
      var done = function () {
        var old = btn.innerHTML;
        btn.innerHTML = '已复制';
        setTimeout(function () { btn.innerHTML = old; }, 1600);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, done);
      else {
        var ta = doc.createElement('textarea');
        ta.value = url; doc.body.appendChild(ta); ta.select();
        try { doc.execCommand('copy'); } catch (e) {}
        doc.body.removeChild(ta); done();
      }
    });
  });

  /* ---------- 打印 ---------- */
  var printBtn = $('#printBtn');
  if (printBtn) printBtn.addEventListener('click', function () { window.print(); });

  /* ---------- 外链新窗口 ---------- */
  $$('a[href^="http"]').forEach(function (a) {
    if (a.hostname && a.hostname !== location.hostname) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
  });
})();
