import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import { DocsPageFrame } from '@/components/docs/DocsPageFrame';
import { LearningAtlas } from '@/components/mindmap/LearningAtlas';
import { toAtlasStage } from '@/lib/atlas';
import { STAGES, getStage } from '@/lib/curriculum';

export const dynamicParams = false;

export function generateStaticParams() {
  return STAGES.map((stage) => ({ stage: `s${stage.no}` }));
}

export async function generateMetadata({ params }: { params: Promise<{ stage: string }> }): Promise<Metadata> {
  const { stage } = await params;
  const no = Number(stage.replace('s', ''));
  const meta = getStage(no);
  return { title: `${meta.short} 阶段地图`, description: meta.goal };
}

export default async function StageMindmapPage({ params }: { params: Promise<{ stage: string }> }) {
  const { stage } = await params;
  const no = Number(stage.replace('s', ''));
  const meta = getStage(no);
  const atlas = toAtlasStage(no);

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
            { label: `S${no}` },
          ]}
        />
      </div>
      <DocsTitle>{meta.short} {meta.name} · 阶段地图</DocsTitle>
      <DocsDescription>{meta.goal} 本阶共 {atlas.chapters.length} 章；点章看 10 节，点节直接进入课程。</DocsDescription>
      <DocsBody>
        <LearningAtlas mode="stage" focusStage={atlas} />
      </DocsBody>
    </DocsPage>
    </DocsPageFrame>
  );
}

