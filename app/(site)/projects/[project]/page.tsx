import Link from '@/components/ui/Link';
import type { Metadata } from 'next';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { getChapterByCode, chapterHref } from '@/lib/curriculum';
import { getProject, PROJECTS } from '@/lib/projects';

export const dynamicParams = false;

export function generateStaticParams() {
  return PROJECTS.map((project) => ({ project: project.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ project: string }> }): Promise<Metadata> {
  const { project: slug } = await params;
  const project = getProject(slug);
  return {
    title: project?.title ?? '项目',
    description: project?.summary,
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ project: string }> }) {
  const { project: slug } = await params;
  const project = getProject(slug);
  if (!project) return null;

  return (
    <>
      <section className="page-head container">
        <Breadcrumbs items={[{ label: '首页', href: '/' }, { label: '项目', href: '/projects/' }, { label: project.title }]} />
        <span className="eyebrow">{project.kind === 'capstone' ? '六阶毕业项目' : `学院项目 · ${project.collegeTitle}`}</span>
        <h1 className="display">{project.title}</h1>
        <p className="lead">{project.summary}</p>
        <div className="row mt-3">
          <span className="pill accent">S{project.stages.join(' / S')}</span>
          <span className="pill">{project.chapterCodes.length} 章</span>
          <span className="pill">{project.deliverables.length} 项交付</span>
        </div>
      </section>

      <section className="section-block container">
        <div className="glass" style={{ padding: 24 }}>
          <span className="eyebrow">项目要回答的问题</span>
          <h2 style={{ margin: '10px 0 12px' }}>{project.question}</h2>
          <p className="muted" style={{ margin: 0 }}>
            先把这个问题写成一个能用数据回答的句子，再决定取什么数、用什么方法。问题不清楚，后面算得再漂亮也没有意义。
          </p>
        </div>
      </section>

      <section className="section-block container">
        <div className="card-grid">
          <div className="glass" style={{ padding: 22 }}>
            <span className="eyebrow">交付物</span>
            <h3 style={{ margin: '8px 0 12px' }}>最后要交什么</h3>
            <ul className="prose" style={{ margin: 0, paddingLeft: 20 }}>
              {project.deliverables.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="glass" style={{ padding: 22 }}>
            <span className="eyebrow">步骤</span>
            <h3 style={{ margin: '8px 0 12px' }}>按这个顺序做</h3>
            <ol className="prose" style={{ margin: 0, paddingLeft: 20 }}>
              {project.steps.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="section-block container">
        <div className="glass" style={{ padding: 24 }}>
          <span className="eyebrow">评分</span>
          <h2 style={{ margin: '10px 0 14px' }}>交之前先自己打一遍分</h2>
          <div className="prose">
            <table>
              <thead>
                <tr>
                  <th>维度</th>
                  <th>权重</th>
                  <th>满分标准</th>
                </tr>
              </thead>
              <tbody>
                {project.rubric.map((row) => (
                  <tr key={row.dimension}>
                    <td>{row.dimension}</td>
                    <td>{row.weight}</td>
                    <td>{row.standard}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="muted" style={{ marginBottom: 0 }}>
            80 分以上再提交。低于 80 分，通常不是“写得不够多”，而是问题、数据或反方有一块是空的。
          </p>
        </div>
      </section>

      <section className="section-block container">
        <div className="glass" style={{ padding: 24 }}>
          <div className="spread">
            <div>
              <span className="eyebrow">前置章节</span>
              <h3 style={{ margin: '8px 0' }}>做完这些章，再开始项目</h3>
            </div>
            <Link href={project.kind === 'capstone' ? '/stage/s6/' : `/college/${project.collegeId}/`} className="btn small ghost">
              {project.kind === 'capstone' ? '返回 S6' : '返回学院'} <ArrowRight size={14} />
            </Link>
          </div>
          <div className="chapter-list">
            {project.chapterCodes.map((code) => {
              const chapter = getChapterByCode(code);
              if (!chapter) return null;
              return (
                <Link key={code} href={chapterHref(chapter)} className="glass chapter-row">
                  <span className="pill mono">{code}</span>
                  <div>
                    <strong>{chapter.title}</strong>
                    <div className="muted" style={{ fontSize: 12 }}>{chapter.sectionCount} 节 · {chapter.minutes} 分钟</div>
                  </div>
                  <CheckCircle2 size={16} color="var(--accent)" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
