import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const ignored = new Set(['node_modules', '.next', '.open-next', '.git', '.wrangler', 'audit-baseline']);
const skipFiles = new Set([
  'AUDIT-FILES.csv',
  'AUDIT-REPORT.md',
  'AUDIT-REPORT-BASELINE.md',
  'AUDIT-FILES-BASELINE.csv',
  'audit-files.txt',
  'terms-audit.txt',
  'audit-links.cjs',
]);
const rows = [];

const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ignored.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    const rel = path.relative(root, full).replaceAll(path.sep, '/');
    if (entry.isDirectory()) {
      walk(full);
      continue;
    }
    if (skipFiles.has(rel)) continue;
    const ext = path.extname(entry.name).replace('.', '') || 'noext';
    const bytes = fs.statSync(full).size;
    let check = 'inventory';
    let note = '文件存在，未命中专用检查项';
    if (ext === 'mdx') {
      check = 'content-contract';
      note = '由 scripts/audit-content.mjs 校验：结构、长度、frontmatter、占位文案';
    } else if (ext === 'tsx' || ext === 'ts') {
      check = 'typecheck/build';
      note = '由 tsc --noEmit 与 next build 覆盖';
    } else if (ext === 'mjs' || ext === 'cjs') {
      const result = spawnSync(process.execPath, ['--check', full], { encoding: 'utf8' });
      check = result.status === 0 ? 'syntax' : 'syntax-fail';
      note = result.status === 0 ? 'node --check 通过' : String(result.stderr || result.stdout).slice(0, 240);
    } else if (ext === 'json') {
      try {
        JSON.parse(fs.readFileSync(full, 'utf8'));
        check = 'json-parse';
        note = 'JSON 可解析';
      } catch (error) {
        check = 'json-fail';
        note = String(error).slice(0, 240);
      }
    } else if (['png', 'svg', 'webmanifest', 'css', 'yml', 'yaml', 'jsonc', 'txt'].includes(ext)) {
      check = 'inventory';
      note = '静态资源或配置，按存在性登记';
    }
    rows.push({ path: rel, type: ext, bytes, check, note });
  }
};

walk(root);

const quote = (value) => `"${String(value).replaceAll('"', '""')}"`;
const lines = ['path,type,bytes,check,note'];
for (const row of rows.sort((a, b) => a.path.localeCompare(b.path))) {
  lines.push([row.path, row.type, row.bytes, row.check, row.note].map(quote).join(','));
}
fs.writeFileSync(path.join(root, 'AUDIT-FILES.csv'), `${lines.join('\n')}\n`, 'utf8');
console.log(JSON.stringify({ files: rows.length, output: 'AUDIT-FILES.csv' }, null, 2));
