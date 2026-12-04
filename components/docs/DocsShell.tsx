'use client';

import { useMemo } from 'react';
import { DocsLayout } from 'fumadocs-ui/layouts/docs';
import { usePathname } from 'fumadocs-core/framework';
import type * as PageTree from 'fumadocs-core/page-tree';
import { getChapterByCode } from '@/lib/curriculum';

const brand = (
  <span className="fd-brand-lockup">
    <span className="fd-brand-mark">六</span>
    <span>
      股票六阶
      <small>docs · 10 学院 / 100 章</small>
    </span>
  </span>
);

export type ActiveChapterNav = {
  name: string;
  url: string;
  description?: string;
  sections: Array<{ name: string; url: string; description?: string }>;
};

function stageFromPath(pathname: string): number | null {
  const direct = pathname.match(/^\/(?:learn|stage|mindmap\/stage)\/s(\d+)/);
  if (direct) return Number(direct[1]);
  const chapterMap = pathname.match(/^\/mindmap\/chapter\/(C\d+\.\d+)/);
  if (chapterMap) return getChapterByCode(chapterMap[1])?.stage ?? null;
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

function withActiveChapter(tree: PageTree.Root, activeChapter?: ActiveChapterNav): PageTree.Root {
  if (!activeChapter) return tree;
  return {
    ...tree,
    children: tree.children.map((node) => {
      if (node.type !== 'folder') return node;
      let matched = false;
      const children = node.children.map((child) => {
        if (child.type !== 'page' || child.url !== activeChapter.url) return child;
        matched = true;
        return {
          type: 'folder',
          name: activeChapter.name,
          description: activeChapter.description,
          index: child,
          defaultOpen: true,
          children: activeChapter.sections.map((section) => ({
            type: 'page',
            name: section.name,
            description: section.description,
            url: section.url,
          })),
        } satisfies PageTree.Folder;
      });
      return matched ? { ...node, children } : node;
    }),
  };
}

export function DocsShell({
  tree,
  activeChapter,
  children,
}: {
  tree: PageTree.Root;
  activeChapter?: ActiveChapterNav;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const currentStage = stageFromPath(pathname);
  const openTree = useMemo(
    () => withActiveChapter(withOpenStage(tree, currentStage), activeChapter),
    [tree, currentStage, activeChapter],
  );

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
