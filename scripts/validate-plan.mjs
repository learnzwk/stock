#!/usr/bin/env node
/**
 * 课程源数据校验器。
 *
 * 只校验 planning/curriculum.json 与 planning/concepts.json 的结构完整性。
 * 运行： node scripts/validate-plan.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PLANNING = path.join(ROOT, 'planning');
const failures = [];

const EXPECTED_STAGES = [12, 16, 18, 18, 20, 16];
const EXPECTED_ROLES = [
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
const EXPECTED_CATEGORIES = [
  'market-rules',
  'financial-math',
  'accounting',
  'company-valuation',
  'technical-analysis',
  'capital-sentiment',
  'fixed-income-derivatives',
  'macro-cycle',
  'system-risk-psychology',
  'quant-research-capstone',
];

const readJson = (file) => JSON.parse(fs.readFileSync(path.join(PLANNING, file), 'utf8'));
const check = (condition, message) => {
  if (!condition) failures.push(message);
};

const curriculum = readJson('curriculum.json');
const concepts = readJson('concepts.json');

check(curriculum.totals.colleges === 10, `colleges: expected 10, got ${curriculum.totals.colleges}`);
check(curriculum.totals.chapters === 100, `chapters: expected 100, got ${curriculum.totals.chapters}`);
check(curriculum.totals.sections === 1000, `sections: expected 1000, got ${curriculum.totals.sections}`);
check(curriculum.colleges.length === 10, `college records: expected 10, got ${curriculum.colleges.length}`);
check(curriculum.chapters.length === 100, `chapter records: expected 100, got ${curriculum.chapters.length}`);
check(curriculum.stageSummary.length === 6, `stage summary: expected 6, got ${curriculum.stageSummary.length}`);

for (const stage of curriculum.stageSummary) {
  check(stage.chapters === EXPECTED_STAGES[stage.stage - 1], `stage ${stage.stage} chapters: expected ${EXPECTED_STAGES[stage.stage - 1]}, got ${stage.chapters}`);
  check(stage.sections === stage.chapters * 10, `stage ${stage.stage} sections: expected ${stage.chapters * 10}, got ${stage.sections}`);
}

const sectionIds = new Set();
const sectionUrls = new Set();
const chapterCodes = new Set();
const chapterUrls = new Set();
const roleCounts = Object.fromEntries(EXPECTED_ROLES.map((role) => [role, 0]));

for (const chapter of curriculum.chapters) {
  check(!chapterCodes.has(chapter.code), `duplicate chapter code ${chapter.code}`);
  chapterCodes.add(chapter.code);
  check(!chapterUrls.has(chapter.url), `duplicate chapter url ${chapter.url}`);
  chapterUrls.add(chapter.url);
  check(chapter.sections.length === 10, `${chapter.code} sections: expected 10, got ${chapter.sections.length}`);
  check(chapter.minutes > 0, `${chapter.code} minutes must be > 0`);
  check(chapter.stage >= 1 && chapter.stage <= 6, `${chapter.code} invalid stage ${chapter.stage}`);
  check(chapter.collegeId, `${chapter.code} missing collegeId`);

  let minutes = 0;
  const roles = new Set();
  for (const section of chapter.sections) {
    minutes += section.minutes;
    roles.add(section.role);
    roleCounts[section.role] += 1;
    check(!sectionIds.has(section.sectionId), `duplicate section id ${section.sectionId}`);
    sectionIds.add(section.sectionId);
    check(!sectionUrls.has(section.url), `duplicate section url ${section.url}`);
    sectionUrls.add(section.url);
    check(section.chapterCode === chapter.code, `${section.sectionId} chapterCode mismatch`);
    check(section.stage === chapter.stage, `${section.sectionId} stage mismatch`);
    check(/^\/learn\/s[1-6]\/[a-z0-9-]+\/[a-z0-9-]+\/$/.test(section.url), `${section.sectionId} invalid url ${section.url}`);
  }
  check(roles.size === 10, `${chapter.code} unique roles: expected 10, got ${roles.size}`);
  for (const role of EXPECTED_ROLES) check(roles.has(role), `${chapter.code} missing role ${role}`);
  check(minutes === chapter.minutes, `${chapter.code} minutes ${chapter.minutes} != ${minutes}`);
}

for (const role of EXPECTED_ROLES) check(roleCounts[role] === 100, `role ${role}: expected 100 sections, got ${roleCounts[role]}`);
check(sectionIds.size === 1000, `unique section ids: expected 1000, got ${sectionIds.size}`);
check(sectionUrls.size === 1000, `unique section urls: expected 1000, got ${sectionUrls.size}`);
check(chapterCodes.size === 100, `unique chapter codes: expected 100, got ${chapterCodes.size}`);

const conceptIds = new Set();
const conceptNames = new Set();
const allConceptIds = new Set(concepts.concepts.map((concept) => concept.id));
const categories = new Set();
const conceptByChapter = new Map();
let anchors = 0;
let candidates = 0;

check(concepts.concepts.length === 300, `concepts: expected 300, got ${concepts.concepts.length}`);
for (const concept of concepts.concepts) {
  check(!conceptIds.has(concept.id), `duplicate concept id ${concept.id}`);
  conceptIds.add(concept.id);
  check(!conceptNames.has(concept.name), `duplicate concept name ${concept.name}`);
  conceptNames.add(concept.name);
  categories.add(concept.category);
  check(EXPECTED_CATEGORIES.includes(concept.category), `${concept.id} invalid category ${concept.category}`);
  check(chapterCodes.has(concept.homeChapter), `${concept.id} unknown homeChapter ${concept.homeChapter}`);
  check(typeof concept.definition === 'string' && concept.definition.length >= 10, `${concept.id} definition too short`);
  check(concept.progression && concept.progression.seed && concept.progression.formal && concept.progression.apply && concept.progression.integrate, `${concept.id} incomplete progression`);

  if (concept.status === 'anchor') anchors += 1;
  if (concept.status === 'candidate') candidates += 1;

  for (const [key, ref] of Object.entries(concept.progression)) {
    check(['seed', 'formal', 'apply', 'integrate'].includes(key), `${concept.id} invalid progression key ${key}`);
    const target = curriculum.chapters.find((chapter) => chapter.code === ref.chapter);
    check(Boolean(target), `${concept.id} progression ${key} unknown chapter ${ref.chapter}`);
    if (target) check(target.sections.some((section) => section.role === ref.section), `${concept.id} progression ${key} unknown section ${ref.section}`);
  }

  for (const prerequisite of concept.prerequisites ?? []) {
    check(prerequisite !== concept.id, `${concept.id} self prerequisite`);
    check(allConceptIds.has(prerequisite), `${concept.id} unknown prerequisite ${prerequisite}`);
  }

  if (!conceptByChapter.has(concept.homeChapter)) conceptByChapter.set(concept.homeChapter, []);
  conceptByChapter.get(concept.homeChapter).push(concept);
}

check(anchors === 100, `anchors: expected 100, got ${anchors}`);
check(candidates === 200, `candidates: expected 200, got ${candidates}`);
check(categories.size === EXPECTED_CATEGORIES.length, `categories: expected ${EXPECTED_CATEGORIES.length}, got ${categories.size}`);
check(conceptIds.size === 300, `unique concept ids: expected 300, got ${conceptIds.size}`);
check(conceptNames.size === 300, `unique concept names: expected 300, got ${conceptNames.size}`);
for (const chapter of curriculum.chapters) {
  check((conceptByChapter.get(chapter.code) ?? []).length === 3, `${chapter.code} concepts: expected 3`);
}

const labCustom = readJson('lab-customizations.json');
const labCustomCodes = new Set();
check(labCustom.labs.length === 30, `custom labs: expected 30, got ${labCustom.labs.length}`);
for (const lab of labCustom.labs) {
  check(!labCustomCodes.has(lab.chapterCode), `duplicate custom lab ${lab.chapterCode}`);
  labCustomCodes.add(lab.chapterCode);
  check(chapterCodes.has(lab.chapterCode), `custom lab unknown chapter ${lab.chapterCode}`);
  check(Boolean(lab.focus && lab.artifact && lab.question && lab.hardPart), `custom lab ${lab.chapterCode} missing copy`);
  check(Array.isArray(lab.stepHints) && lab.stepHints.length === 5, `custom lab ${lab.chapterCode} stepHints: expected 5`);
  check(Array.isArray(lab.checks) && lab.checks.length === 5, `custom lab ${lab.chapterCode} checks: expected 5`);
}
check(labCustomCodes.size === 30, `unique custom labs: expected 30, got ${labCustomCodes.size}`);

if (failures.length) {
  console.log(`FAIL: ${failures.length} issue(s)`);
  for (const failure of failures.slice(0, 40)) console.log(`- ${failure}`);
  if (failures.length > 40) console.log(`... ${failures.length - 40} more`);
  process.exitCode = 1;
} else {
  console.log(JSON.stringify({
    colleges: curriculum.colleges.length,
    chapters: curriculum.chapters.length,
    sections: sectionIds.size,
    minutes: curriculum.totals.minutes,
    concepts: concepts.concepts.length,
    anchors,
    candidates,
    customLabs: labCustom.labs.length,
  }, null, 2));
  console.log('PASS');
}
