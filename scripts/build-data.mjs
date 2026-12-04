import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const quiz = JSON.parse(fs.readFileSync(path.join(root, 'data/catalog/quiz.json'), 'utf8'));
const terms = JSON.parse(fs.readFileSync(path.join(root, 'data/catalog/terms.json'), 'utf8'));
const curriculum = JSON.parse(fs.readFileSync(path.join(root, 'planning/curriculum.json'), 'utf8'));
const legacyChapterMap = JSON.parse(fs.readFileSync(path.join(root, 'data/catalog/legacy-chapter-map.json'), 'utf8'));

const termByName = new Map(terms.map((term) => [term.t, term]));
const stageNames = {
  1: '看见市场',
  2: '读懂市场',
  3: '分析市场',
  4: '构建系统',
  5: '进阶专题',
  6: '实战整合',
};

const chapterByCode = new Map(curriculum.chapters.map((chapter) => [chapter.code, chapter]));
const chapterByLegacyRef = new Map(
  Object.entries(legacyChapterMap).map(([ref, code]) => [Number(ref), chapterByCode.get(code)]).filter(([, chapter]) => chapter),
);

function sectionFor(question, chapter) {
  if (!chapter) return undefined;
  if (String(question.sectionId ?? '').startsWith('C')) {
    return chapter.sections.find((section) => section.sectionId === question.sectionId);
  }
  const match = String(question.sectionId ?? '').match(/chapter\/\d+\/\d+-(\d+)/);
  if (!match) return undefined;
  const order = Number(match[1]);
  return chapter.sections.find((section) => section.order === order);
}

function sourceFor(question) {
  if (question.kind === 'term') {
    const term = termByName.get(question.term);
    return term ? `/glossary/term/${term.i}/` : '/glossary/';
  }
  const chapter = question.chapterCode
    ? chapterByCode.get(question.chapterCode)
    : chapterByLegacyRef.get(Number(question.chapterNo));
  if (!chapter) return '/learn/';
  const section = sectionFor(question, chapter);
  return section
    ? `/learn/s${chapter.stage}/${chapter.slug}/${section.slug}/`
    : `/learn/s${chapter.stage}/${chapter.slug}/`;
}

const questions = quiz.questions.map((question) => {
  const chapter = question.chapterCode
    ? chapterByCode.get(question.chapterCode)
    : chapterByLegacyRef.get(Number(question.chapterNo));
  const section = sectionFor(question, chapter);
  const term = question.kind === 'term' ? termByName.get(question.term) : undefined;
  const stage = chapter ? chapter.stage : question.stage;
  return {
    id: question.id,
    kind: question.kind,
    type: question.type,
    prompt: question.prompt,
    options: question.options,
    answer: question.answer,
    explanation: question.explanation,
    term: question.term ?? '',
    category: chapter?.collegeId ?? term?.cat ?? question.category ?? '',
    categoryName: chapter?.collegeTitle ?? term?.catName ?? question.categoryName ?? '',
    groupKey: chapter?.collegeId ?? term?.cat ?? question.groupKey ?? '',
    stage,
    chapterNo: chapter?.no ?? question.chapterNo,
    chapterCode: chapter?.code ?? '',
    chapterTitle: chapter?.title ?? '',
    sectionId: section?.sectionId ?? question.sectionId,
    source: sourceFor(question),
  };
});

const payload = {
  version: 4,
  generatedAt: new Date().toISOString().slice(0, 10),
  counts: {
    questions: questions.length,
    termQuestions: questions.filter((item) => item.kind === 'term').length,
    sectionQuestions: questions.filter((item) => item.kind === 'section').length,
  },
  questions,
};
fs.mkdirSync(path.join(root, 'public/data'), { recursive: true });
fs.writeFileSync(path.join(root, 'public/data/quiz.json'), JSON.stringify(payload), 'utf8');
console.log(`quiz: ${questions.length} questions`);

// 继承已生成的旧地址 301 表，再补充站点级入口。
const redirectPath = path.join(root, 'data/redirects.json');
const redirects = fs.existsSync(redirectPath)
  ? JSON.parse(fs.readFileSync(redirectPath, 'utf8')).map((item) => ({ source: item.source, destination: item.destination, permanent: true }))
  : [];
const seen = new Set(redirects.map((item) => item.source));

const topLevel = [
  ['/stock/', '/'],
  ['/stock/glossary/', '/glossary/'],
  ['/stock/glossary/term/:id/', '/glossary/term/:id/'],
  ['/stock/glossary/:category/', '/glossary/:category/'],
  ['/stock/graph/', '/mindmap/'],
  ['/stock/graph/:path*', '/mindmap/'],
  ['/stock/practice/', '/study/'],
  ['/stock/exam/', '/study/'],
  ['/stock/plan/', '/study/'],
  ['/stock/progress/', '/study/'],
  ['/stock/ask/', '/about/'],
  ['/stock/tools/', '/tools/'],
];
for (const [source, destination] of topLevel) {
  if (!seen.has(source)) {
    seen.add(source);
    redirects.push({ source, destination, permanent: true });
  }
}

fs.writeFileSync(path.join(root, 'data/redirects.json'), JSON.stringify(redirects, null, 2), 'utf8');
console.log(`redirects: ${redirects.length}`);
