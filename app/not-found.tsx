import Link from '@/components/ui/Link';
import { Compass, Home, Search } from 'lucide-react';
import { SiteShell } from '@/components/site/SiteShell';

export default function NotFound() {
  return (
    <SiteShell>
      <section className="fd-404">
        <div className="fd-404-card">
          <span className="eyebrow" style={{ justifyContent: 'center' }}>404</span>
          <h1>这条路径不在课程目录里</h1>
          <p className="muted">
            这个地址没有对应的课程、章节或页面。可以回到首页重新找，也可以打开学习地图或全站搜索。
          </p>
          <div className="row" style={{ justifyContent: 'center' }}>
            <Link href="/" className="btn primary"><Home size={15} /> 首页</Link>
            <Link href="/search/" className="btn"><Search size={15} /> 搜索</Link>
            <Link href="/mindmap/" className="btn ghost"><Compass size={15} /> 学习地图</Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
