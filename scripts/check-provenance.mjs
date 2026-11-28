/**
 * Provenance contract: every page under src/content/docs must come from
 * scripts/source/*.json through scripts/build-content.mjs, and the recorded
 * source hashes must match the current sources.
 *
 * Run from the project root: node scripts/check-provenance.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = path.join(ROOT, 'src/content/docs');
const DATA = path.join(ROOT, 'src/data');

const errors = [];
const warnings = [];

function sha256(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

function walk(dir, base = dir) {
  const result = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) result.push(...walk(full, base));
    else if (/\.(md|mdx)$/.test(entry.name)) result.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return result;
}

const provenancePath = path.join(DATA, 'provenance.json');
if (!fs.existsSync(provenancePath)) {
  console.error('✖ provenance.json missing: run node scripts/build-content.mjs first.');
  process.exit(1);
}

const provenance = JSON.parse(fs.readFileSync(provenancePath, 'utf8'));
const structure = JSON.parse(fs.readFileSync(path.join(DATA, 'structure.json'), 'utf8'));

for (const [rel, expected] of Object.entries(provenance.sourceHashes || {})) {
  const file = path.join(ROOT, rel);
  if (!fs.existsSync(file)) {
    errors.push(`[source] missing ${rel}`);
    continue;
  }
  const actual = sha256(file);
  if (actual !== expected) {
    errors.push(`[source] ${rel} changed after generation; run node scripts/build-content.mjs again`);
  }
}
const generatorFile = path.join(ROOT, 'scripts/build-content.mjs');
if (!provenance.generatorHash) {
  errors.push('[generator] provenance has no generatorHash; run node scripts/build-content.mjs again');
} else if (!fs.existsSync(generatorFile) || sha256(generatorFile) !== provenance.generatorHash) {
  errors.push('[generator] build-content.mjs changed after generation; run node scripts/build-content.mjs again');
}

const sourceDir = path.join(ROOT, 'scripts/source');
const registeredSources = new Set(Object.keys(provenance.sourceHashes || {}).map((rel) => path.basename(rel)));
for (const file of fs.readdirSync(sourceDir).filter((name) => name.endsWith('.json'))) {
  if (!registeredSources.has(file)) {
    errors.push(
      `[source] unregistered source file: scripts/source/${file}; wire it into build-content and SOURCE_HASHES, or remove it`,
    );
  }
}

const actualFiles = walk(DOCS).sort();
const recorded = [...(provenance.generatedFiles || [])].sort();

for (const file of actualFiles) {
  if (!recorded.includes(file)) errors.push(`[docs] orphan page not listed in provenance: ${file}`);
}
for (const file of recorded) {
  if (!actualFiles.includes(file)) errors.push(`[docs] provenance lists a missing page: ${file}`);
  const full = path.join(DOCS, file);
  if (fs.existsSync(full) && fs.statSync(full).size < 80) errors.push(`[docs] suspiciously small page: ${file}`);
}

const counts = provenance.counts || {};
const expectedCounts = {
  stages: structure.counts?.stages,
  chapters: structure.counts?.chapters,
  sections: structure.counts?.sections,
  terms: structure.counts?.terms,
  entities: structure.counts?.entities,
  playbook: structure.counts?.playbook,
};
for (const [key, value] of Object.entries(expectedCounts)) {
  if (value === undefined) {
    warnings.push(`[counts] structure.json has no ${key}`);
    continue;
  }
  if (counts[key] !== value) errors.push(`[counts] provenance ${key}=${counts[key]} != structure ${value}`);
}

if (actualFiles.length !== recorded.length) {
  errors.push(`[docs] ${actualFiles.length} pages on disk != ${recorded.length} recorded`);
}
if (counts.generatedFiles !== actualFiles.length) {
  errors.push(`[counts] provenance generatedFiles=${counts.generatedFiles} != ${actualFiles.length} pages on disk`);
}

const llmsPath = path.join(ROOT, 'public/llms.txt');
if (!fs.existsSync(llmsPath)) {
  errors.push('[llms] public/llms.txt missing; run build-content again');
} else {
  const llms = fs.readFileSync(llmsPath, 'utf8');
  for (const token of ['股票六阶成长体系', '战法卡', '人物与机构', '模拟交易沙盘']) {
    if (!llms.includes(token)) errors.push(`[llms] missing section: ${token}`);
  }
}

const publicDir = path.join(ROOT, 'public');
const requiredPublic = [
  '.nojekyll',
  'apple-touch-icon.png',
  'favicon.svg',
  'hero-panel.svg',
  'icon-192.png',
  'icon-512.png',
  'llms.txt',
  'og.png',
  'robots.txt',
  'site.webmanifest',
];
for (const name of requiredPublic) {
  if (!fs.existsSync(path.join(publicDir, name))) errors.push(`[assets] public/${name} missing`);
}

function pngSize(file) {
  const bytes = fs.readFileSync(file);
  if (bytes.length < 24 || bytes[0] !== 0x89 || bytes.toString('ascii', 1, 4) !== 'PNG') return null;
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}
const expectedPng = {
  'og.png': [1200, 630],
  'icon-192.png': [192, 192],
  'icon-512.png': [512, 512],
  'apple-touch-icon.png': [180, 180],
};
for (const [name, [width, height]] of Object.entries(expectedPng)) {
  const file = path.join(publicDir, name);
  if (!fs.existsSync(file)) continue;
  const size = pngSize(file);
  if (!size || size.width !== width || size.height !== height) {
    errors.push(
      `[assets] public/${name} must be ${width}x${height}, got ${size ? `${size.width}x${size.height}` : 'invalid PNG'}`,
    );
  }
}

const manifestPath = path.join(publicDir, 'site.webmanifest');
if (fs.existsSync(manifestPath)) {
  try {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const expected = `${counts.stages} 阶 · ${counts.chapters} 章 · ${counts.sections} 节 · ${counts.terms} 条术语 · ${counts.entities} 个人物/机构 · ${counts.playbook} 张战法卡`;
    if (!manifest.description?.includes(expected)) {
      errors.push(`[assets] site.webmanifest description does not include "${expected}"`);
    }
    const expectedBase = structure.base.endsWith('/') ? structure.base : `${structure.base}/`;
    for (const key of ['id', 'start_url', 'scope']) {
      if (manifest[key] !== expectedBase)
        errors.push(`[assets] site.webmanifest ${key} must be "${expectedBase}", got "${manifest[key]}"`);
    }
    for (const icon of manifest.icons ?? []) {
      if (typeof icon.src !== 'string' || !icon.src.startsWith(expectedBase)) {
        errors.push(`[assets] site.webmanifest icon "${icon.src}" is outside ${expectedBase}`);
      }
    }
  } catch {
    errors.push('[assets] public/site.webmanifest is invalid JSON');
  }
}

const sourceFavicon = path.join(ROOT, 'scripts/source/favicon.svg');
const publicFavicon = path.join(publicDir, 'favicon.svg');
if (!fs.existsSync(sourceFavicon)) {
  errors.push('[assets] scripts/source/favicon.svg is missing');
} else if (fs.existsSync(publicFavicon) && sha256(sourceFavicon) !== sha256(publicFavicon)) {
  errors.push('[assets] public/favicon.svg differs from scripts/source/favicon.svg; run build-content again');
}

const sourceFigDir = path.join(ROOT, 'scripts/source/fig');
const publicFigDir = path.join(publicDir, 'fig');
if (fs.existsSync(sourceFigDir) && !fs.existsSync(publicFigDir)) {
  errors.push('[assets] public/fig/ is missing; run build-content again');
}
if (fs.existsSync(sourceFigDir) && fs.existsSync(publicFigDir)) {
  const sourceFigs = fs
    .readdirSync(sourceFigDir)
    .filter((name) => name.endsWith('.svg'))
    .sort();
  const publicFigs = fs
    .readdirSync(publicFigDir)
    .filter((name) => name.endsWith('.svg'))
    .sort();
  for (const name of sourceFigs)
    if (!publicFigs.includes(name)) errors.push(`[assets] public/fig/${name} missing; run build-content again`);
  for (const name of publicFigs)
    if (!sourceFigs.includes(name)) errors.push(`[assets] public/fig/${name} is stale; run build-content again`);
  for (const name of sourceFigs) {
    const sourceFile = path.join(sourceFigDir, name);
    const publicFile = path.join(publicFigDir, name);
    if (fs.existsSync(publicFile) && sha256(sourceFile) !== sha256(publicFile)) {
      errors.push(`[assets] public/fig/${name} differs from scripts/source/fig; run build-content again`);
    }
  }
}

if (errors.length) {
  console.error(`✖ Provenance contract failed: ${errors.length} error(s)`);
  for (const error of errors) console.error(`  ${error}`);
  process.exit(1);
}

console.log(
  `✓ Provenance contract: ${actualFiles.length} generated pages · ${Object.keys(provenance.sourceHashes).length} source files · ` +
    `${counts.stages}/${counts.chapters}/${counts.sections} hierarchy · ${counts.terms} terms · ${counts.entities} entities · ${counts.playbook} playbook cards`,
);
for (const warning of warnings) console.warn(`  ! ${warning}`);
