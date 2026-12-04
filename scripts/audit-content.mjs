import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

const root = process.cwd();
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const curriculum = readJson('planning/curriculum.json');
const conceptsDoc = readJson('planning/concepts.json');
const terms = readJson('data/catalog/terms.json');
const quiz = readJson('public/data/quiz.json');
const practice = readJson('data/catalog/practice.json');
const sectionContent = readJson('data/catalog/section-content.json');
const redirects = readJson('data/redirects.json');

const roles = [
  'pre-test',
  'concept',
  'mechanism',
  'formula',
  'worked-example',
  'guided-practice',
  'independent-practice',
  'case',
  'decision',
  'evidence',
];

const issues = [];
const add = (level, code, message) => issues.push({ level, code, message });

if (curriculum.chapters.length !== 100) add('P0', 'curriculum.chapters', `expected 100, got ${curriculum.chapters.length}`);
if (curriculum.colleges.length !== 10) add('P0', 'curriculum.colleges', `expected 10, got ${curriculum.colleges.length}`);

const stageCounts = new Map();
const collegeCounts = new Map();
let sectionTotal = 0;
let minuteTotal = 0;
const chapterCodes = new Set();
const sectionIds = new Set();
const routeSet = new Set();

for (const chapter of curriculum.chapters) {
  stageCounts.set(chapter.stage, (stageCounts.get(chapter.stage) ?? 0) + 1);
  collegeCounts.set(chapter.collegeId, (collegeCounts.get(chapter.collegeId) ?? 0) + 1);
  if (chapterCodes.has(chapter.code)) add('P0', 'chapter.code', `duplicate ${chapter.code}`);
  chapterCodes.add(chapter.code);
  if (chapter.sections.length !== 10) add('P0', 'chapter.sections', `${chapter.code} has ${chapter.sections.length} sections`);
  const seenRoles = new Set();
  let chapterMinutes = 0;
  for (const section of chapter.sections) {
    sectionTotal += 1;
    minuteTotal += section.minutes;
    chapterMinutes += section.minutes;
    if (!roles.includes(section.role)) add('P0', 'section.role', `${section.sectionId} bad role ${section.role}`);
    if (seenRoles.has(section.role)) add('P0', 'section.role.duplicate', `${chapter.code} duplicate ${section.role}`);
    seenRoles.add(section.role);
    if (section.stage !== chapter.stage) add('P0', 'section.stage', `${section.sectionId} stage mismatch`);
    if (section.slug !== section.role) add('P1', 'section.slug', `${section.sectionId} slug ${section.slug}`);
    if (sectionIds.has(section.sectionId)) add('P0', 'section.id', `duplicate ${section.sectionId}`);
    sectionIds.add(section.sectionId);
    const route = `/learn/s${chapter.stage}/${chapter.slug}/${section.slug}/`;
    if (routeSet.has(route)) add('P0', 'section.route', `duplicate ${route}`);
    routeSet.add(route);
  }
  if (chapter.sectionCount !== 10) add('P1', 'chapter.sectionCount', `${chapter.code} sectionCount ${chapter.sectionCount}`);
  if (chapter.minutes !== chapterMinutes) add('P1', 'chapter.minutes', `${chapter.code} minutes ${chapter.minutes} != ${chapterMinutes}`);
}

if (sectionTotal !== 1000) add('P0', 'curriculum.sections', `expected 1000, got ${sectionTotal}`);
if (minuteTotal !== 19000) add('P1', 'curriculum.minutes', `expected 19000, got ${minuteTotal}`);

const expectedStages = { 1: 12, 2: 16, 3: 18, 4: 18, 5: 20, 6: 16 };
for (const [stage, expected] of Object.entries(expectedStages)) {
  if ((stageCounts.get(Number(stage)) ?? 0) !== expected) add('P0', 'stage.count', `S${stage}: ${stageCounts.get(Number(stage)) ?? 0}, expected ${expected}`);
}
if (collegeCounts.size !== 10) add('P0', 'college.count', `college spread ${collegeCounts.size}`);
for (const [college, count] of collegeCounts) {
  if (count !== 10) add('P1', 'college.count', `${college}: ${count} chapters, expected 10`);
}

// Content files and frontmatter.
const contentRoot = path.join(root, 'content/chapters');
let contentFiles = 0;
let scaffold = 0;
let nonEmptyFiles = 0;
const bodyHashes = new Map();
const wordCounts = [];
const openingBlocks = [];
const paragraphCounts = new Map();
const paragraphExamples = new Map();
const descriptionCounts = new Map();
const descriptionExamples = new Map();
const expectedFiles = [];

for (const chapter of curriculum.chapters) {
  for (const section of chapter.sections) {
    const rel = path.join('content/chapters', chapter.code, `${section.slug}.mdx`);
    const abs = path.join(root, rel);
    expectedFiles.push(rel);
    if (!fs.existsSync(abs)) {
      add('P0', 'content.missing', rel);
      continue;
    }
    contentFiles += 1;
    const raw = fs.readFileSync(abs, 'utf8');
    const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
    if (!match) {
      add('P0', 'content.frontmatter', rel);
      continue;
    }
    const [, front, body] = match;
    const description = front.match(/^description:\s*"([^"]*)"/m)?.[1]?.trim();
    if (description) {
      descriptionCounts.set(description, (descriptionCounts.get(description) ?? 0) + 1);
      if (!descriptionExamples.has(description)) descriptionExamples.set(description, rel);
    }
    if (/status:\s*"scaffold"/.test(front)) scaffold += 1;
    if (!/status:\s*"published"/.test(front)) add('P1', 'content.status', `${rel} not published`);
    if (/^# /m.test(body)) add('P1', 'content.h1', `${rel} has body H1`);
    if (/\bV4\b|旧站|迁移|重构|知识图谱|反向链接/.test(body)) add('P1', 'content.copy', `${rel} contains internal copy`);
    if (/整理中|正在补|陆续补|待补|待完善|placeholder/i.test(body)) add('P1', 'content.placeholder', `${rel} contains unfinished copy`);
    const plain = body
      .replace(/<[^>]+>/g, ' ')
      .replace(/[#>*_`|\[\]()!-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const length = [...plain].length;
    if (length < 800) add('P1', 'content.short', `${rel} has ${length} chars, expected >= 800`);
    if (length > 2500) add('P1', 'content.long', `${rel} has ${length} chars, expected <= 2500`);
    wordCounts.push({ rel, length });
    if (length > 80) nonEmptyFiles += 1;
    const normalized = plain.replace(/\s+/g, '');
    const hash = createHash('sha256').update(normalized).digest('hex');
    if (bodyHashes.has(hash)) add('P1', 'content.duplicate', `${rel} repeats ${bodyHashes.get(hash)}`);
    else bodyHashes.set(hash, rel);
    const blocks = body
      .split(/\n\s*\n/)
      .map((block) => block.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    const opening = blocks.slice(0, 3).join(' || ');
    openingBlocks.push({ rel, opening });
    for (const block of blocks) {
      if (block.length < 40) continue;
      if (/^(#|>|\||- |\d+\. |```)/.test(block)) continue;
      paragraphCounts.set(block, (paragraphCounts.get(block) ?? 0) + 1);
      if (!paragraphExamples.has(block)) paragraphExamples.set(block, rel);
    }
  }
}

const openingCounts = new Map();
for (const item of openingBlocks) openingCounts.set(item.opening, (openingCounts.get(item.opening) ?? 0) + 1);
for (const [opening, count] of openingCounts) {
  if (count > 1) add('P1', 'content.opening-repeat', `${count} 个页面开头三段相同：${opening.slice(0, 80)}`);
}
const repeatedDescriptions = [...descriptionCounts.entries()].filter(([, count]) => count > 1);
for (const [description, count] of repeatedDescriptions.slice(0, 10)) {
  add('P1', 'content.description-repeat', `${count} 个页面复用同一句描述：${description.slice(0, 80)}（首见 ${descriptionExamples.get(description)}）`);
}
const repeatedParagraphGroups = [...paragraphCounts.entries()].filter(([, count]) => count >= 10);
for (const [paragraph, count] of repeatedParagraphGroups.slice(0, 10)) {
  add('P1', 'content.paragraph-repeat', `${count} 个页面重复同一段：${paragraph.slice(0, 80)}（首见 ${paragraphExamples.get(paragraph)}）`);
}

const extraFiles = fs.existsSync(contentRoot)
  ? fs.readdirSync(contentRoot, { recursive: true }).filter((file) => String(file).endsWith('.mdx')).map((file) => `content/chapters/${String(file).replaceAll('\\', '/')}`)
  : [];
const expectedSet = new Set(expectedFiles.map((file) => file.replaceAll('\\', '/')));
for (const file of extraFiles) if (!expectedSet.has(file)) add('P2', 'content.extra', file);

// Quiz integrity.
if (quiz.questions.length !== quiz.counts.questions) add('P1', 'quiz.count', `payload ${quiz.questions.length} != counts ${quiz.counts.questions}`);
const quizIds = new Set();
let invalidOptions = 0;
let invalidAnswers = 0;
let emptyExplanation = 0;
const chapterByCode = new Map(curriculum.chapters.map((chapter) => [chapter.code, chapter]));
const chapterByLegacyRef = new Map();
for (const chapter of curriculum.chapters) {
  for (const ref of chapter.legacyRefs ?? []) {
    if (!chapterByLegacyRef.has(ref)) chapterByLegacyRef.set(ref, chapter);
  }
}
for (const question of quiz.questions) {
  if (quizIds.has(question.id)) add('P0', 'quiz.id', `duplicate ${question.id}`);
  quizIds.add(question.id);
  if (!Array.isArray(question.options) || question.options.length !== 4) invalidOptions += 1;
  if (!Number.isInteger(question.answer) || question.answer < 0 || question.answer >= (question.options?.length ?? 0)) invalidAnswers += 1;
  if (!question.explanation || !String(question.explanation).trim()) emptyExplanation += 1;
  if (!question.source || !question.source.startsWith('/')) add('P1', 'quiz.source', `${question.id} bad source ${question.source}`);
  if (question.kind === 'section') {
    const chapter = question.chapterCode ? chapterByCode.get(question.chapterCode) : chapterByLegacyRef.get(Number(question.chapterNo));
    if (!chapter) {
      add('P1', 'quiz.mapping', `${question.id} has no chapter mapping`);
    } else {
      if (question.stage !== chapter.stage) add('P1', 'quiz.stage', `${question.id} stage ${question.stage} != ${chapter.stage}`);
      if (!question.source?.startsWith(`/learn/s${chapter.stage}/${chapter.slug}/`)) add('P1', 'quiz.source.chapter', `${question.id} source ${question.source} does not match ${chapter.code}`);
    }
  }
}
if (invalidOptions) add('P0', 'quiz.options', `${invalidOptions} questions without four options`);
if (invalidAnswers) add('P0', 'quiz.answer', `${invalidAnswers} invalid answers`);
if (emptyExplanation) add('P1', 'quiz.explanation', `${emptyExplanation} empty explanations`);

// Practice assets: 100 labs, 300 cases, three cases per chapter.
if (practice.labs.length !== 100) add('P0', 'practice.labs', `expected 100 labs, got ${practice.labs.length}`);
if (practice.cases.length !== 300) add('P0', 'practice.cases', `expected 300 cases, got ${practice.cases.length}`);
const labIds = new Set();
const labChapterCodes = new Set();
let customLabCount = 0;
for (const lab of practice.labs) {
  if (labIds.has(lab.id)) add('P0', 'practice.lab.id', `duplicate ${lab.id}`);
  labIds.add(lab.id);
  if (labChapterCodes.has(lab.chapterCode)) add('P0', 'practice.lab.chapter', `duplicate lab for ${lab.chapterCode}`);
  labChapterCodes.add(lab.chapterCode);
  if (!chapterCodes.has(lab.chapterCode)) add('P1', 'practice.lab.mapping', `${lab.id} has no chapter`);
  if (!lab.title || !lab.summary || !lab.question || !lab.deliverable) add('P1', 'practice.lab.copy', `${lab.id} missing copy`);
  if (lab.steps.length !== 5) add('P1', 'practice.lab.steps', `${lab.id} has ${lab.steps.length} steps`);
  if (lab.checkpoints.length < 4) add('P1', 'practice.lab.checks', `${lab.id} has ${lab.checkpoints.length} checkpoints`);
  if (lab.rubric.length < 4) add('P1', 'practice.lab.rubric', `${lab.id} has ${lab.rubric.length} rubric rows`);
  if (lab.materials.length < 2) add('P1', 'practice.lab.materials', `${lab.id} has ${lab.materials.length} materials`);
  if (lab.custom) {
    customLabCount += 1;
    if (!lab.focus || !lab.hardPart) add('P1', 'practice.lab.custom', `${lab.id} missing custom fields`);
    if (lab.checkpoints.length !== 5) add('P1', 'practice.lab.custom.checks', `${lab.id} custom checks ${lab.checkpoints.length}`);
  }
}
if (customLabCount !== 30) add('P1', 'practice.lab.custom.count', `expected 30 custom labs, got ${customLabCount}`);
if (practice.counts.customLabs !== customLabCount) add('P1', 'practice.lab.custom.counts', `payload count ${practice.counts.customLabs} != ${customLabCount}`);
const caseIds = new Set();
const casesByChapter = new Map();
for (const item of practice.cases) {
  if (caseIds.has(item.id)) add('P0', 'practice.case.id', `duplicate ${item.id}`);
  caseIds.add(item.id);
  if (!chapterCodes.has(item.chapterCode)) add('P1', 'practice.case.mapping', `${item.id} has no chapter`);
  if (![1, 2, 3].includes(item.sequence)) add('P1', 'practice.case.sequence', `${item.id} sequence ${item.sequence}`);
  if (!item.title || !item.shortTitle || !item.summary || !item.setting || !item.decision || !item.outcome || !item.lesson) add('P1', 'practice.case.copy', `${item.id} missing copy`);
  if (!Array.isArray(item.evidence) || item.evidence.length < 2) add('P1', 'practice.case.evidence', `${item.id} evidence`);
  if (!Array.isArray(item.review) || item.review.length < 2) add('P1', 'practice.case.review', `${item.id} review`);
  if (!['公开事件', '教学情景'].includes(item.track)) add('P1', 'practice.case.track', `${item.id} track ${item.track}`);
  if (!Array.isArray(item.sources)) {
    add('P0', 'practice.case.sources', `${item.id} missing sources array`);
  } else if (item.track === '公开事件') {
    if (item.sources.length === 0) add('P1', 'practice.case.source.required', `${item.id} has no verifiable source`);
    for (const source of item.sources) {
      if (!source.label || !/^https?:\/\//.test(source.url ?? '')) add('P1', 'practice.case.source', `${item.id} invalid source`);
    }
  } else if (item.sources.length > 0) {
    add('P1', 'practice.case.source.simulated', `${item.id} simulated case should not cite sources`);
  }
  if (!casesByChapter.has(item.chapterCode)) casesByChapter.set(item.chapterCode, []);
  casesByChapter.get(item.chapterCode).push(item);
}
for (const chapter of curriculum.chapters) {
  const items = casesByChapter.get(chapter.code) ?? [];
  if (items.length !== 3) add('P1', 'practice.case.count', `${chapter.code} has ${items.length} cases`);
  const sequences = new Set(items.map((item) => item.sequence));
  if (sequences.size !== items.length) add('P1', 'practice.case.sequence.duplicate', `${chapter.code} duplicate sequence`);
}
const practiceText = JSON.stringify(practice);
if (/整理中|正在补|陆续补|待补|待完善|placeholder/i.test(practiceText)) add('P1', 'practice.placeholder', 'practice data contains unfinished copy');
if (/\bV4\b|旧站|重构|知识图谱|反向链接/.test(practiceText)) add('P1', 'practice.copy', 'practice data contains internal copy');

// Pre-rendered section HTML integrity.
const sectionEntries = sectionContent.sections ?? {};
const sectionKeys = Object.keys(sectionEntries);
if (sectionKeys.length !== 1000) add('P0', 'section.html.count', `expected 1000 section bodies, got ${sectionKeys.length}`);
for (const chapter of curriculum.chapters) {
  for (const section of chapter.sections) {
    const key = `${chapter.code}/${section.slug}`;
    const entry = sectionEntries[key];
    if (!entry) {
      add('P0', 'section.html.missing', key);
      continue;
    }
    if (!entry.html || entry.html.length < 400) add('P1', 'section.html.empty', `${key} html ${entry.html?.length ?? 0}`);
    if (!/<p>|<h2>|<table>|<ul>/.test(entry.html)) add('P1', 'section.html.markup', `${key} has no block markup`);
  }
}

// Glossary integrity.
const termNames = new Set();
for (const term of terms) {
  if (!term.t || !term.d) add('P1', 'glossary.empty', `term ${term.i}`);
  if (termNames.has(term.t)) add('P1', 'glossary.duplicate', term.t);
  termNames.add(term.t);
}
const conceptIds = new Set();
for (const concept of conceptsDoc.concepts) {
  if (!concept.id || !concept.name || !concept.definition) add('P1', 'concept.empty', concept.id ?? 'unknown');
  if (conceptIds.has(concept.id)) add('P0', 'concept.id', `duplicate ${concept.id}`);
  conceptIds.add(concept.id);
  if (!concept.progression?.seed || !concept.progression?.formal || !concept.progression?.apply || !concept.progression?.integrate) {
    add('P1', 'concept.progression', `${concept.id} incomplete progression`);
  }
}

// Redirect integrity.
const sources = new Set();
for (const item of redirects) {
  if (sources.has(item.source)) add('P1', 'redirect.duplicate', item.source);
  sources.add(item.source);
  if (item.source === item.destination) add('P0', 'redirect.loop', item.source);
  if (!item.destination?.startsWith('/')) add('P1', 'redirect.destination', `${item.source} -> ${item.destination}`);
}

const minWords = wordCounts.slice().sort((a, b) => a.length - b.length).slice(0, 8);
const stats = {
  chapters: curriculum.chapters.length,
  sections: sectionTotal,
  minutes: minuteTotal,
  contentFiles,
  scaffold,
  nonEmptyFiles,
  uniqueOpenings: openingCounts.size,
  uniqueDescriptions: descriptionCounts.size,
  repeatedDescriptionGroups: repeatedDescriptions.length,
  repeatedParagraphGroups: repeatedParagraphGroups.length,
  avgChars: Math.round(wordCounts.reduce((sum, item) => sum + item.length, 0) / Math.max(1, wordCounts.length)),
  minWords,
  quiz: quiz.questions.length,
  terms: terms.length,
  concepts: conceptsDoc.concepts.length,
  sectionHtml: sectionKeys.length,
  labs: practice.labs.length,
  customLabs: customLabCount,
  cases: practice.cases.length,
  sourcedCases: practice.cases.filter((item) => Array.isArray(item.sources) && item.sources.length > 0).length,
  redirects: redirects.length,
};

console.log(JSON.stringify(stats, null, 2));
const byLevel = { P0: [], P1: [], P2: [] };
for (const issue of issues) byLevel[issue.level].push(issue);
for (const level of ['P0', 'P1', 'P2']) {
  console.log(`\n${level}: ${byLevel[level].length}`);
  for (const issue of byLevel[level].slice(0, 30)) console.log(`- [${issue.code}] ${issue.message}`);
}
if (issues.length > 90) console.log(`... ${issues.length - 90} more`);
process.exitCode = byLevel.P0.length ? 1 : 0;
