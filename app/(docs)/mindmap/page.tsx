import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from 'fumadocs-ui/layouts/docs/page';
import { DocsPageFrame } from '@/components/docs/DocsPageFrame';
import { LearningAtlas } from '@/components/mindmap/LearningAtlas';
import { atlasRoot } from '@/lib/atlas';

export const metadata: Metadata = {
  title: '学习地图',
  description: '股票六阶的四层学习地图：阶段 → 章 → 节。可定位、可看进度、可直接进入课程。',
};

export default function MindmapPage() {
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
        <Breadcrumbs items={[{ label: '首页', href: '/' }, { label: '学习地图' }]} />
      </div>
      <DocsTitle>先看清自己在哪，再决定下一步</DocsTitle>
      <DocsDescription>
        六个阶段、100 章、1,000 节，按层级铺开。点开阶段看章，点开章看 10 节；每完成一节，地图上的进度会同步。
      </DocsDescription>
      <DocsBody>
        <LearningAtlas mode="root" stages={atlasRoot()} />
      </DocsBody>
    </DocsPage>
    </DocsPageFrame>
  );
}

