import termsData from '@/data/catalog/terms.json';
import glossaryMetaData from '@/data/catalog/glossary-meta.json';
import conceptsData from '@/planning/concepts.json';
import type { Concept, LegacyTerm } from '@/lib/types';
import { allColleges, getCollegeMeta } from '@/lib/curriculum';

export const legacyTerms = termsData as LegacyTerm[];
export const legacyGlossaryMeta = glossaryMetaData as {
  counts: Record<string, number>;
  cats: Array<{ key: string; name: string; desc: string; count: number }>;
  core: Array<{ i: number; t: string }>;
};
export const concepts = conceptsData.concepts as Concept[];

export interface GlossaryCategory {
  key: string;
  name: string;
  desc: string;
  count: number;
  conceptCount: number;
  color: string;
}

const conceptCountByCategory = new Map<string, number>();
for (const concept of concepts) {
  conceptCountByCategory.set(concept.category, (conceptCountByCategory.get(concept.category) ?? 0) + 1);
}

const legacyCountByCategory = new Map<string, number>();
for (const term of legacyTerms) {
  legacyCountByCategory.set(term.cat, (legacyCountByCategory.get(term.cat) ?? 0) + 1);
}

export const glossaryCategories: GlossaryCategory[] = allColleges
  .map((college) => {
    const meta = getCollegeMeta(college.id);
    return {
      key: college.id,
      name: college.title,
      desc: meta.desc,
      color: meta.color,
      count: legacyCountByCategory.get(college.id) ?? 0,
      conceptCount: conceptCountByCategory.get(college.id) ?? 0,
    };
  })
  .filter((category) => category.count > 0 || category.conceptCount > 0)
  .sort((a, b) => b.count + b.conceptCount - (a.count + a.conceptCount));

export function getGlossaryCategory(key: string): GlossaryCategory | undefined {
  return glossaryCategories.find((category) => category.key === key);
}

export function termsByCategory(key: string): LegacyTerm[] {
  return legacyTerms.filter((term) => term.cat === key);
}

export function conceptsByCategory(key: string): Concept[] {
  return concepts.filter((concept) => concept.category === key);
}

export function termHref(term: LegacyTerm): string {
  return `/glossary/term/${term.i}/`;
}

export function conceptHref(concept: Concept): string {
  return `/glossary/concept/${concept.id}/`;
}

export const termCount = legacyTerms.length;
export const conceptCount = concepts.length;
export const coreTermCount = legacyTerms.filter((term) => term.core).length;
export const glossaryCount = termCount + conceptCount;
