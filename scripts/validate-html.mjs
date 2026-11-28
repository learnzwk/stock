import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const BASE = '/stock/';
const ORIGIN = 'https://learnzwk.github.io';

if (!fs.existsSync(dist)) {
  console.error('[html-audit] dist/ is missing; run `npm run build` first.');
  process.exit(1);
}

const htmlFiles = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith('.html')) htmlFiles.push(full);
  }
}
walk(dist);

const pages = new Map();
const titles = new Map();
const errors = [];
const warnings = [];

function decode(value) {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function routeFor(file) {
  const rel = path.relative(dist, file).split(path.sep).join('/');
  return `${BASE}${rel.replace(/index\.html$/, '').replace(/\.html$/, '/')}`;
}

function resolveHref(href, fromRoute) {
  if (!href || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) return null;
  let url;
  try {
    url = new URL(href, `${ORIGIN}${fromRoute}`);
  } catch {
    return { error: `malformed href "${href}"` };
  }
  if (url.origin !== ORIGIN || !url.pathname.startsWith(BASE)) return null;

  let rel = decodeURIComponent(url.pathname.slice(BASE.length));
  if (!rel || rel.endsWith('/')) rel += 'index.html';
  else if (!path.posix.extname(rel)) rel += '/index.html';

  const target = path.join(dist, rel);
  if (!target.startsWith(dist)) return { error: `path escapes dist: "${href}"` };
  if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
    return { error: `missing target "${href}" -> ${rel}` };
  }
  return { target, hash: url.hash ? decodeURIComponent(url.hash.slice(1)) : '' };
}

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const route = routeFor(file);
  const ids = new Set();
  const duplicateIds = [];
  for (const match of html.matchAll(/\bid=(["'])(.*?)\1/g)) {
    const id = decode(match[2]);
    if (ids.has(id)) duplicateIds.push(id);
    ids.add(id);
  }
  pages.set(file, { route, html, ids });

  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim();
  if (title) titles.set(title, (titles.get(title) ?? 0) + 1);

  const noindex = /<meta[^>]+name=(["'])robots\1[^>]+content=(["'])[^"']*noindex/i.test(html);
  if (noindex) continue;

  if (!title) errors.push(`[seo] ${route}: missing <title>`);
  if (!/<meta[^>]+name=(["'])description\1/i.test(html)) errors.push(`[seo] ${route}: missing meta description`);
  if (!/<link[^>]+rel=(["'])canonical\1/i.test(html)) errors.push(`[seo] ${route}: missing canonical`);
  if (!/<meta[^>]+property=(["'])og:image\1/i.test(html)) errors.push(`[seo] ${route}: missing og:image`);
  const jsonLd = html.match(/<script[^>]+type=(["'])application\/ld\+json\1[^>]*>([\s\S]*?)<\/script>/i)?.[2];
  if (!jsonLd) errors.push(`[seo] ${route}: missing JSON-LD`);
  else {
    try {
      JSON.parse(jsonLd);
    } catch {
      errors.push(`[seo] ${route}: invalid JSON-LD`);
    }
  }

  const h1 = [...html.matchAll(/<h1[\s>]/gi)].length;
  if (h1 === 0) errors.push(`[a11y] ${route}: missing h1`);
  if (h1 > 1) warnings.push(`[a11y] ${route}: ${h1} h1 elements`);

  for (const id of duplicateIds) errors.push(`[a11y] ${route}: duplicate id "${id}"`);
}

for (const [, page] of pages) {
  for (const match of page.html.matchAll(/<a\b[^>]*\bhref=(["'])(.*?)\1/gi)) {
    const href = decode(match[2]);
    const resolved = resolveHref(href, page.route);
    if (!resolved) continue;
    if (resolved.error) {
      errors.push(`[link] ${page.route}: ${resolved.error}`);
      continue;
    }
    if (resolved.hash && resolved.target.endsWith('.html')) {
      const target = pages.get(resolved.target);
      if (target && !target.ids.has(resolved.hash)) {
        errors.push(`[anchor] ${page.route}: "${href}" -> missing #${resolved.hash}`);
      }
    }
  }
}

for (const [title, count] of titles) {
  if (count > 1) warnings.push(`[seo] duplicate title (${count} pages): ${title}`);
}

if (errors.length) {
  console.error(`\n✖ HTML audit failed: ${errors.length} error(s)\n`);
  for (const error of errors) console.error(`  ${error}`);
  process.exit(1);
}

console.log(`✓ HTML audit: ${pages.size} pages · ${titles.size} unique titles · no broken anchors`);
for (const warning of warnings.slice(0, 12)) console.warn(`  ! ${warning}`);
if (warnings.length > 12) console.warn(`  ! … ${warnings.length - 12} more warnings`);
