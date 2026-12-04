import type { Metadata } from 'next';
import Link from '@/components/ui/Link';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock3, FlaskConical, Sparkles, Target } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { getCasesByChapter, getLabByChapter, caseHref, labHref, LABS } from '@/lib/practice';
import { getChapterByCode } from '@/lib/curriculum';
import type { PracticeLab } from '@/lib/practice-types';

export const dynamicParams = false;

export function generateStaticParams() {
  return LABS.map((lab: PracticeLab) => ({ chapter: lab.chapterCode }));
}

export async function generateMetadata({ params }: { params: Promise<{ chapter: string }> }): Promise<Metadata> {
  const { chapter } = await params;
  const lab = getLabByChapter(chapter);
  return {
    title: lab?.title ?? '章节实验室',
    description: lab?.summary,
  };
}

export default async function LabPage({ params }: { params: Promise<{ chapter: string }> }) {
  const { chapter } = await params;
  const lab = getLabByChapter(chapter);
  if (!lab) return null;
  const curriculumChapter = getChapterByCode(lab.chapterCode);
  const cases = getCasesByChapter(lab.chapterCode);

  return (
    <>
      <section className="page-head container">
        <Breadcrumbs
          items={[
            { label: '首页', href: '/' },
            { label: '实验室', href: '/labs/' },
            { label: lab.chapterTitle, href: `/learn/s${lab.stage}/${lab.chapterSlug}/` },
            { label: '实验室' },
          ]}
        />
        <div className="row">
          <span className="pill accent">{lab.chapterCode}</span>
          <span className="pill">{lab.stageLabel} · {lab.difficulty}</span>
          <span className="pill">{lab.collegeTitle}</span>
          {lab.custom ? <span className="pill accent"><Sparkles size={13} /> 重点实验室</span> : null}
        </div>
        <h1 className="display">{lab.title}</h1>
        <p className="lead">{lab.summary}</p>
        <div className="row mt-3">
          <span className="pill"><Clock3 size={13} /> {lab.minutes} 分钟</span>
          <span className="pill"><Target size={13} /> 多项交付</span>
          <Link href={`/learn/s${lab.stage}/${lab.chapterSlug}/`} className="btn small">
            <ArrowLeft size={14} /> 回到本章
          </Link>
        </div>
      </section>

      <section className="container">
        <div className="lesson-layout">
          <div className="glass lesson-main">
            <span className="eyebrow">先想清楚</span>
            <h2>这次要回答什么</h2>
            <p className="practice-question">{lab.question}</p>

            {lab.hardPart ? (
              <div className="lab-custom-note">
                <span className="eyebrow">{lab.custom ? '二轮定制' : '默认实验室'}</span>
                <p><strong>最容易失真的地方：</strong>{lab.hardPart}</p>
              </div>
            ) : null}

            <div className="practice-materials">
              <h3>你会用到</h3>
              <ul>
                {lab.materials.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>

            <h2>五步做完</h2>
            <div className="practice-steps">
              {lab.steps.map((step, index) => (
                <div className="practice-step" key={step.title}>
                  <span className="practice-step-num">{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            <h2>交之前检查</h2>
            <div className="practice-checks">
              {lab.checkpoints.map((checkpoint) => (
                <div className="practice-check" key={checkpoint.item}>
                  <CheckCircle2 size={17} color="var(--accent)" />
                  <div>
                    <strong>{checkpoint.item}</strong>
                    <span>{checkpoint.standard}</span>
                  </div>
                </div>
              ))}
            </div>

            <h2>交付物</h2>
            <p>{lab.deliverable}。交付时把数据来源、关键假设和一条反例放在同一页，别只发结论。</p>

            <div className="practice-rubric">
              {lab.rubric.map((item) => (
                <div className="practice-rubric-row" key={item.dimension}>
                  <span className="mono">{item.weight}</span>
                  <strong>{item.dimension}</strong>
                  <span className="muted">{item.standard}</span>
                </div>
              ))}
            </div>
          </div>

          <aside className="lesson-aside">
            <div className="glass aside-card">
              <h3>本章实验室</h3>
              <div className="stack" style={{ gap: 8 }}>
                <div className="spread"><span className="muted">章节</span><span className="mono">{lab.chapterCode}</span></div>
                <div className="spread"><span className="muted">阶段</span><span>{lab.stageLabel}</span></div>
                <div className="spread"><span className="muted">学院</span><span>{lab.collegeTitle}</span></div>
                <div className="spread"><span className="muted">建议时长</span><span>{lab.minutes} 分钟</span></div>
                <div className="spread"><span className="muted">难度</span><span>{lab.difficulty}</span></div>
                {lab.custom ? <div className="spread"><span className="muted">类型</span><span>重点实验室</span></div> : null}
              </div>
            </div>

            <div className="glass aside-card">
              <h3>本章概念</h3>
              <div className="row">
                {lab.concepts.map((name) => (
                  <span className="pill" key={name}>{name}</span>
                ))}
              </div>
            </div>

            <div className="glass aside-card">
              <h3>做完之后</h3>
              <div className="aside-list">
                <Link href={lab.sectionUrl} className="aside-link">
                  <span>回到引导练习</span>
                  <span className="faint">→</span>
                </Link>
                <Link href={`/cases/${lab.chapterCode}/`} className="aside-link">
                  <span>看本章 {cases.length} 个案例</span>
                  <span className="faint">→</span>
                </Link>
                {curriculumChapter ? (
                  <Link href={`/learn/s${lab.stage}/${lab.chapterSlug}/`} className="aside-link">
                    <span>回到章节页</span>
                    <span className="faint">↗</span>
                  </Link>
                ) : null}
              </div>
            </div>

            <div className="glass aside-card">
              <h3>案例入口</h3>
              <div className="aside-list">
                {cases.map((item) => (
                  <Link key={item.id} href={caseHref(item.chapterCode, item.sequence)} className="aside-link">
                    <span>{item.sequence}. {item.type}</span>
                    <span className="faint">→</span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="glass aside-card">
              <h3>其他实验室</h3>
              <div className="aside-list">
                <Link href={labHref(lab.chapterCode)} className="aside-link">
                  <span>本页永久链接</span>
                  <span className="faint">↗</span>
                </Link>
                <Link href="/labs/" className="aside-link">
                  <span>全部 {LABS.length} 个实验室</span>
                  <span className="faint">→</span>
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
