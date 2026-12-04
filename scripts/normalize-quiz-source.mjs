import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const quizPath = path.join(root, 'data/catalog/quiz.json');
const quiz = JSON.parse(fs.readFileSync(quizPath, 'utf8'));
const terms = JSON.parse(fs.readFileSync(path.join(root, 'data/catalog/terms.json'), 'utf8'));
const curriculum = JSON.parse(fs.readFileSync(path.join(root, 'planning/curriculum.json'), 'utf8'));
const legacyMap = JSON.parse(fs.readFileSync(path.join(root, 'data/catalog/legacy-chapter-map.json'), 'utf8'));

const termByName = new Map(terms.map((term) => [term.t, term]));
const chapterByCode = new Map(curriculum.chapters.map((chapter) => [chapter.code, chapter]));
const chapterByLegacy = new Map(Object.entries(legacyMap).map(([no, code]) => [Number(no), chapterByCode.get(code)]));

function sectionFor(question, chapter) {
  if (!chapter) return undefined;
  if (typeof question.sectionId === 'string' && question.sectionId.startsWith('C')) {
    return chapter.sections.find((section) => section.sectionId === question.sectionId);
  }
  const match = String(question.sectionId ?? '').match(/chapter\/\d+\/\d+-(\d+)/);
  if (!match) return undefined;
  return chapter.sections.find((section) => section.order === Number(match[1]));
}

const normalized = quiz.questions.map((question) => {
  const chapter = question.chapterCode
    ? chapterByCode.get(question.chapterCode)
    : chapterByLegacy.get(Number(question.chapterNo));
  const term = question.kind === 'term' ? termByName.get(question.term) : undefined;
  if (term) {
    return {
      ...question,
      category: term.cat,
      categoryName: term.catName,
      groupKey: term.cat,
      source: `/glossary/term/${term.i}/`,
    };
  }
  if (!chapter) return question;
  const section = sectionFor(question, chapter);
  return {
    ...question,
    category: chapter.collegeId,
    categoryName: chapter.collegeTitle,
    groupKey: chapter.collegeId,
    stage: chapter.stage,
    chapterNo: chapter.no,
    chapterCode: chapter.code,
    chapterTitle: chapter.title,
    sectionId: section?.sectionId ?? question.sectionId,
    source: section
      ? `/learn/s${chapter.stage}/${chapter.slug}/${section.slug}/`
      : `/learn/s${chapter.stage}/${chapter.slug}/`,
  };
});

quiz.questions = normalized;
fs.writeFileSync(quizPath, `${JSON.stringify(quiz, null, 2)}\n`);
console.log(`normalized ${normalized.length} quiz questions`);
