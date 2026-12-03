import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

export interface SectionContent {
  content: string;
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

const contentRoot = path.join(process.cwd(), 'content', 'chapters');

export function getSectionContent(chapterCode: string, slug: string): SectionContent | undefined {
  const filePath = path.join(contentRoot, chapterCode, `${slug}.mdx`);
  if (!fs.existsSync(filePath)) return undefined;
  const raw = fs.readFileSync(filePath, 'utf8');
  const parsed = matter(raw);
  return {
    content: parsed.content,
    data: parsed.data as SectionContent['data'],
  };
}

export function getContentPath(chapterCode: string, slug: string): string {
  return path.join(contentRoot, chapterCode, `${slug}.mdx`);
}
