import type { MetadataRoute } from 'next';
import { allChapters, allColleges, allConcepts, chapterHref, collegeHref, sectionHref, stageHref, STAGES } from '@/lib/curriculum';
import { legacyTerms, termHref, conceptHref, glossaryCategories } from '@/lib/glossary';
import { PROJECTS } from '@/lib/projects';
import { LABS, PRACTICE_CASES, caseHref, labHref } from '@/lib/practice';

const base = 'https://stock.stray.fun';
const lastModified = new Date('2026-12-02');

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/learn/`, lastModified, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${base}/projects/`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/labs/`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/cases/`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/mindmap/`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/glossary/`, lastModified, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/study/`, lastModified, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/tools/`, lastModified, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${base}/search/`, lastModified, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${base}/about/`, lastModified, changeFrequency: 'yearly', priority: 0.4 },
  ];

  for (const stage of STAGES) {
    pages.push({ url: `${base}${stageHref(stage.no)}`, lastModified, changeFrequency: 'monthly', priority: 0.8 });
    pages.push({ url: `${base}/mindmap/stage/s${stage.no}/`, lastModified, changeFrequency: 'monthly', priority: 0.6 });
  }

  for (const college of allColleges) {
    pages.push({ url: `${base}${collegeHref(college)}`, lastModified, changeFrequency: 'monthly', priority: 0.7 });
    pages.push({ url: `${base}/mindmap/college/${college.id}/`, lastModified, changeFrequency: 'monthly', priority: 0.5 });
  }

  for (const chapter of allChapters) {
    pages.push({ url: `${base}${chapterHref(chapter)}`, lastModified, changeFrequency: 'monthly', priority: 0.7 });
    pages.push({ url: `${base}/mindmap/chapter/${chapter.code}/`, lastModified, changeFrequency: 'monthly', priority: 0.4 });
    for (const section of chapter.sections) {
      pages.push({ url: `${base}${sectionHref(chapter, section)}`, lastModified, changeFrequency: 'monthly', priority: 0.6 });
    }
  }

  for (const category of glossaryCategories) {
    pages.push({ url: `${base}/glossary/${category.key}/`, lastModified, changeFrequency: 'monthly', priority: 0.4 });
  }

  for (const project of PROJECTS) {
    pages.push({ url: `${base}/projects/${project.slug}/`, lastModified, changeFrequency: 'yearly', priority: 0.5 });
  }

  for (const term of legacyTerms) {
    pages.push({ url: `${base}${termHref(term)}`, lastModified, changeFrequency: 'yearly', priority: 0.3 });
  }

  for (const concept of allConcepts) {
    pages.push({ url: `${base}${conceptHref(concept)}`, lastModified, changeFrequency: 'yearly', priority: 0.3 });
  }

  for (const lab of LABS) {
    pages.push({ url: `${base}${labHref(lab.chapterCode)}`, lastModified, changeFrequency: 'monthly', priority: 0.6 });
  }

  for (const code of new Set(PRACTICE_CASES.map((item) => item.chapterCode))) {
    pages.push({ url: `${base}/cases/${code}/`, lastModified, changeFrequency: 'monthly', priority: 0.5 });
  }

  for (const item of PRACTICE_CASES) {
    pages.push({ url: `${base}${caseHref(item.chapterCode, item.sequence)}`, lastModified, changeFrequency: 'yearly', priority: 0.4 });
  }

  return pages;
}
