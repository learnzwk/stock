import sectionContentData from '@/data/catalog/section-content.json';

export interface SectionContent {
  html: string;
  data: {
    title?: string;
    description?: string;
    chapterCode?: string;
    sectionId?: string;
    sectionRole?: string;
    sectionRoleLabel?: string;
    stage?: number;
    order?: number;
    minutes?: number;
    status?: string;
    concepts?: string[];
  };
}

type SectionContentEntry = {
  html: string;
  title: string;
  description: string;
  sectionId: string;
};

const sections = (sectionContentData as unknown as { sections: Record<string, SectionContentEntry> }).sections;

export function getSectionContent(chapterCode: string, slug: string): SectionContent | undefined {
  const entry = sections[`${chapterCode}/${slug}`];
  if (!entry) return undefined;
  return {
    html: entry.html,
    data: {
      title: entry.title,
      description: entry.description,
      chapterCode,
      sectionId: entry.sectionId,
    },
  };
}

export function getContentPath(chapterCode: string, slug: string): string {
  return `content/chapters/${chapterCode}/${slug}.mdx`;
}
