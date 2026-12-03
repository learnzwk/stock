import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import { DocsPageFrame } from '@/components/docs/DocsPageFrame';
import { LearningAtlas } from '@/components/mindmap/LearningAtlas';
import { toAtlasChapter } from '@/lib/atlas';
import { allChapters, getChapterByCode, stageLabel } from '@/lib/curriculum';

export const dynamicParams = false;

export function generateStaticParams() {
  return allChapters.map((chapter) => ({ chapter: chapter.code }));
}

export async function generateMetadata({ params }: { params: Promise<{ chapter: string }> }): Promise<Metadata> {
  const { chapter } = await params;
  const data = getChapterByCode(chapter);
  return { title: `${data?.title ?? '章'} · 章级地图`, description: data ? `${data.sectionCount} 节，按固定顺序排列` : undefined };
}

export default async function ChapterMindmapPage({ params }: { params: Promise<{ chapter: string }> }) {
  const { chapter } = await params;
  const data = getChapterByCode(chapter);
  if (!data) return null;
  const atlas = toAtlasChapter(data);

  return (
    <DocsPageFrame chapter={data}>
    <DocsPage
      full
      toc={[]}
      breadcrumb={{ enabled: false }}
      footer={{ enabled: false }}
      tableOfContent={{ enabled: false }}
      tableOfContentPopover={{ enabled: false }}
      className="fd-atlas-page"
    >
      <div className="fd-lesson-crumbs">
        <Breadcrumbs
          items={[
            { label: '首页', href: '/' },
            { label: '学习地图', href: '/mindmap/' },
            { label: data.code },
          ]}
        />
      </div>
      <DocsTitle>{data.title} · 章级地图</DocsTitle>
      <DocsDescription>
        {stageLabel(data.stage)} · {data.collegeTitle} · {data.sectionCount} 节。沿路径查看每一节，点节点进入学习。
      </DocsDescription>
      <DocsBody>
        <LearningAtlas mode="chapter" focusChapter={atlas} />
      </DocsBody>
    </DocsPage>
    </DocsPageFrame>
  );
}

