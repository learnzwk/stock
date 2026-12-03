import type * as PageTree from 'fumadocs-core/page-tree';
import { STAGES, chapterHref, getStageChapters, stageHref } from '@/lib/curriculum';

const RESOURCE_LINKS: PageTree.Item[] = [
  { type: 'page', name: '实验室', url: '/labs/' },
  { type: 'page', name: '案例库', url: '/cases/' },
  { type: 'page', name: '项目', url: '/projects/' },
  { type: 'page', name: '术语表', url: '/glossary/' },
  { type: 'page', name: '学习中心', url: '/study/' },
  { type: 'page', name: '工具', url: '/tools/' },
  { type: 'page', name: '关于', url: '/about/' },
];

const stageFolders: PageTree.Folder[] = STAGES.map((stage) => ({
  type: 'folder',
  name: `${stage.short} ${stage.name}`,
  description: stage.goal,
  index: {
    type: 'page',
    name: '阶段总览',
    url: stageHref(stage.no),
  },
  children: getStageChapters(stage.no).map((chapter) => ({
    type: 'page',
    name: `${chapter.code} ${chapter.title}`,
    description: chapter.collegeTitle,
    url: chapterHref(chapter),
  })),
}));

export const docsTree: PageTree.Root = {
  name: '股票六阶',
  description: '10 学院 · 100 章 · 1,000 节',
  children: [
    { type: 'page', name: '学习地图', url: '/mindmap/' },
    { type: 'page', name: '课程矩阵', url: '/learn/' },
    { type: 'separator', name: '六阶课程' },
    ...stageFolders,
    { type: 'separator', name: '学习资源' },
    ...RESOURCE_LINKS,
  ],
};
