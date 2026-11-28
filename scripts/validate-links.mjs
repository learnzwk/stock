#!/usr/bin/env node
/**
 * Build-time graph contract:
 *  1. every frontmatter link / wiki link resolves to a real page;
 *  2. every A -> B edge produces a B backlink;
 *  3. structure.json, sidebar and content agree on stage/chapter/section counts;
 *  4. graph data is generated from explicit links only. No directory heuristics.
 */
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';

const ROOT = process.cwd();
const DOCS = path.join(ROOT, 'src/content/docs');
const DATA = path.join(ROOT, 'src/data');
const structure = JSON.parse(fs.readFileSync(path.join(DATA, 'structure.json'), 'utf8'));
const BASE = structure.base.endsWith('/') ? structure.base : `${structure.base}/`;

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
  if (!clean) return null;
  if (!clean.startsWith('/')) clean = `${BASE}${clean}`;
  clean = clean.replace(/\/{2,}/g, '/');
  if (clean === '/') clean = BASE;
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
  if (id === 'entity' || /^entity\/[^/]+$/.test(id)) return 'entity';
  if (id.startsWith('appendix')) return 'appendix';
  return 'page';
}

const files = walk(DOCS);
const pages = new Map();
const titleAliases = new Map();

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
  if (pages.has(route)) {
    errors.push(
      `[route] duplicate route ${route}: ${path.relative(ROOT, page.file)} and ${path.relative(ROOT, pages.get(route).file)}`,
    );
    continue;
  }
  pages.set(route, page);
  if (!titleAliases.has(page.title)) titleAliases.set(page.title, page);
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
  const baseSegment = BASE.replace(/^\/+|\/+$/g, '');
  if (baseSegment && raw.startsWith(`${baseSegment}/`)) {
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
  // Stage → chapter/stage is a real navigation edge (otherwise every stage
  // becomes an orphan). Chapter/section → stage is hierarchy and stays
  // structural, so the graph does not get 335 spokes into six hubs.
  if (source.kind === 'stage') return 'related';
  if (target.kind === 'stage') return 'structural';
  if (source.kind === 'chapter' && target.kind === 'section') return 'structural';
  if (source.kind === 'section' && target.kind === 'chapter') return 'structural';
  if (source.kind === 'section' && target.kind === 'section') return 'sequence';
  return 'related';
}

const edges = [];
const edgeByKey = new Map();
const backlinks = new Map();
const EDGE_PRIORITY = { structural: 0, sequence: 1, mentions: 2, related: 3 };

function addEdge(source, target, type, origin) {
  // A page can reach the same target twice (frontmatter link + wiki link), and
  // some generated pages mention the same term in two places. The graph should
  // show one connection per ordered source-target pair, not duplicate strokes.
  // If the same pair has two classifications, keep the most informative one
  // (related > mentions > sequence > structural) rather than whichever came first.
  const key = `${source.route}\u0000${target.route}`;
  const existing = edgeByKey.get(key);
  if (existing) {
    if ((EDGE_PRIORITY[type] ?? 0) > (EDGE_PRIORITY[existing.type] ?? 0)) {
      existing.type = type;
      const reverseEntries = backlinks.get(target.route) || [];
      const reverse = reverseEntries.find((entry) => entry.href === source.route);
      if (reverse) reverse.type = type;
    }
    return;
  }
  const edge = { source: source.route, target: target.route, type, origin };
  edgeByKey.set(key, edge);
  edges.push(edge);
  if (!backlinks.has(target.route)) backlinks.set(target.route, []);
  backlinks.get(target.route).push({
    href: source.route,
    title: source.title,
    type,
  });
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
const stageRoutes = new Set(stages.map((page) => page.route));
for (const stage of structure.stages) {
  const href = normaliseHref(stage.url);
  if (!stageRoutes.has(href)) errors.push(`[structure] stage URL missing: ${stage.url}`);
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

const sidebar = JSON.parse(fs.readFileSync(path.join(DATA, 'sidebar.json'), 'utf8'));
function collectSidebarLinks(items, out = []) {
  for (const item of items ?? []) {
    if (typeof item?.link === 'string') out.push(item.link);
    if (Array.isArray(item?.items)) collectSidebarLinks(item.items, out);
  }
  return out;
}
for (const link of collectSidebarLinks(sidebar)) {
  const raw = String(link).trim();
  const href =
    raw === '/' ? BASE : raw.startsWith(BASE) ? normaliseHref(raw) : normaliseHref(`${BASE}${raw.replace(/^\/+/, '')}`);
  if (!href || !pages.has(href)) errors.push(`[sidebar] link "${link}" does not resolve to a generated page`);
}

const entityPages = [...pages.values()].filter((page) => page.kind === 'entity');
if (counts.entities && entityPages.length !== counts.entities + 1) {
  errors.push(`[entities] ${entityPages.length} pages (incl. index) != ${counts.entities + 1}`);
}
if (counts.playbook && !pages.has(`${BASE}appendix/playbook/`)) errors.push('[playbook] page missing');

// The contract keeps directed edges (needed for backlinks), while the visual
// graph is undirected: force-graph draws plain strokes, so an A→B / B→A pair
// would render as two overlapping arcs between the same nodes. Collapse those
// reverse pairs for display, keeping the strongest semantic classification.
const displayEdges = [];
const undirectedByKey = new Map();
for (const edge of edges) {
  if (edge.type === 'structural') continue;
  const key = [edge.source, edge.target].sort().join('\u0000');
  const existing = undirectedByKey.get(key);
  if (existing) {
    if ((EDGE_PRIORITY[edge.type] ?? 0) > (EDGE_PRIORITY[existing.type] ?? 0)) {
      existing.type = edge.type;
      existing.origin = edge.origin;
      existing.source = edge.source;
      existing.target = edge.target;
    }
    continue;
  }
  const display = { ...edge };
  undirectedByKey.set(key, display);
  displayEdges.push(display);
}

// Generate the only graph/backlink source used by the UI. Degree counts unique
// neighbours, not parallel/reverse edges: the preview says "与 N 个节点直接相连".
const neighbours = new Map();
for (const edge of displayEdges) {
  if (!neighbours.has(edge.source)) neighbours.set(edge.source, new Set());
  if (!neighbours.has(edge.target)) neighbours.set(edge.target, new Set());
  neighbours.get(edge.source).add(edge.target);
  neighbours.get(edge.target).add(edge.source);
}

const nodes = [...pages.values()].map((page) => ({
  id: page.route,
  name: page.title,
  href: page.route,
  kind: page.kind,
  orphan: !neighbours.get(page.route)?.size,
  degree: neighbours.get(page.route)?.size ?? 0,
}));

const semanticEdges = displayEdges.filter((edge) => edge.type !== 'sequence');
const sequenceEdges = displayEdges.filter((edge) => edge.type === 'sequence');
const graph = {
  source: 'frontmatter.links + wiki [[...]] (explicit only)',
  counts: {
    nodes: nodes.length,
    edges: displayEdges.length,
    directedEdges: edges.length - edges.filter((edge) => edge.type === 'structural').length,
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

if (errors.length) {
  console.error(`\n✖ Graph contract failed: ${errors.length} error(s)\n`);
  for (const error of errors) console.error(`  ${error}`);
  console.error('\nBuild aborted. Fix the links above; do not add fallback edges.\n');
  process.exit(1);
}

fs.mkdirSync(DATA, { recursive: true });
fs.writeFileSync(path.join(DATA, 'knowledge-graph.json'), `${JSON.stringify(graph, null, 2)}\n`);
fs.writeFileSync(path.join(DATA, 'backlinks.json'), `${JSON.stringify(backlinkObject, null, 2)}\n`);

console.log(
  `✓ Graph contract: ${graph.counts.nodes} pages · ${graph.counts.edges} unique undirected links ` +
    `(${graph.counts.semanticEdges} semantic / ${graph.counts.sequenceEdges} sequence; ${graph.counts.directedEdges} directed) · ` +
    `${graph.counts.orphans} orphans · ${expected.stages}/${expected.chapters}/${expected.sections} hierarchy`,
);
for (const warning of warnings) console.warn(`  ! ${warning}`);
