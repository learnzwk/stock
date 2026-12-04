import type { Metadata } from 'next';
import Link from '@/components/ui/Link';
import { ArrowLeft, ArrowRight, BookOpen, ExternalLink, FlaskConical, Quote } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { getChapterByCode } from '@/lib/curriculum';
import { caseHref, getCasesByChapter, getPracticeCase, labHref, PRACTICE_CASES, PRACTICE_COUNTS } from '@/lib/practice';

export const dynamicParams = false;

export function generateStaticParams() {
  return PRACTICE_CASES.map((item) => ({ chapter: item.chapterCode, case: String(item.sequence) }));
}

export async function generateMetadata({ params }: { params: Promise<{ chapter: string; case: string }> }): Promise<Metadata> {
  const { chapter, case: caseNo } = await params;
  const item = getPracticeCase(chapter, caseNo);
  return {
    title: item?.title ?? '案例',
    description: item?.summary,
  };
}

export default async function CaseDetailPage({ params }: { params: Promise<{ chapter: string; case: string }> }) {
  const { chapter, case: caseNo } = await params;
  const item = getPracticeCase(chapter, caseNo);
  if (!item) return null;
  const data = getChapterByCode(chapter);
  const cases = getCasesByChapter(chapter);
  const prev = cases.find((x) => x.sequence === item.sequence - 1);
  const next = cases.find((x) => x.sequence === item.sequence + 1);

  return (
    <>
      <section className="page-head container">
        <Breadcrumbs
          items={[
            { label: '首页', href: '/' },
            { label: '案例库', href: '/cases/' },
            { label: item.chapterTitle, href: `/cases/${item.chapterCode}/` },
            { label: `案例 ${item.sequence}` },
          ]}
        />
        <div className="row">
          <span className="pill accent">{item.type}</span>
          <span className="pill">{item.track}</span>
          <span className="pill">{item.chapterCode}</span>
          <span className="pill">S{item.stage} · {item.collegeTitle}</span>
        </div>
        <h1 className="display">{item.title}</h1>
        <p className="lead">{item.summary}</p>
        <div className="row mt-3">
          <Link href={`/cases/${item.chapterCode}/`} className="btn small"><ArrowLeft size={14} /> 本章案例</Link>
          <Link href={labHref(item.chapterCode)} className="btn small primary"><FlaskConical size={14} /> 本章实验室</Link>
          {data ? <Link href={`/learn/s${data.stage}/${data.slug}/`} className="btn small"><BookOpen size={14} /> 回到章节</Link> : null}
        </div>
      </section>

      <section className="container">
        <div className="lesson-layout">
          <div className="glass lesson-main">
            <span className="eyebrow">情景</span>
            <h2>发生了什么</h2>
            <p>{item.setting}</p>

            <h2>当时要做的判断</h2>
            <p className="practice-question">{item.decision}</p>

            <h2>看哪些证据</h2>
            <ul>
              {item.evidence.map((line) => <li key={line}>{line}</li>)}
            </ul>

            <h2>结果与解释</h2>
            <p>{item.outcome}</p>

            <h2>复盘</h2>
            <ul>
              {item.review.map((line) => <li key={line}>{line}</li>)}
            </ul>

            <div className="case-lesson">
              <Quote size={20} color="var(--accent)" />
              <div>
                <span className="eyebrow">带走一句话</span>
                <p>{item.lesson}</p>
              </div>
            </div>

            <h2>留一个问题</h2>
            <p className="practice-question">{item.question}</p>

            <p className="case-source">{item.sourceNote}</p>
            {item.sources.length > 0 ? (
              <div className="case-sources">
                <span className="eyebrow">核对来源</span>
                <ul>
                  {item.sources.map((source) => (
                    <li key={source.url}>
                      <a href={source.url} target="_blank" rel="noreferrer">
                        {source.label}
                        <ExternalLink size={12} />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="case-nav">
              {prev ? (
                <Link href={caseHref(prev.chapterCode, prev.sequence)} className="btn small">
                  <ArrowLeft size={14} /> 上一个：{prev.type}
                </Link>
              ) : <span />}
              {next ? (
                <Link href={caseHref(next.chapterCode, next.sequence)} className="btn small">
                  下一个：{next.type} <ArrowRight size={14} />
                </Link>
              ) : <span />}
            </div>
          </div>

          <aside className="lesson-aside">
            <div className="glass aside-card">
              <h3>案例信息</h3>
              <div className="stack" style={{ gap: 8 }}>
                <div className="spread"><span className="muted">章节</span><span className="mono">{item.chapterCode}</span></div>
                <div className="spread"><span className="muted">类型</span><span>{item.type}</span></div>
                <div className="spread"><span className="muted">来源</span><span>{item.track}</span></div>
                <div className="spread"><span className="muted">序号</span><span>{item.sequence} / {cases.length}</span></div>
                <div className="spread"><span className="muted">阶段</span><span>S{item.stage}</span></div>
              </div>
            </div>

            <div className="glass aside-card">
              <h3>本章其他案例</h3>
              <div className="aside-list">
                {cases.map((x) => (
                  <Link key={x.id} href={caseHref(x.chapterCode, x.sequence)} className={`aside-link${x.id === item.id ? ' active' : ''}`}>
                    <span>{x.sequence}. {x.type}</span>
                    <span className="faint">→</span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="glass aside-card">
              <h3>继续</h3>
              <div className="aside-list">
                <Link href={`/cases/${item.chapterCode}/`} className="aside-link">
                  <span>本章案例总览</span>
                  <span className="faint">→</span>
                </Link>
                <Link href={labHref(item.chapterCode)} className="aside-link">
                  <span>用实验室验证</span>
                  <span className="faint">→</span>
                </Link>
                <Link href="/cases/" className="aside-link">
                  <span>全部 {PRACTICE_COUNTS.cases} 个案例</span>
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
