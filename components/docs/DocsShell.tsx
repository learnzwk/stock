'use client';

import { useMemo } from 'react';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { usePathname } from 'fumadocs-core/framework';
import type * as PageTree from 'fumadocs-core/page-tree';

const brand = (
  <span className="fd-brand-lockup">
    <span className="fd-brand-mark">六</span>
    <span>
      股票六阶
      <small>docs · 10 学院 / 100 章</small>
    </span>
  </span>
);

function stageFromPath(pathname: string): number | null {
  const direct = pathname.match(/^\/(?:learn|stage|mindmap\/stage)\/s(\d+)/);
  if (direct) return Number(direct[1]);
  const chapterMap = pathname.match(/^\/mindmap\/chapter\/C(\d+)\./);
  if (chapterMap) return Number(chapterMap[1]);
  return null;
}

function withOpenStage(tree: PageTree.Root, stage: number | null): PageTree.Root {
  if (!stage) return tree;
  return {
    ...tree,
    children: tree.children.map((node) => {
      if (node.type !== 'folder' || node.index?.type !== 'page') return node;
      return node.index.url === `/stage/s${stage}/` ? { ...node, defaultOpen: true } : node;
    }),
  };
}

export function DocsShell({ tree, children }: { tree: PageTree.Root; children: React.ReactNode }) {
  const pathname = usePathname();
  const currentStage = stageFromPath(pathname);
  const openTree = useMemo(() => withOpenStage(tree, currentStage), [tree, currentStage]);

  return (
    <DocsLayout
      tree={openTree}
      nav={{ title: brand, url: '/' }}
      sidebar={{ prefetch: false, defaultOpenLevel: 0 }}
      searchToggle={{ enabled: false }}
      links={[
        { type: 'main', text: '搜索', url: '/search/' },
      ]}
      tabs={false}
    >
      {children}
    </DocsLayout>
  );
}
