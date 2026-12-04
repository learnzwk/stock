import type { Metadata } from 'next';
import Link from '@/components/ui/Link';
import { ArrowLeft, ArrowRight, BookOpen, FlaskConical, Layers3 } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { allChapters, getChapterByCode } from '@/lib/curriculum';
import { caseHref, getCasesByChapter, labHref } from '@/lib/practice';

export const dynamicParams = false;

export function generateStaticParams() {
  return allChapters.map((chapter) => ({ chapter: chapter.code }));
}

export async function generateMetadata({ params }: { params: Promise<{ chapter: string }> }): Promise<Metadata> {
  const { chapter } = await params;
  const data = getChapterByCode(chapter);
  if (!data) return { title: '章节案例' };
  const cases = getCasesByChapter(chapter);
  const eventChapter = cases.length > 0 && cases.every((item) => item.track === '公开事件');
  return {
    title: `${data.title} · 案例`,
    description: eventChapter
      ? `${data.title}的 ${cases.length} 个公开事件：从时间线、规则与流动性三个角度核对判断。`
      : `${data.title}的 ${cases.length} 个案例：正例、反例与失败链条。`,
  };
}

export default async function ChapterCasesPage({ params }: { params: Promise<{ chapter: string }> }) {
  const { chapter } = await params;
  const data = getChapterByCode(chapter);
  if (!data) return null;
  const cases = getCasesByChapter(chapter);
  const eventChapter = cases.length > 0 && cases.every((item) => item.track === '公开事件');

  return (
    <>
      <section className="page-head container">
        <Breadcrumbs
          items={[
            { label: '首页', href: '/' },
            { label: '案例库', href: '/cases/' },
            { label: data.title, href: `/learn/s${data.stage}/${data.slug}/` },
            { label: '案例' },
          ]}
        />
        <div className="row">
          <span className="pill accent">{data.code}</span>
          <span className="pill">S{data.stage}</span>
          <span className="pill">{data.collegeTitle}</span>
        </div>
        <h1 className="display">{data.title}：{cases.length} 个案例</h1>
        <p className="lead">
          {eventChapter
            ? '这一章用三个公开事件做锚：先写下自己的判断，再用事件时间线、当时的规则和流动性逐项核对。'
            : '同一章的知识，换三个角度检验：什么条件下成立、什么条件下失效、错误如何被放大。读完先写下自己的判断，再看复盘。'}
        </p>
        <div className="row mt-3">
          <span className="pill"><Layers3 size={13} /> {cases.length} 个案例</span>
          <Link href={`/learn/s${data.stage}/${data.slug}/`} className="btn small"><ArrowLeft size={14} /> 回到本章</Link>
          <Link href={labHref(data.code)} className="btn small primary"><FlaskConical size={14} /> 本章实验室</Link>
        </div>
      </section>

      <section className="section-block container">
        <div className="card-grid">
          {cases.map((item) => (
            <article className="glass case-card" key={item.id}>
              <div className="spread" style={{ alignItems: 'flex-start' }}>
                <span className="eyebrow">{item.type} · {item.track}</span>
                <span className="pill">案例 {item.sequence}</span>
              </div>
              <h2>{item.shortTitle}</h2>
              <p className="muted">{item.summary}</p>
              <p className="case-card-setting">{item.setting}</p>
              <div className="row">
                <Link href={caseHref(item.chapterCode, item.sequence)} className="btn small">
                  读这个案例 <ArrowRight size={14} />
                </Link>
              </div>
            </article>
          ))}
        </div>

        <div className="glass practice-end" style={{ marginTop: 18 }}>
          <span className="eyebrow">{eventChapter ? '三个事件的关系' : '三个案例的关系'}</span>
          <h2>{eventChapter ? '同一套制度，三次压力测试' : '正例、反例、失败，不是三个故事'}</h2>
          <p className="muted">
            {eventChapter
              ? `${cases.map((item) => item.shortTitle).join('、')} 不是三个孤立故事。把它们放在同一条时间线上，比较规则、流动性和参与者行为在哪一步变化。`
              : '正例告诉你方法在什么条件下有效；反例告诉你边界；失败案例告诉你，错误被仓位、杠杆、流动性或心理放大之后会变成什么。三篇连起来读，别只挑正例。'}
          </p>
          <div className="row">
            <Link href="/cases/" className="btn small"><BookOpen size={14} /> 返回案例库</Link>
            <Link href={labHref(data.code)} className="btn small primary">去实验室验证</Link>
          </div>
        </div>
      </section>
    </>
  );
}
