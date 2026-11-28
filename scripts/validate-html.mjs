import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const structure = JSON.parse(fs.readFileSync(path.join(root, 'src/data/structure.json'), 'utf8'));
const BASE = structure.base.endsWith('/') ? structure.base : `${structure.base}/`;
const ORIGIN = (structure.site ?? 'https://learnzwk.github.io').replace(/\/$/, '');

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

function attr(tag, name) {
  const match = tag.match(new RegExp(`(?:^|\\s)${name}=(["'])(.*?)\\1`, 'i'));
  return match ? decode(match[2]) : '';
}

function decodePath(value, href) {
  try {
    return decodeURIComponent(value);
  } catch {
    return { error: `malformed percent-encoding in "${href}"` };
  }
}

function resolveAsset(src, fromRoute) {
  if (!src || /^(data:|blob:|mailto:|tel:|javascript:)/i.test(src) || src.startsWith('//')) return null;
  let url;
  try {
    url = new URL(src, `${ORIGIN}${fromRoute}`);
  } catch {
    return { error: `malformed asset URL "${src}"` };
  }
  if (url.origin !== ORIGIN || !url.pathname.startsWith(BASE)) return null;
  const decodedPath = decodePath(url.pathname.slice(BASE.length), src);
  if (decodedPath?.error) return decodedPath;
  const target = path.join(dist, decodedPath || '');
  if (!target.startsWith(`${dist}${path.sep}`)) return { error: `asset escapes dist: "${src}"` };
  if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
    return { error: `missing asset "${src}" -> ${decodedPath}` };
  }
  return { target };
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

  const decodedPath = decodePath(url.pathname.slice(BASE.length), href);
  if (decodedPath?.error) return decodedPath;
  let rel = decodedPath;
  if (!rel || rel.endsWith('/')) rel += 'index.html';
  else if (!path.posix.extname(rel)) rel += '/index.html';

  const target = path.join(dist, rel);
  if (!target.startsWith(`${dist}${path.sep}`)) return { error: `path escapes dist: "${href}"` };
  if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
    return { error: `missing target "${href}" -> ${rel}` };
  }
  let hash = '';
  if (url.hash) {
    const decodedHash = decodePath(url.hash.slice(1), href);
    if (decodedHash?.error) return decodedHash;
    hash = decodedHash;
  }
  return { target, hash };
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
  const canonicalTag = html.match(/<link\b[^>]*\brel=(["'])canonical\1[^>]*>/i)?.[0];
  const canonical = canonicalTag ? attr(canonicalTag, 'href') : '';
  if (!canonical) errors.push(`[seo] ${route}: missing canonical`);
  else if (canonical !== `${ORIGIN}${route}`)
    errors.push(`[seo] ${route}: canonical ${canonical} != ${ORIGIN}${route}`);
  const descriptionTag = html.match(/<meta\b[^>]*\bname=(["'])description\1[^>]*>/i)?.[0];
  const description = descriptionTag ? attr(descriptionTag, 'content') : '';
  if (!description) errors.push(`[seo] ${route}: missing or empty meta description`);
  const ogUrlTag = html.match(/<meta\b[^>]*\bproperty=(["'])og:url\1[^>]*>/i)?.[0];
  const ogUrl = ogUrlTag ? attr(ogUrlTag, 'content') : '';
  if (!ogUrl) errors.push(`[seo] ${route}: missing og:url`);
  else if (ogUrl !== canonical) errors.push(`[seo] ${route}: og:url ${ogUrl} != canonical ${canonical}`);
  const ogTitleTag = html.match(/<meta\b[^>]*\bproperty=(["'])og:title\1[^>]*>/i)?.[0];
  if (!ogTitleTag || !attr(ogTitleTag, 'content')) errors.push(`[seo] ${route}: missing og:title`);
  const ogImageTag = html.match(/<meta\b[^>]*\bproperty=(["'])og:image\1[^>]*>/i)?.[0];
  if (!ogImageTag || !attr(ogImageTag, 'content')) errors.push(`[seo] ${route}: missing og:image`);
  const ogDescriptionTag = html.match(/<meta\b[^>]*\bproperty=(["'])og:description\1[^>]*>/i)?.[0];
  if (!ogDescriptionTag || !attr(ogDescriptionTag, 'content')) errors.push(`[seo] ${route}: missing og:description`);
  const twitterCardTag = html.match(/<meta\b[^>]*\bname=(["'])twitter:card\1[^>]*>/i)?.[0];
  if (!twitterCardTag || !attr(twitterCardTag, 'content')) errors.push(`[seo] ${route}: missing twitter:card`);
  const viewportTag = html.match(/<meta\b[^>]*\bname=(["'])viewport\1[^>]*>/i)?.[0];
  if (!viewportTag || !attr(viewportTag, 'content')) errors.push(`[seo] ${route}: missing viewport`);
  if (!/<html\b[^>]*\blang=(["'])zh/i.test(html)) errors.push(`[seo] ${route}: missing zh lang`);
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

  for (const match of html.matchAll(/\baria-(?:labelledby|describedby|controls|owns)=(["'])(.*?)\1/gi)) {
    const value = decode(match[2]);
    for (const id of value.split(/\s+/).filter(Boolean)) {
      if (!ids.has(id)) errors.push(`[a11y] ${route}: aria reference "${match[0]}" points at missing id "${id}"`);
    }
  }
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

  for (const match of page.html.matchAll(/<(img|script|link)\b[^>]*>/gi)) {
    const tag = match[0];
    const tagName = match[1].toLowerCase();
    if (tagName === 'img' && !/\balt=(["'])/i.test(tag)) {
      errors.push(`[a11y] ${page.route}: <img> without alt`);
    }
    let src = '';
    if (tagName === 'script') src = attr(tag, 'src');
    if (tagName === 'img') src = attr(tag, 'src');
    if (tagName === 'link') {
      const rels = attr(tag, 'rel').toLowerCase().split(/\s+/);
      if (
        !rels.some((rel) =>
          ['stylesheet', 'icon', 'apple-touch-icon', 'manifest', 'preload', 'modulepreload'].includes(rel),
        )
      )
        continue;
      src = attr(tag, 'href');
    }
    if (!src) continue;
    const asset = resolveAsset(src, page.route);
    if (asset?.error) errors.push(`[asset] ${page.route}: ${asset.error}`);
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
