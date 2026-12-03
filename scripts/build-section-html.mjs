import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';

const root = process.cwd();
const curriculum = JSON.parse(fs.readFileSync(path.join(root, 'planning/curriculum.json'), 'utf8'));
const contentRoot = path.join(root, 'content/chapters');
const outputPath = path.join(root, 'data/catalog/section-content.json');
const publicDir = path.join(root, 'public/data/sections');

marked.setOptions({ gfm: true, breaks: false });

const sections = {};
const chapterSections = {};
let empty = 0;

for (const chapter of curriculum.chapters) {
  chapterSections[chapter.code] = {};
  for (const section of chapter.sections) {
    const filePath = path.join(contentRoot, chapter.code, `${section.slug}.mdx`);
    if (!fs.existsSync(filePath)) throw new Error(`missing ${filePath}`);
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = matter(raw);
    const body = parsed.content.replace(/^# .+\n+/, '');
    const html = marked.parse(body).trim();
    if (!html) {
      empty += 1;
      continue;
    }
    const entry = {
      html,
      title: parsed.data.title ?? '',
      description: parsed.data.description ?? '',
      sectionId: parsed.data.sectionId ?? section.sectionId,
    };
    sections[`${chapter.code}/${section.slug}`] = entry;
    chapterSections[chapter.code][section.slug] = entry;
  }
}

if (Object.keys(sections).length !== 1000) throw new Error(`expected 1000 section bodies, got ${Object.keys(sections).length}`);
if (empty) throw new Error(`empty section bodies: ${empty}`);

fs.writeFileSync(outputPath, JSON.stringify({ version: 1, sections }, null, 2), 'utf8');

fs.rmSync(publicDir, { recursive: true, force: true });
fs.mkdirSync(publicDir, { recursive: true });
let chapterBytes = 0;
for (const [code, entries] of Object.entries(chapterSections)) {
  const filePath = path.join(publicDir, `${code}.json`);
  fs.writeFileSync(filePath, JSON.stringify({ version: 1, code, sections: entries }), 'utf8');
  chapterBytes += fs.statSync(filePath).size;
}

console.log(JSON.stringify({ sections: Object.keys(sections).length, bytes: fs.statSync(outputPath).size, chapterFiles: Object.keys(chapterSections).length, chapterBytes }));
