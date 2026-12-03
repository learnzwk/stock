import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import { DocsPageFrame } from '@/components/docs/DocsPageFrame';
import { LearningAtlas } from '@/components/mindmap/LearningAtlas';
import { toAtlasCollege } from '@/lib/atlas';
import { allColleges, getCollege, getCollegeMeta } from '@/lib/curriculum';

export const dynamicParams = false;

export function generateStaticParams() {
  return allColleges.map((college) => ({ college: college.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ college: string }> }): Promise<Metadata> {
  const { college } = await params;
  const data = getCollege(college);
  return { title: `${data?.title ?? '学院'} · 学院地图`, description: data ? getCollegeMeta(data.id).desc : undefined };
}

export default async function CollegeMindmapPage({ params }: { params: Promise<{ college: string }> }) {
  const { college } = await params;
  const data = getCollege(college);
  if (!data) return null;
  const atlas = toAtlasCollege(data.id);
  if (!atlas) return null;

  return (
    <DocsPageFrame>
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
            { label: data.title },
          ]}
        />
      </div>
      <DocsTitle>{data.title} · 学院地图</DocsTitle>
      <DocsDescription>{atlas.desc} 本学院共 {atlas.chapters.length} 章，跨 {new Set(atlas.chapters.map((chapter) => chapter.stage)).size} 个阶段。</DocsDescription>
      <DocsBody>
        <LearningAtlas mode="college" college={atlas} />
      </DocsBody>
    </DocsPage>
    </DocsPageFrame>
  );
}

