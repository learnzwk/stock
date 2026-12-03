import Link from '@/components/ui/Link';
import { Compass, Home, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <section className="container" style={{ minHeight: '62vh', display: 'grid', placeItems: 'center', padding: '60px 0' }}>
      <div className="glass" style={{ padding: 36, maxWidth: 560, textAlign: 'center' }}>
        <span className="eyebrow" style={{ justifyContent: 'center' }}>404</span>
        <h1 className="display" style={{ fontSize: 'clamp(36px, 6vw, 64px)', margin: '16px 0' }}>
          这条路径不在新地图里
        </h1>
        <p className="muted">
          这个地址不在课程目录里。可以回到首页重新找，也可以从导图或搜索进入。
        </p>
        <div className="row" style={{ justifyContent: 'center' }}>
          <Link href="/" className="btn primary"><Home size={15} /> 首页</Link>
          <Link href="/search/" className="btn"><Search size={15} /> 搜索</Link>
          <Link href="/mindmap/" className="btn ghost"><Compass size={15} /> 导图</Link>
        </div>
      </div>
    </section>
  );
}
