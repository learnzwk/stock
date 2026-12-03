import Link from '@/components/ui/Link';
import type { Metadata } from 'next';
import { Network, Route, TreePine } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { MindMap } from '@/components/mindmap/MindMap';
import { StageRail } from '@/components/curriculum/StageRail';
import { overviewTree } from '@/lib/mindmap';

export const metadata: Metadata = {
  title: '思维导图',
  description: '股票六阶的四层导图：阶段 → 学院 → 章 → 节。点击节点直接进入课程页面。',
};

export default function MindmapPage() {
  return (
    <>
      <section className="page-head container">
        <Breadcrumbs items={[{ label: '首页', href: '/' }, { label: '思维导图' }]} />
        <span className="eyebrow">课程导图</span>
        <h1 className="display">先看清自己在哪，再决定下一步</h1>
        <p className="lead">
          这张导图按 <strong>阶段 → 学院 → 章 → 节</strong> 排。每个节点只连向它的下一层，点一下就能进入对应页面。
        </p>
        <div className="row mt-3">
          <Link href="/stage/s1/" className="btn small">从 S1 进入</Link>
          <Link href="/learn/" className="btn small ghost">课程目录</Link>
        </div>
      </section>

      <div className="container mindmap-stage-rail">
        <StageRail />
      </div>

      <section className="container section-block">
        <div className="section-head">
          <div>
            <span className="eyebrow">总图</span>
            <h2>六阶总图</h2>
            <p>桌面端可以拖动、缩放；手机端按层级展开，也可以直接点节点进入阶段。每个阶段页还有自己的章级导图。</p>
          </div>
        </div>
        <MindMap tree={overviewTree()} />
        <div className="row mt-2">
          <span className="pill"><Network size={13} /> 6 阶</span>
          <span className="pill"><TreePine size={13} /> 层级树</span>
          <span className="pill"><Route size={13} /> 单向路径</span>
        </div>
      </section>

      <section className="container section-block">
        <div className="card-grid">
          {[1, 2, 3, 4, 5, 6].map((stage) => (
            <Link key={stage} href={`/mindmap/stage/s${stage}/`} className="chapter-card">
              <div className="topline">
                <span className="pill accent">S{stage}</span>
                <span className="arrow">→</span>
              </div>
              <h3 style={{ margin: '14px 0 8px' }}>阶段 {stage} 导图</h3>
              <p className="muted" style={{ margin: 0, fontSize: 13 }}>
                查看本阶全部章节，按学院分布展开。
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="container section-block">
        <div className="glass" style={{ padding: 24 }}>
          <h2 style={{ marginTop: 0 }}>怎么用这张导图</h2>
          <div className="prose">
            <ol>
              <li><strong>先定位。</strong>看自己现在在哪个阶段，是刚入门，还是已经在做分析或搭系统。</li>
              <li><strong>再选章。</strong>点阶段，进入该阶段的章级导图；章节点会显示所属学院和节数。</li>
              <li><strong>最后进节。</strong>点章，看到 10 节顺序。按顺序走，或者只补自己缺的那几节。</li>
            </ol>
          </div>
        </div>
      </section>
    </>
  );
}
