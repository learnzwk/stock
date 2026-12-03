import Link from '@/components/ui/Link';
import { totals } from '@/lib/curriculum';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container inner">
        <div>
          <strong style={{ color: 'var(--text)' }}>股票六阶成长体系</strong>
          <div className="mt-1">
            {totals.colleges} 学院 · {totals.chapters} 章 · {totals.sections.toLocaleString()} 节 ·{' '}
            {(totals.minutes / 60).toFixed(0)} 小时
          </div>
          <div className="mt-1">从市场制度到量化研究，按六阶顺序走完一套完整的分析框架。</div>
        </div>
        <div className="row" style={{ gap: 18 }}>
          <Link href="/about/">关于</Link>
          <Link href="/learn/">课程矩阵</Link>
          <Link href="/labs/">实验室</Link>
          <Link href="/cases/">案例库</Link>
          <Link href="/projects/">项目</Link>
          <Link href="/mindmap/">学习地图</Link>
          <Link href="/study/">学习中心</Link>
        </div>
      </div>
    </footer>
  );
}

