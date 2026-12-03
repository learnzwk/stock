import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { SiteFooter } from '@/components/site/SiteFooter';

const brand = (
  <span className="fd-brand-lockup">
    <span className="fd-brand-mark">六</span>
    <span>
      股票六阶
      <small>10 学院 / 100 章 / 1,000 节</small>
    </span>
  </span>
);

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <HomeLayout
      nav={{ title: brand, url: '/' }}
      links={[
        { type: 'main', text: '课程', url: '/learn/' },
        { type: 'main', text: '学习地图', url: '/mindmap/' },
        { type: 'main', text: '实验室', url: '/labs/' },
        { type: 'main', text: '案例', url: '/cases/' },
        { type: 'main', text: '术语', url: '/glossary/' },
        { type: 'main', text: '学习中心', url: '/study/' },
        { type: 'main', text: '工具', url: '/tools/' },
        { type: 'main', text: '搜索', url: '/search/' },
      ]}
      searchToggle={{ enabled: false }}
    >
      {children}
      <SiteFooter />
    </HomeLayout>
  );
}
