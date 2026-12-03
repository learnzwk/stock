import sectionContentData from '@/data/catalog/section-content.json';

export interface TocItem {
  id: string;
  text: string;
  level: number;
}

export interface SectionContent {
  html: string;
  toc: TocItem[];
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

function prepareSectionHtml(html: string): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = [];
  let headingIndex = 0;

  const prepared = html.replace(/<h([2-3])>(.*?)<\/h\1>/g, (_match: string, level: string, inner: string) => {
    headingIndex += 1;
    const id = `section-heading-${headingIndex}`;
    const text = String(inner)
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .trim();
    toc.push({ id, text, level: Number(level) });
    return `<h${level} id="${id}">${inner}</h${level}>`;
  });

  return { html: prepared, toc };
}

export function getSectionContent(chapterCode: string, slug: string): SectionContent | undefined {
  const entry = sections[`${chapterCode}/${slug}`];
  if (!entry) return undefined;
  const prepared = prepareSectionHtml(entry.html);
  return {
    html: prepared.html,
    toc: prepared.toc,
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
