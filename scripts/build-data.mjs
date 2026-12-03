import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const quiz = JSON.parse(fs.readFileSync(path.join(root, 'data/catalog/quiz.json'), 'utf8'));
const terms = JSON.parse(fs.readFileSync(path.join(root, 'data/catalog/terms.json'), 'utf8'));
const curriculum = JSON.parse(fs.readFileSync(path.join(root, 'planning/curriculum.json'), 'utf8'));

const termByName = new Map(terms.map((term) => [term.t, term]));
const stageNames = {
  1: '看见市场',
  2: '读懂市场',
  3: '分析市场',
  4: '构建系统',
  5: '进阶专题',
  6: '实战整合',
};
const chapterByLegacyRef = new Map();
for (const chapter of curriculum.chapters) {
  for (const ref of chapter.legacyRefs ?? []) {
    if (!chapterByLegacyRef.has(ref)) chapterByLegacyRef.set(ref, chapter);
  }
}

function sourceFor(question) {
  if (question.kind === 'term') {
    const term = termByName.get(question.term);
    return term ? `/glossary/term/${term.i}/` : '/glossary/';
  }
  const chapter = chapterByLegacyRef.get(Number(question.chapterNo));
  if (chapter) return `/learn/s${chapter.stage}/${chapter.slug}/`;
  return '/learn/';
}

const questions = quiz.questions.map((question) => {
  const chapter = chapterByLegacyRef.get(Number(question.chapterNo));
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
    category: question.category ?? '',
    categoryName: chapter ? `第${stage}阶 · ${stageNames[stage] ?? ''}` : question.categoryName ?? '',
    groupKey: question.groupKey ?? '',
    stage,
    chapterNo: question.chapterNo,
    sectionId: question.sectionId,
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
