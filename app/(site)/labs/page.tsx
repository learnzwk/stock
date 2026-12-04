import type { Metadata } from 'next';
import Link from '@/components/ui/Link';
import { ArrowRight, Clock3, FlaskConical, Sparkles, Target } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { PRACTICE_COUNTS, labsByStage } from '@/lib/practice';
import { STAGES } from '@/lib/curriculum';

export const metadata: Metadata = {
  title: '章节实验室',
  description: `${PRACTICE_COUNTS.labs} 个章节实验室：把每一章的概念变成一次可提交的取数、计算、反证与复盘练习。`,
};

export default function LabsPage() {
  return (
    <>
      <section className="page-head container">
        <Breadcrumbs items={[{ label: '首页', href: '/' }, { label: '实验室' }]} />
        <span className="eyebrow">边做边学</span>
        <h1 className="display">每学完一章，做一次能交出去的实验</h1>
        <p className="lead">
          实验室不是再加一套阅读材料。每一章对应一个任务：先写问题，再取数、算一次、找反例，最后交一份别人能复核的东西。{PRACTICE_COUNTS.labs} 个实验室，按章节顺序排好；其中 {PRACTICE_COUNTS.customLabs} 个已完成二轮定制，交付物、步骤和检查点按章节单独写。
        </p>
        <div className="row mt-3">
          <span className="pill accent"><FlaskConical size={13} /> {PRACTICE_COUNTS.labs} 个实验室</span>
          <span className="pill"><Sparkles size={13} /> {PRACTICE_COUNTS.customLabs} 个重点实验室</span>
          <span className="pill"><Clock3 size={13} /> 60–120 分钟</span>
          <span className="pill"><Target size={13} /> 可提交、可复核</span>
          <Link href="/cases/" className="btn small">看案例库 <ArrowRight size={14} /></Link>
        </div>
      </section>

      <section className="section-block container">
        {STAGES.map((stage) => {
          const stageLabs = labsByStage(stage.no);
          if (!stageLabs.length) return null;
          return (
            <div key={stage.no} className="practice-stage">
              <div className="spread practice-stage-head">
                <div>
                  <span className="eyebrow">{stage.short} · {stage.name}</span>
                  <h2>{stage.goal}</h2>
                </div>
                <span className="pill">{stageLabs.length} 个实验室</span>
              </div>
              <div className="card-grid">
                {stageLabs.map((lab) => (
                  <article key={lab.id} className="glass practice-card">
                    <div className="spread" style={{ alignItems: 'flex-start' }}>
                      <span className="eyebrow">{lab.chapterCode} · {lab.difficulty}</span>
                      {lab.custom ? <span className="pill accent"><Sparkles size={12} /> 重点</span> : <FlaskConical size={17} color="var(--accent)" />}
                    </div>
                    <h3>{lab.title}</h3>
                    <p className="muted practice-card-copy">{lab.summary}</p>
                    <div className="row">
                      <span className="pill">{lab.minutes} 分钟</span>
                      <span className="pill">{lab.concepts[0]}</span>
                    </div>
                    <Link href={`/labs/${lab.chapterCode}/`} className="btn small">
                      开始实验 <ArrowRight size={14} />
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          );
        })}
        <div className="glass practice-end">
          <span className="eyebrow">做完了</span>
          <h2>把实验结果放回章节</h2>
          <p className="muted">
            实验室不是孤立作业。做完以后回到本章，把结果和概念、公式、案例放在一起看：哪一步成立，哪一步开始失效。
          </p>
          <div className="row">
            <Link href="/learn/" className="btn small">回到课程目录</Link>
            <Link href="/cases/" className="btn small primary">去案例库 <ArrowRight size={14} /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
