import type { Metadata } from 'next';
import Link from '@/components/ui/Link';
import { ArrowRight, FolderKanban } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { PROJECTS } from '@/lib/projects';

export const metadata: Metadata = {
  title: '学院项目与毕业答辩',
  description: '10 个学院项目与 1 个六阶毕业项目：从问题、数据、分析到反方和答辩。',
};

export default function ProjectsPage() {
  return (
    <>
      <section className="page-head container">
        <Breadcrumbs items={[{ label: '首页', href: '/' }, { label: '项目' }]} />
        <span className="eyebrow">项目与答辩</span>
        <h1 className="display">学完一个学院，留下一个能交出去的项目</h1>
        <p className="lead">
          每个学院有一个项目，最后有一个毕业项目。项目不看字数，看五个维度：问题是否具体、数据能否追溯、分析与算账是否完整、结论有没有反方、复盘能否说清下次改什么。
        </p>
        <div className="row mt-3">
          <span className="pill accent">10 个学院项目</span>
          <span className="pill">1 个毕业项目</span>
          <span className="pill">5 维评分</span>
        </div>
      </section>

      <section className="section-block container">
        <div className="card-grid">
          {PROJECTS.map((project) => (
            <article key={project.slug} className="glass" style={{ padding: 22 }}>
              <div className="spread" style={{ alignItems: 'flex-start' }}>
                <span className="eyebrow">{project.kind === 'capstone' ? '毕业项目' : `学院 ${project.collegeTitle}`}</span>
                <FolderKanban size={18} color="var(--accent)" />
              </div>
              <h3 style={{ margin: '10px 0 8px' }}>{project.title}</h3>
              <p className="muted" style={{ fontSize: 13, minHeight: 66 }}>{project.summary}</p>
              <div className="row" style={{ marginBottom: 14 }}>
                <span className="pill">S{project.stages.join(' / S')}</span>
                <span className="pill">{project.chapterCodes.length} 章</span>
                <span className="pill">{project.deliverables.length} 项交付</span>
              </div>
              <Link href={`/projects/${project.slug}/`} className="btn small">
                查看项目 <ArrowRight size={14} />
              </Link>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
