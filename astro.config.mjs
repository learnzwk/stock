import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightThemeNova from 'starlight-theme-nova';
import starlightSiteGraph from 'starlight-site-graph';
import react from '@astrojs/react';

const SRC = fileURLToPath(new URL('./src', import.meta.url));
const sidebarPath = new URL('./src/data/sidebar.json', import.meta.url);
const sidebar = fs.existsSync(sidebarPath) ? JSON.parse(fs.readFileSync(sidebarPath, 'utf8')) : [];

export default defineConfig({
  site: 'https://learnzwk.github.io',
  base: '/stock/',
  trailingSlash: 'always',
  integrations: [
    react(),
    starlight({
      title: '股票六阶成长体系',
      description: '从零基础到顶尖交易者的股票训练教程：6 阶 · 52 章 · 335 节 · 433 条术语。',
      defaultLocale: 'root',
      locales: {
        root: { label: '简体中文', lang: 'zh-CN' },
      },
      favicon: '/favicon.svg',
      customCss: ['./src/styles/global.css'],
      lastUpdated: false,
      pagination: true,
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 4 },
      head: [
        { tag: 'meta', attrs: { name: 'theme-color', content: '#f7f6f2', media: '(prefers-color-scheme: light)' } },
        { tag: 'meta', attrs: { name: 'theme-color', content: '#0e1116', media: '(prefers-color-scheme: dark)' } },
        {
          tag: 'script',
          content:
            'window.process={env:{NODE_ENV:"production"}};window.global=window.global||window;',
        },
      ],
      components: {
        PageTitle: './src/components/overrides/PageTitle.astro',
        TwoColumnContent: './src/components/overrides/TwoColumnContent.astro',
        PageSidebar: './src/components/overrides/PageSidebar.astro',
      },
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/learnzwk/stock' }],
      plugins: [
        starlightThemeNova({
          nav: [
            { label: '总览', href: '/stock/' },
            { label: '阶与章', href: '/stock/stage/1/' },
            { label: '图谱', href: '/stock/graph/' },
            { label: '术语', href: '/stock/glossary/' },
            { label: '工具', href: '/stock/tools/' },
            { label: '附录', href: '/stock/appendix/' },
          ],
        }),
        starlightSiteGraph({
          graph: true,
          backlinks: true,
          trackVisitedPages: 'local',
          graphConfig: {
            nodeDefaultStyle: { shape: 'square', shapeSize: 4.2, shapeCornerRadius: '30%', neighborScale: 0.5 },
            linkWidth: 0.6,
            labelFontSize: 10,
            labelOffset: 6,
            labelAdjacentOpacity: 0,
            labelOpacityScale: 0.08,
            tagRenderMode: 'same',
            tagStyles: {
              零基础筑基: { shapeColor: 'nodeColor1' },
              实战入门: { shapeColor: 'nodeColor2' },
              体系精通: { shapeColor: 'nodeColor3' },
              交易体系构建: { shapeColor: 'nodeColor4' },
              大师级认知: { shapeColor: 'nodeColor5' },
              顶级交易者: { shapeColor: 'nodeColor6' },
            },
          },
        }),
      ],
      sidebar,
    }),
  ],
  vite: {
    define: {
      'process.env.NODE_ENV': JSON.stringify('production'),
      global: 'globalThis',
    },
    resolve: {
      alias: {
        '@': SRC,
      },
    },
  },
});
