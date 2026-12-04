import fs from 'node:fs';

const root = process.cwd();
const quizPath = `${root}/data/catalog/quiz.json`;
const curriculum = JSON.parse(fs.readFileSync(`${root}/planning/curriculum.json`, 'utf8'));
const conceptsDoc = JSON.parse(fs.readFileSync(`${root}/planning/concepts.json`, 'utf8'));
const quiz = JSON.parse(fs.readFileSync(quizPath, 'utf8'));

function hash(value) {
  let h = 0;
  for (const ch of value) h = (h * 31 + ch.charCodeAt(0)) % 1000003;
  return h;
}

const chapterByCode = new Map(curriculum.chapters.map((chapter) => [chapter.code, chapter]));
const concepts = conceptsDoc.concepts;
const byCollege = new Map();
for (const concept of concepts) {
  const chapter = chapterByCode.get(concept.homeChapter);
  if (!chapter) continue;
  if (!byCollege.has(chapter.collegeId)) byCollege.set(chapter.collegeId, []);
  byCollege.get(chapter.collegeId).push(concept);
}

const generated = [];
for (const concept of concepts) {
  const chapter = chapterByCode.get(concept.homeChapter);
  if (!chapter || !concept.definition) continue;
  const sectionSlug = concept.progression?.formal?.section ?? 'concept';
  const section = chapter.sections.find((item) => item.slug === sectionSlug) ?? chapter.sections[1] ?? chapter.sections[0];
  const pool = (byCollege.get(chapter.collegeId) ?? concepts).filter((item) => item.id !== concept.id && item.definition);
  const seed = hash(concept.id);
  const distractors = [pool[seed % pool.length], pool[(seed + 7) % pool.length], pool[(seed + 13) % pool.length]]
    .filter((item, index, list) => item && item.id !== concept.id && list.findIndex((x) => x?.id === item.id) === index)
    .map((item) => item.definition);
  const correctIndex = hash(concept.id + ':answer') % 4;
  const options = [];
  let d = 0;
  for (let i = 0; i < 4; i++) {
    if (i === correctIndex) options.push(concept.definition);
    else options.push(distractors[d++] ?? '以上都不准确。');
  }
  generated.push({
    id: `q-concept-${concept.id}`,
    kind: 'section',
    type: 'definition',
    prompt: `“${concept.name}”最接近下面哪个定义？`,
    options,
    answer: correctIndex,
    explanation: `核心：${concept.definition}`,
    term: concept.name,
    category: chapter.collegeId,
    categoryName: chapter.collegeTitle,
    groupKey: chapter.collegeId,
    stage: chapter.stage,
    chapterNo: chapter.no,
    chapterCode: chapter.code,
    chapterTitle: chapter.title,
    sectionId: section?.sectionId ?? '',
    source: `/learn/s${chapter.stage}/${chapter.slug}/${section?.slug ?? 'concept'}/`,
  });
}

const oldQuestions = quiz.questions.filter((item) => !item.id.startsWith('q-concept-'));
quiz.questions = [...oldQuestions, ...generated];
fs.writeFileSync(quizPath, JSON.stringify(quiz, null, 2) + '\n');
console.log(JSON.stringify({ old: oldQuestions.length, generated: generated.length, total: quiz.questions.length }, null, 2));
