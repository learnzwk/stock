import type { Metadata } from 'next';
import { LessonPage } from '@/components/docs/LessonPage';
import { DocsPageFrame } from '@/components/docs/DocsPageFrame';
import { getSectionContent } from '@/lib/content';
import {
  allChapters,
  getChapterByRoute,
  getChapterConcepts,
  getPrevNext,
} from '@/lib/curriculum';

export const dynamicParams = false;

export function generateStaticParams() {
  return allChapters.flatMap((chapter) =>
    chapter.sections.map((section) => ({
      stage: `s${chapter.stage}`,
      chapter: chapter.slug,
      section: section.slug,
    })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ stage: string; chapter: string; section: string }>;
}): Promise<Metadata> {
  const { stage, chapter, section } = await params;
  const data = getChapterByRoute(stage, chapter);
  const current = data?.sections.find((item) => item.slug === section);
  const content = data && current ? await getSectionContent(data.code, current.slug) : undefined;
  return {
    title: current?.title ?? '小节',
    description: content?.data.description ?? current?.purpose,
  };
}

export default async function SectionPage({
  params,
}: {
  params: Promise<{ stage: string; chapter: string; section: string }>;
}) {
  const { stage, chapter, section } = await params;
  const data = getChapterByRoute(stage, chapter);
  const current = data?.sections.find((item) => item.slug === section);
  if (!data || !current) return null;

  const content = await getSectionContent(data.code, current.slug);
  if (!content) return null;

  const nav = getPrevNext(data, current);

  return (
    <DocsPageFrame chapter={data}>
      <LessonPage
        chapter={data}
        current={current}
        html={content.html}
        toc={content.toc}
        description={content.data.description}
        concepts={getChapterConcepts(data.code)}
        prev={nav.prev}
        next={nav.next}
      />
    </DocsPageFrame>
  );
}
