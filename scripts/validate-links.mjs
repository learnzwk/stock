#!/usr/bin/env node
/**
 * Build-time graph contract:
 *  1. every frontmatter link / wiki link resolves to a real page;
 *  2. every A -> B edge produces a B backlink;
 *  3. structure.json, sidebar and content agree on 6 / 52 / 335;
 *  4. graph data is generated from explicit links only. No directory heuristics.
 */
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';

const ROOT = process.cwd();
const DOCS = path.join(ROOT, 'src/content/docs');
const DATA = path.join(ROOT, 'src/data');
const BASE = '/stock/';

const errors = [];
const warnings = [];

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return entry.isFile() && entry.name.endsWith('.mdx') ? [full] : [];
  });
}

function docIdForFile(file) {
  return path
    .relative(DOCS, file)
    .replace(/\\/g, '/')
    .replace(/\.mdx$/, '')
    .replace(/\/index$/, '');
}

function routeForFile(file) {
  const id = docIdForFile(file);
  if (id === 'index' || id === '') return BASE;
  return `${BASE}${id}/`.replace(/\/+/g, '/');
}

function readFrontmatter(file) {
  const source = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const match = source.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!match) return { data: {}, body: source };
  try {
    return { data: YAML.parse(match[1]) ?? {}, body: source.slice(match[0].length) };
  } catch (error) {
    errors.push(`[frontmatter] ${path.relative(ROOT, file)}: ${error.message}`);
    return { data: {}, body: '' };
  }
}

function normaliseHref(href) {
  if (typeof href !== 'string' || !href.trim()) return null;
  const raw = href.trim();
  if (/^(https?:|mailto:|tel:)/i.test(raw)) return null;
  let clean = raw.split('#')[0].split('?')[0];
  if (!clean.startsWith('/')) clean = `${BASE}${clean}`;
  clean = clean.replace(/\/{2,}/g, '/');
  if (!clean.endsWith('/')) clean += '/';
  return clean;
}

function kindOf(id) {
  if (id === 'index') return 'page';
  if (/^stage\/\d+$/.test(id)) return 'stage';
  if (/^chapter\/\d+$/.test(id)) return 'chapter';
  if (/^chapter\/\d+\/[^/]+$/.test(id)) return 'section';
  if (/^glossary\/term\/[^/]+$/.test(id)) return 'term';
  if (id === 'glossary' || /^glossary\/[^/]+$/.test(id)) return 'glossary';
  if (id.startsWith('appendix')) return 'appendix';
  return 'page';
}

const files = walk(DOCS);
const pages = new Map();
const titleAliases = new Map();
const routeAliases = new Map();

for (const file of files) {
  const { data, body } = readFrontmatter(file);
  const id = docIdForFile(file);
  const route = routeForFile(file);
  const page = {
    file,
    id,
    route,
    title: String(data.title ?? id),
    links: Array.isArray(data.links) ? data.links : [],
    hasLinks: Array.isArray(data.links),
    hasTags: Array.isArray(data.tags),
    related: Array.isArray(data.related_nodes) ? data.related_nodes : [],
    prerequisites: Array.isArray(data.prerequisites) ? data.prerequisites : [],
    tags: Array.isArray(data.tags) ? data.tags : [],
    body,
    kind: kindOf(id),
  };
  pages.set(route, page);
  if (!titleAliases.has(page.title)) titleAliases.set(page.title, page);
  routeAliases.set(route, page);
  const short = route.replace(BASE, '');
  routeAliases.set(short, page);
}

const terms = JSON.parse(fs.readFileSync(path.join(DATA, 'terms.json'), 'utf8'));
const termAliases = new Map();
for (const term of terms) {
  if (!term?.t) continue;
  const href = term.coreUrl || term.url;
  termAliases.set(term.t, { href, title: term.t });
}

function resolveWikiTarget(target) {
  const raw = target.trim().replace(/^\/+/, '');
  if (!raw) return null;
  if (raw.startsWith('stock/')) {
    const href = normaliseHref(`/${raw}`);
    return pages.has(href) ? { page: pages.get(href), href } : null;
  }
  const asRoute = normaliseHref(raw);
  if (pages.has(asRoute)) return { page: pages.get(asRoute), href: asRoute };
  const byTitle = titleAliases.get(raw);
  if (byTitle) return { page: byTitle, href: byTitle.route };
  const byTerm = termAliases.get(raw.replace(/^术语[:：]/, ''));
  if (byTerm) return { page: pages.get(normaliseHref(byTerm.href)), href: byTerm.href, term: true };
  return null;
}

function collectWikiLinks(body) {
  // remove fenced + inline code so documentation examples are not treated as graph data
  const stripped = body
    .replace(/```[\s\S]*?```/g, (block) => block.replace(/[^\n]/g, ' '))
    .replace(/`[^`\n]*`/g, (code) => code.replace(/[^\n]/g, ' '));
  const found = [];
  const re = /\[\[([^\]\n]+?)\]\]/g;
  let match;
  while ((match = re.exec(stripped))) {
    const inner = match[1].trim();
    const [target, ...labelParts] = inner.split('|');
    const index = stripped.slice(0, match.index).split('\n').length;
    found.push({ target: target.trim(), label: labelParts.join('|').trim(), line: index });
  }
  return found;
}

function edgeType(source, target) {
  if (target.kind === 'term' || target.kind === 'glossary' || source.kind === 'term' || source.kind === 'glossary')
    return 'mentions';
  if (source.kind === 'stage' || target.kind === 'stage') return 'structural';
  if (source.kind === 'chapter' && target.kind === 'section') return 'structural';
  if (source.kind === 'section' && target.kind === 'chapter') return 'structural';
  if (source.kind === 'section' && target.kind === 'section') return 'sequence';
  return 'related';
}

const edges = [];
const backlinks = new Map();
const outgoing = new Map();

function addEdge(source, target, type, origin) {
  edges.push({ source: source.route, target: target.route, type, origin });
  if (!backlinks.has(target.route)) backlinks.set(target.route, []);
  backlinks.get(target.route).push({
    href: source.route,
    title: source.title,
    type,
  });
  if (!outgoing.has(source.route)) outgoing.set(source.route, []);
  outgoing.get(source.route).push(target.route);
}

for (const page of pages.values()) {
  if (!page.hasLinks) errors.push(`[schema] ${page.route}: frontmatter.links is required (may be empty)`);
  if (!page.hasTags) errors.push(`[schema] ${page.route}: frontmatter.tags is required`);
  const all = [...page.links, ...page.related, ...page.prerequisites];
  for (const link of all) {
    const href = normaliseHref(link);
    if (!href) {
      errors.push(`[link] ${page.route}: external or malformed link "${String(link)}"`);
      continue;
    }
    const target = pages.get(href);
    if (!target) {
      errors.push(`[link] ${page.route}: target "${link}" does not exist`);
      continue;
    }
    if (target.route === page.route) {
      warnings.push(`[self-link] ${page.route}: frontmatter self reference ignored`);
      continue;
    }
    addEdge(page, target, edgeType(page, target), 'frontmatter');
  }

  for (const wiki of collectWikiLinks(page.body)) {
    const resolved = resolveWikiTarget(wiki.target);
    if (!resolved) {
      errors.push(`[wiki] ${page.route}:${wiki.line}: [[${wiki.target}]] cannot be resolved`);
      continue;
    }
    const target = resolved.page || pages.get(normaliseHref(resolved.href));
    if (!target) {
      errors.push(`[wiki] ${page.route}:${wiki.line}: [[${wiki.target}]] resolves to a non-page fragment`);
      continue;
    }
    if (target.route === page.route) {
      errors.push(`[self-link] ${page.route}:${wiki.line}: [[${wiki.target}]] points at itself`);
      continue;
    }
    addEdge(page, target, edgeType(page, target), 'wiki');
  }
}

// Symmetry contract: for every edge, the target's backlink index must contain the source.
for (const edge of edges) {
  const reverse = backlinks.get(edge.target) || [];
  if (!reverse.some((entry) => entry.href === edge.source)) {
    errors.push(`[backlink] ${edge.target}: missing reverse link from ${edge.source}`);
  }
}

// Structure / counts contract.
const structure = JSON.parse(fs.readFileSync(path.join(DATA, 'structure.json'), 'utf8'));
const counts = structure.counts;
const stages = [...pages.values()].filter((page) => page.kind === 'stage');
const chapters = [...pages.values()].filter((page) => page.kind === 'chapter');
const sections = [...pages.values()].filter((page) => page.kind === 'section');
const expected = {
  stages: counts.stages,
  chapters: counts.chapters,
  sections: counts.sections,
};
if (stages.length !== expected.stages) errors.push(`[structure] stages: ${stages.length} != ${expected.stages}`);
if (chapters.length !== expected.chapters)
  errors.push(`[structure] chapters: ${chapters.length} != ${expected.chapters}`);
if (sections.length !== expected.sections)
  errors.push(`[structure] sections: ${sections.length} != ${expected.sections}`);

const chapterRoutes = new Set(chapters.map((page) => page.route));
for (const stage of structure.stages) {
  for (const chapter of stage.chapters) {
    const href = normaliseHref(chapter.url);
    if (!chapterRoutes.has(href)) errors.push(`[structure] chapter URL missing: ${chapter.url}`);
    const sectionPages = sections.filter((page) => page.route.startsWith(href));
    if (sectionPages.length !== chapter.sectionCount) {
      errors.push(`[structure] ${chapter.url}: ${sectionPages.length} sections != ${chapter.sectionCount}`);
    }
  }
}

if (terms.length !== counts.terms) errors.push(`[terms] ${terms.length} != ${counts.terms}`);
if (!pages.has(`${BASE}glossary/`)) errors.push('[glossary] glossary page missing');

// Generate the only graph/backlink source used by the UI.
const degree = new Map();
for (const edge of edges) {
  if (edge.type === 'structural') continue;
  degree.set(edge.source, (degree.get(edge.source) || 0) + 1);
  degree.set(edge.target, (degree.get(edge.target) || 0) + 1);
}

const nodes = [...pages.values()].map((page) => ({
  id: page.route,
  name: page.title,
  href: page.route,
  kind: page.kind,
  orphan: !degree.get(page.route),
  degree: degree.get(page.route) || 0,
}));

const semanticEdges = edges.filter((edge) => edge.type !== 'structural' && edge.type !== 'sequence');
const sequenceEdges = edges.filter((edge) => edge.type === 'sequence');
const displayEdges = edges.filter((edge) => edge.type !== 'structural');
const graph = {
  source: 'frontmatter.links + wiki [[...]] (explicit only)',
  counts: {
    nodes: nodes.length,
    edges: displayEdges.length,
    contractEdges: edges.length,
    semanticEdges: semanticEdges.length,
    sequenceEdges: sequenceEdges.length,
    orphans: nodes.filter((node) => node.orphan).length,
  },
  nodes,
  edges: displayEdges,
};

const backlinkObject = Object.fromEntries(
  [...backlinks.entries()].map(([route, entries]) => [
    route,
    [...new Map(entries.map((entry) => [entry.href, entry])).values()].sort((a, b) =>
      a.title.localeCompare(b.title, 'zh-CN'),
    ),
  ]),
);

fs.mkdirSync(DATA, { recursive: true });
fs.writeFileSync(path.join(DATA, 'knowledge-graph.json'), `${JSON.stringify(graph, null, 2)}\n`);
fs.writeFileSync(path.join(DATA, 'backlinks.json'), `${JSON.stringify(backlinkObject, null, 2)}\n`);

if (errors.length) {
  console.error(`\n✖ Graph contract failed: ${errors.length} error(s)\n`);
  for (const error of errors) console.error(`  ${error}`);
  console.error('\nBuild aborted. Fix the links above; do not add fallback edges.\n');
  process.exit(1);
}

console.log(
  `✓ Graph contract: ${graph.counts.nodes} pages · ${graph.counts.edges} explicit links ` +
    `(${graph.counts.semanticEdges} semantic / ${graph.counts.sequenceEdges} sequence) · ` +
    `${graph.counts.orphans} orphans · ${expected.stages}/${expected.chapters}/${expected.sections} hierarchy`,
);
for (const warning of warnings) console.warn(`  ! ${warning}`);
