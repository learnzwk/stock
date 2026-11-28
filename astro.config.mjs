import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightThemeBlack from 'starlight-theme-black';
import react from '@astrojs/react';

const SRC = fileURLToPath(new URL('./src', import.meta.url));
const structurePath = new URL('./src/data/structure.json', import.meta.url);
const structure = fs.existsSync(structurePath) ? JSON.parse(fs.readFileSync(structurePath, 'utf8')) : {};
const SITE = String(structure.site ?? 'https://learnzwk.github.io').replace(/\/$/, '');
const rawBase = String(structure.base ?? '/stock/').replace(/^\/+|\/+$/g, '');
const BASE = rawBase ? `/${rawBase}/` : '/';
const assetUrl = (name) => `${SITE}${BASE === '/' ? '/' : BASE}${name}`;
const sidebarPath = new URL('./src/data/sidebar.json', import.meta.url);
const sidebar = fs.existsSync(sidebarPath) ? JSON.parse(fs.readFileSync(sidebarPath, 'utf8')) : [];
const counts = structure.counts ?? {};
const description = `从零基础到顶尖交易者的股票训练教程：${counts.stages ?? 6} 阶 · ${counts.chapters ?? 52} 章 · ${counts.sections ?? 335} 节 · ${counts.terms ?? 433} 条术语。`;

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'always',
  integrations: [
    react(),
    starlight({
      title: '股票六阶成长体系',
      description,
      defaultLocale: 'root',
      disable404Route: true,
      locales: {
        root: { label: '简体中文', lang: 'zh-CN' },
      },
      favicon: 'favicon.svg',
      customCss: ['./src/styles/global.css'],
      lastUpdated: false,
      pagination: true,
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 4 },
      head: [
        { tag: 'meta', attrs: { name: 'theme-color', content: '#f6f8fb', media: '(prefers-color-scheme: light)' } },
        { tag: 'meta', attrs: { name: 'theme-color', content: '#0B0E14', media: '(prefers-color-scheme: dark)' } },
        { tag: 'meta', attrs: { property: 'og:image', content: assetUrl('og.png') } },
        { tag: 'meta', attrs: { property: 'og:image:type', content: 'image/png' } },
        { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
        { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
        { tag: 'meta', attrs: { property: 'og:image:alt', content: '股票六阶成长体系：六阶刻度与课程规模' } },
        { tag: 'meta', attrs: { property: 'og:locale', content: 'zh_CN' } },
        { tag: 'meta', attrs: { name: 'twitter:image', content: assetUrl('og.png') } },
        { tag: 'meta', attrs: { name: 'twitter:image:alt', content: '股票六阶成长体系：六阶刻度与课程规模' } },
        { tag: 'link', attrs: { rel: 'manifest', href: `${BASE}site.webmanifest` } },
        { tag: 'link', attrs: { rel: 'apple-touch-icon', href: `${BASE}apple-touch-icon.png` } },
        { tag: 'meta', attrs: { name: 'application-name', content: '股票六阶成长体系' } },
        { tag: 'meta', attrs: { name: 'apple-mobile-web-app-title', content: '股票六阶' } },
        {
          tag: 'script',
          content: 'window.process={env:{NODE_ENV:"production"}};window.global=window.global||window;',
        },
      ],
      components: {
        Head: './src/components/overrides/Head.astro',
        PageTitle: './src/components/overrides/PageTitle.astro',
        PageSidebar: './src/components/overrides/PageSidebar.astro',
        Sidebar: './src/components/overrides/Sidebar.astro',
        ThemeProvider: './src/components/overrides/ThemeProvider.astro',
      },
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/learnzwk/stock' }],
      plugins: [
        starlightThemeBlack({
          navLinks: [
            { label: '总览', link: '/' },
            { label: '阶与章', link: '/stage/1/' },
            { label: '图谱', link: '/graph/' },
            { label: '术语', link: '/glossary/' },
            { label: '工具', link: '/tools/' },
            { label: '附录', link: '/appendix/' },
          ],
          docs: { showMarkdownActions: false },
          sidebar: { useDropdowns: true },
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
