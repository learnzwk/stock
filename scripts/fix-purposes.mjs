import fs from 'node:fs';

const root = 'K:/gp/stock';
const curriculumPath = `${root}/planning/curriculum.json`;
const profiles = JSON.parse(fs.readFileSync(`${root}/planning/content-profiles.json`, 'utf8'));
const curriculum = JSON.parse(fs.readFileSync(curriculumPath, 'utf8'));

const templates = {
  'pre-test': (title) => `用 3 个问题暴露你对「${title}」的先验判断，并写下一个可检验的决策。`,
  concept: (title) => `给出「${title}」的核心定义、边界、同义词与常见误区。`,
  mechanism: (title) => `解释「${title}」的因果链、参与者、关键变量与失败点。`,
  formula: (title, hasFormula) => hasFormula
    ? `给出「${title}」可计算的口径、公式、数据来源与单位。`
    : `这一章不强行套公式：写清「${title}」的口径、变量与反例边界。`,
  'worked-example': (title) => `用一组可复算的数据，把「${title}」完整算一遍。`,
  'guided-practice': (title) => `按步骤完成「${title}」的半独立练习，并对照检查点。`,
  'independent-practice': (title) => `只给目标与验收标准，独立完成「${title}」的一次应用。`,
  case: (title) => `用正例、反例、失败案例各一，检验「${title}」的方法边界。`,
  decision: (title) => `把「${title}」转成一张决策清单或决策树，并写明不适用条件。`,
  evidence: (title) => `提交「${title}」的可核验证据包，并完成一次反方复盘。`,
};

for (const chapter of curriculum.chapters) {
  for (const section of chapter.sections) {
    const template = templates[section.role];
    if (template) section.purpose = template(chapter.title, Boolean(profiles.formulas?.[chapter.code]));
  }
}

fs.writeFileSync(curriculumPath, JSON.stringify(curriculum, null, 2) + '\n');
const purposes = curriculum.chapters.flatMap((chapter) => chapter.sections.map((section) => section.purpose));
console.log(JSON.stringify({ sections: purposes.length, uniquePurposes: new Set(purposes).size }, null, 2));
