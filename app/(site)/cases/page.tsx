import type { Metadata } from 'next';
import Link from '@/components/ui/Link';
import { ArrowRight, BookOpen, FlaskConical, Layers3 } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { allChapters, STAGES } from '@/lib/curriculum';
import { PRACTICE_COUNTS, getCasesByChapter, labHref } from '@/lib/practice';

export const metadata: Metadata = {
  title: '案例库',
  description: `${PRACTICE_COUNTS.cases} 个案例卡：多数按正例、反例与失败链条展开，${PRACTICE_COUNTS.realCases} 个公开事件作为分析锚点。`,
};

export default function CasesPage() {
  return (
    <>
      <section className="page-head container">
        <Breadcrumbs items={[{ label: '首页', href: '/' }, { label: '案例库' }]} />
        <span className="eyebrow">从案例回到判断</span>
        <h1 className="display">不要只看结论，要看它什么时候不成立</h1>
        <p className="lead">
          每章 3 个案例卡：多数按“正例、反例、失败链条”展开；部分章节改用 3 个公开事件做锚。其余明确标注为教学情景，不把虚构公司写成真实事实。
        </p>
        <div className="row mt-3">
          <span className="pill accent"><Layers3 size={13} /> {PRACTICE_COUNTS.cases} 个案例</span>
          <span className="pill"><BookOpen size={13} /> {PRACTICE_COUNTS.realCases} 个公开事件</span>
          <span className="pill"><FlaskConical size={13} /> {PRACTICE_COUNTS.labs} 个实验室</span>
          <Link href="/labs/" className="btn small">去实验室 <ArrowRight size={14} /></Link>
        </div>
      </section>

      <section className="section-block container">
        {STAGES.map((stage) => {
          const stageChapters = allChapters.filter((chapter) => chapter.stage === stage.no);
          const stageCaseCount = stageChapters.reduce((sum, chapter) => sum + getCasesByChapter(chapter.code).length, 0);
          return (
            <div key={stage.no} className="case-stage">
              <div className="spread practice-stage-head">
                <div>
                  <span className="eyebrow">{stage.short} · {stage.name}</span>
                  <h2>{stageChapters.length} 章，{stageCaseCount} 个案例</h2>
                </div>
                <span className="pill">S{stage.no}</span>
              </div>
              <div className="case-chapter-list">
                {stageChapters.map((chapter) => {
                  const cases = getCasesByChapter(chapter.code);
                  return (
                    <div className="glass case-chapter-row" key={chapter.code}>
                      <div className="case-chapter-head">
                        <div>
                          <span className="eyebrow">{chapter.code} · {chapter.collegeTitle}</span>
                          <Link href={`/learn/s${chapter.stage}/${chapter.slug}/`} className="case-chapter-title">
                            {chapter.title}
                          </Link>
                        </div>
                        <Link href={labHref(chapter.code)} className="btn small">实验室</Link>
                      </div>
                      <div className="case-chip-grid">
                        {cases.map((item) => (
                          <Link
                            key={item.id}
                            href={`/cases/${item.chapterCode}/${item.sequence}/`}
                            className={`case-chip${item.track === '公开事件' ? ' event' : ''}`}
                          >
                            <span className="case-chip-type">{item.type}</span>
                            <strong>{item.shortTitle}</strong>
                            <span className="case-chip-meta">{item.track}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>
    </>
  );
}
