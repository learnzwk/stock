import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const curriculum = JSON.parse(fs.readFileSync(path.join(root, 'planning/curriculum.json'), 'utf8'));
const conceptsData = JSON.parse(fs.readFileSync(path.join(root, 'planning/concepts.json'), 'utf8'));
const profiles = JSON.parse(fs.readFileSync(path.join(root, 'planning/content-profiles.json'), 'utf8'));
const contentDir = path.join(root, 'content/chapters');
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const quizDoc = readJson('public/data/quiz.json');
const termsDoc = readJson('data/catalog/terms.json');

const issues = [];
const checks = {
  chapters: 0,
  sections: 0,
  mechanismTables: 0,
  formulaMatched: 0,
  formulaOmitted: 0,
  conceptDefinitions: 0,
};

function read(code, slug) {
  return fs.readFileSync(path.join(contentDir, code, `${slug}.mdx`), 'utf8');
}

function add(level, code, file, message) {
  issues.push({ level, code, file, message });
}

function expectedRows(chapter) {
  const chapterProfile = profiles.chapterFlows?.[chapter.code];
  if (Array.isArray(chapterProfile)) return chapterProfile;
  if (typeof chapterProfile === 'string' && chapterProfile.startsWith('college:')) {
    return profiles.collegeFlows[chapterProfile.slice('college:'.length)]?.flow || [];
  }
  return profiles.collegeFlows[chapter.collegeId]?.flow || [];
}

for (const chapter of curriculum.chapters) {
  checks.chapters += 1;
  const chapterDir = path.join(contentDir, chapter.code);
  if (!fs.existsSync(chapterDir)) {
    add('P0', chapter.code, chapter.code, '章节目录不存在');
    continue;
  }

  for (const section of chapter.sections) {
    const file = `${chapter.code}/${section.slug}.mdx`;
    const target = path.join(chapterDir, `${section.slug}.mdx`);
    if (!fs.existsSync(target)) {
      add('P0', chapter.code, file, '节文件不存在');
      continue;
    }
    checks.sections += 1;
    const md = fs.readFileSync(target, 'utf8');

    if (section.role === 'mechanism') {
      checks.mechanismTables += 1;
      if (!md.includes('| 环节 | 主要参与方 | 输入 | 输出 | 可能卡住的地方 |')) {
        add('P0', chapter.code, file, '机制表头缺失或仍是旧表头');
      }
      const rows = expectedRows(chapter);
      if (!rows.length) {
        add('P0', chapter.code, file, '缺少领域流程画像');
      } else {
        for (const row of rows) {
          const expected = `| ${row.step} | ${row.who} | ${row.input} | ${row.output} | ${row.failure} |`;
          if (!md.includes(expected)) {
            add('P0', chapter.code, file, `机制表行与画像不一致：${row.step}`);
          }
        }
      }
      if (chapter.collegeId !== 'market-rules') {
        for (const forbidden of ['| 订单申报 | 交易所 |', '| 撮合成交 | 券商 |', '| 清算交收 | 托管机构 |', '| 形成高低点 | 买方 |', '| 报表列示 | 审计师 |']) {
          if (md.includes(forbidden)) add('P0', chapter.code, file, `非市场章节出现交易流程误植：${forbidden}`);
        }
        if (md.includes('监管要合规，券商要控制风险')) {
          add('P0', chapter.code, file, '机制段落仍使用交易场景的角色约束');
        }
      }
      if (md.includes('订单、资金和预期') || md.includes('可交易指令') || md.includes('成交价和成交量')) {
        if (chapter.collegeId !== 'market-rules') add('P1', chapter.code, file, '机制表仍含交易场景输入输出');
      }
    }

    if (section.role === 'formula') {
      const formula = profiles.formulas?.[chapter.code];
      if (formula) {
        checks.formulaMatched += 1;
        if (!md.includes(`**${formula[0]}**`) || !md.includes(formula[1])) {
          add('P0', chapter.code, file, `公式与章节映射不一致：${formula[0]}`);
        }
        if (md.includes('## 口径表')) add('P2', chapter.code, file, '公式节仍使用旧口径表');
      } else {
        checks.formulaOmitted += 1;
        if (!md.includes('这一章不强行套公式')) {
          add('P0', chapter.code, file, '无可靠公式却仍强行给出公式');
        }
      }
    }

    if (section.role === 'decision') {
      if (md.includes('盘前、盘中或盘后')) add('P1', chapter.code, file, '决策清单仍绑定交易时段');
      if (md.includes('买、卖、等待、加仓、减仓')) add('P1', chapter.code, file, '决策清单仍绑定买卖动作');
    }
  }
}

for (const concept of conceptsData.concepts) {
  checks.conceptDefinitions += 1;
  if (!concept.definition || concept.definition.length < 6) {
    add('P1', concept.homeChapter || '-', 'planning/concepts.json', `概念定义过短或缺失：${concept.name}`);
  }
}

const conceptExpectations = [
  { name: '订单类型', includes: '通过券商' },
  { name: 'VaR', notIncludes: '最大预期损失' },
  { name: '信贷脉冲', includes: '变化' },
  { name: '仓位', includes: '组合资金' },
  { name: '偏斜', includes: '行权价' },
  { name: '印花税', includes: '股票' },
];

for (const rule of conceptExpectations) {
  const concept = conceptsData.concepts.find((item) => item.name === rule.name);
  if (!concept) {
    add('P1', '-', 'planning/concepts.json', `缺少概念：${rule.name}`);
    continue;
  }
  if (rule.includes && !concept.definition.includes(rule.includes)) {
    add('P1', concept.homeChapter, 'planning/concepts.json', `概念定义缺少关键限定：${rule.name}`);
  }
  if (rule.notIncludes && concept.definition.includes(rule.notIncludes)) {
    add('P1', concept.homeChapter, 'planning/concepts.json', `概念定义仍含错误表述：${rule.name}`);
  }
}

const sectionPurposes = new Set(curriculum.chapters.flatMap((chapter) => chapter.sections.map((section) => section.purpose)));
checks.sectionPurposes = sectionPurposes.size;
checks.quizQuestions = quizDoc.questions.length;
checks.quizChapters = new Set(quizDoc.questions.map((question) => question.chapterCode).filter(Boolean)).size;
checks.termCategories = new Set(termsDoc.map((term) => term.cat)).size;
checks.conceptsWithAssessment = conceptsData.concepts.filter((concept) => Array.isArray(concept.assessment) && concept.assessment.length > 0).length;
checks.noFormulaGuidedClean = curriculum.chapters
  .filter((chapter) => !profiles.formulas?.[chapter.code])
  .every((chapter) => !read(chapter.code, 'guided-practice').includes('套用本章公式'));
checks.lastSectionTailClean = !read('C10.10', 'evidence').includes('下一节会沿着') && !read('C10.10', 'evidence').includes('再进入下一章');

if (checks.sectionPurposes !== curriculum.chapters.reduce((sum, chapter) => sum + chapter.sections.length, 0)) {
  add('P1', '-', 'planning/curriculum.json', '节 purpose 存在重复');
}
if (checks.quizChapters !== curriculum.chapters.length) {
  add('P1', '-', 'public/data/quiz.json', `题库只覆盖 ${checks.quizChapters}/${curriculum.chapters.length} 章`);
}
if (checks.termCategories !== 10) {
  add('P1', '-', 'data/catalog/terms.json', `术语分类应为 10 类，实际 ${checks.termCategories} 类`);
}
if (checks.conceptsWithAssessment !== conceptsData.concepts.length) {
  add('P1', '-', 'planning/concepts.json', '存在没有题库关联的概念');
}
if (!checks.noFormulaGuidedClean) {
  add('P0', '-', 'content/chapters', '无公式章仍要求套用本章公式');
}
if (!checks.lastSectionTailClean) {
  add('P1', 'C10.10', 'content/chapters/C10.10/evidence.mdx', '最后一节仍指向下一章');
}
for (const stale of ['data/catalog/structure.json', 'data/catalog/study-knowledge.json', 'data/catalog/study-manifest.json', 'planning/concept-definitions.json']) {
  if (fs.existsSync(path.join(root, stale))) add('P2', '-', stale, '旧站数据仍存在');
}

const byLevel = issues.reduce((acc, item) => {
  acc[item.level] = (acc[item.level] || 0) + 1;
  return acc;
}, {});

const report = {
  generatedAt: new Date().toISOString(),
  checks,
  issueCount: issues.length,
  byLevel,
  issues,
};

fs.writeFileSync(path.join(root, 'content/knowledge-audit.json'), JSON.stringify(report, null, 2), 'utf8');

console.log(JSON.stringify({ checks, issueCount: issues.length, byLevel }, null, 2));
if (issues.length) {
  for (const item of issues.slice(0, 40)) console.error(`[${item.level}] ${item.file}: ${item.message}`);
  process.exitCode = 1;
}
