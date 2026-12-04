'use client';

import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Clock3,
  Layers,
  Map,
  Search,
  Target,
  X,
} from 'lucide-react';
import Link from '@/components/ui/Link';
import { loadStudyState, subscribeStudy } from '@/lib/study-store';
import type { StudyState } from '@/lib/study-types';
import type { AtlasChapter, AtlasCollege, AtlasSection, AtlasStage } from '@/lib/atlas';

type Status = 'none' | 'learning' | 'done' | 'review';
type Pages = StudyState['pages'];

type Summary = { total: number; done: number; started: number; percent: number };

interface SearchEntry {
  id: string;
  label: string;
  meta: string;
  href: string;
}

export interface LearningAtlasProps {
  mode: 'root' | 'stage' | 'chapter' | 'college';
  stages?: AtlasStage[];
  focusStage?: AtlasStage;
  focusChapter?: AtlasChapter;
  college?: AtlasCollege;
}

function summarize(sections: AtlasSection[], pages: Pages): Summary {
  let done = 0;
  let started = 0;
  for (const section of sections) {
    const status = pages[section.id]?.status ?? 'none';
    if (status === 'done') done += 1;
    if (status !== 'none') started += 1;
  }
  const total = sections.length;
  return { total, done, started, percent: total ? Math.round((done / total) * 100) : 0 };
}

function statusLabel(status: Status) {
  if (status === 'done') return '已完成';
  if (status === 'learning') return '学习中';
  if (status === 'review') return '待复习';
  return '未开始';
}

function StatusDot({ status }: { status: Status }) {
  return <span className={`atlas-dot atlas-dot-${status}`} aria-label={statusLabel(status)} />;
}

function ProgressRing({ percent, size = 52 }: { percent: number; size?: number }) {
  return (
    <span
      className="atlas-ring"
      style={{ width: size, height: size, '--atlas-ring-deg': `${percent * 3.6}deg` } as CSSProperties}
      aria-label={`完成 ${percent}%`}
    >
      <span>{percent}%</span>
    </span>
  );
}

function ProgressBar({ percent, done, total }: { percent: number; done: number; total: number }) {
  return (
    <div className="atlas-progress">
      <div className="atlas-progress-track">
        <span style={{ width: `${percent}%` }} />
      </div>
      <div className="atlas-progress-caption">
        <span>{done} / {total} 节已完成</span>
        <span>{percent}%</span>
      </div>
    </div>
  );
}

function useAtlasPages(): Pages {
  const [pages, setPages] = useState<Pages>({});
  useEffect(() => {
    setPages(loadStudyState().pages);
    return subscribeStudy((state) => setPages(state.pages));
  }, []);
  return pages;
}

function stageMapHref(stage: AtlasStage) {
  return `/mindmap/stage/s${stage.no}/`;
}
function stagePageHref(stage: AtlasStage) {
  return `/stage/s${stage.no}/`;
}
function chapterMapHref(chapter: AtlasChapter) {
  return `/mindmap/chapter/${chapter.code}/`;
}

export function LearningAtlas({ mode, stages = [], focusStage, focusChapter, college }: LearningAtlasProps) {
  const pages = useAtlasPages();
  const allStages = useMemo(() => (focusStage ? [focusStage] : stages), [focusStage, stages]);

  const [selectedStage, setSelectedStage] = useState(() => focusStage?.no ?? allStages[0]?.no ?? 1);
  const [selectedChapter, setSelectedChapter] = useState(
    () => focusChapter?.code ?? focusStage?.chapters[0]?.code ?? college?.chapters[0]?.code ?? allStages[0]?.chapters[0]?.code ?? '',
  );
  const [selectedSection, setSelectedSection] = useState(
    () => focusChapter?.sections[0]?.id ?? focusStage?.chapters[0]?.sections[0]?.id ?? '',
  );
  const [query, setQuery] = useState('');

  const currentStage = allStages.find((stage) => stage.no === selectedStage) ?? allStages[0];
  const currentChapter =
    focusChapter ??
    currentStage?.chapters.find((chapter) => chapter.code === selectedChapter) ??
    college?.chapters.find((chapter) => chapter.code === selectedChapter) ??
    currentStage?.chapters[0] ??
    college?.chapters[0];
  const currentSection = currentChapter?.sections.find((section) => section.id === selectedSection) ?? currentChapter?.sections[0];

  const searchIndex = useMemo<SearchEntry[]>(() => {
    const entries: SearchEntry[] = [];
    if (mode === 'root' || mode === 'stage' || mode === 'college') {
      for (const stage of allStages) {
        entries.push({
          id: `stage-${stage.no}`,
          label: `${stage.short} ${stage.name}`,
          meta: `${stage.chapters.length} 章 · ${stage.chapters.length * 10} 节`,
          href: stageMapHref(stage),
        });
      }
    }
    const chapters = mode === 'chapter' && focusChapter
      ? [focusChapter]
      : mode === 'college' && college
        ? college.chapters
        : allStages.flatMap((stage) => stage.chapters);
    for (const chapter of chapters) {
      entries.push({
        id: `chapter-${chapter.code}`,
        label: `${chapter.code} ${chapter.title}`,
        meta: `${chapter.stageName} · ${chapter.sections.length} 节`,
        href: mode === 'chapter' ? chapter.href : chapterMapHref(chapter),
      });
    }
    if (mode === 'stage' || mode === 'chapter' || mode === 'college') {
      for (const chapter of chapters) {
        for (const section of chapter.sections) {
          entries.push({
            id: `section-${section.id}`,
            label: `${String(section.order).padStart(2, '0')} ${section.title}`,
            meta: `${chapter.code} · ${section.roleLabel}`,
            href: section.href,
          });
        }
      }
    }
    return entries;
  }, [allStages, college, focusChapter, mode]);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    return searchIndex
      .filter((entry) => `${entry.label} ${entry.meta}`.toLowerCase().includes(needle))
      .slice(0, 9);
  }, [query, searchIndex]);

  const scopeSections = useMemo(
    () =>
      mode === 'chapter'
        ? currentChapter?.sections ?? []
        : mode === 'college'
          ? college?.chapters.flatMap((chapter) => chapter.sections) ?? []
          : allStages.flatMap((stage) => stage.chapters.flatMap((chapter) => chapter.sections)),
    [allStages, college, currentChapter, mode],
  );
  const totalSummary = summarize(scopeSections, pages);
  const stageSummary = currentStage ? summarize(currentStage.chapters.flatMap((chapter) => chapter.sections), pages) : null;
  const chapterSummary = currentChapter ? summarize(currentChapter.sections, pages) : null;
  const sectionStatus: Status = currentSection ? (pages[currentSection.id]?.status ?? 'none') : 'none';

  function revealDetailOnMobile() {
    if (typeof window === 'undefined' || !window.matchMedia('(max-width: 1100px)').matches) return;
    window.requestAnimationFrame(() => {
      document.getElementById('atlas-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  function selectStage(stage: AtlasStage) {
    setSelectedStage(stage.no);
    setSelectedChapter(stage.chapters[0]?.code ?? '');
    setSelectedSection(stage.chapters[0]?.sections[0]?.id ?? '');
    revealDetailOnMobile();
  }

  function selectChapter(chapter: AtlasChapter) {
    setSelectedChapter(chapter.code);
    setSelectedSection(chapter.sections[0]?.id ?? '');
    revealDetailOnMobile();
  }

  const modeLabel =
    mode === 'root' ? '六阶总图' : mode === 'stage' ? `${currentStage?.short ?? ''} 阶段图` : mode === 'chapter' ? '章级路径图' : `${college?.title ?? ''} 学院图`;

  return (
    <div className="atlas-shell not-prose">
      <div className="atlas-toolbar">
        <div className="atlas-search">
          <Search size={17} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={mode === 'chapter' ? '搜索本节标题、角色…' : '搜索阶段、章、节…'}
            aria-label="搜索学习地图"
          />
          {query ? (
            <button type="button" className="atlas-search-clear" onClick={() => setQuery('')} aria-label="清除搜索">
              <X size={15} />
            </button>
          ) : null}
          {query ? (
            <div className="atlas-search-results">
              {results.length ? (
                results.map((result) => (
                  <Link key={result.id} href={result.href} className="atlas-result">
                    <span className="atlas-result-label">{result.label}</span>
                    <span className="atlas-result-meta">{result.meta}</span>
                    <ArrowUpRight size={14} />
                  </Link>
                ))
              ) : (
                <div className="atlas-empty-result">没有找到「{query}」</div>
              )}
            </div>
          ) : null}
        </div>
        <div className="atlas-toolbar-stats">
          <span><Layers size={15} /> {mode === 'root' ? '6 阶 · 100 章' : modeLabel}</span>
          <span className="atlas-toolbar-divider" />
          <span className="atlas-toolbar-progress">{totalSummary.done} / {totalSummary.total} 节完成</span>
        </div>
      </div>

      <div className="atlas-layout">
        <section className="atlas-canvas" aria-label={modeLabel}>
          <header className="atlas-canvas-head">
            <div>
              <span className="atlas-eyebrow">{mode === 'root' ? 'LEARNING ATLAS' : modeLabel}</span>
              <h2>{mode === 'root' ? '先定位，再出发' : mode === 'stage' ? currentStage?.name : mode === 'chapter' ? currentChapter?.title : college?.title}</h2>
              <p>
                {mode === 'root'
                  ? '六个阶段按顺序铺开，点一个阶段查看它的全部章节，再逐层进入章与节。'
                  : mode === 'stage'
                    ? `本阶 ${currentStage?.chapters.length ?? 0} 章，按学院分布。点一章查看 10 节。`
                    : mode === 'chapter'
                      ? '10 节固定顺序：前测 → 概念 → 机制 → 公式/口径 → 示范算账 → 引导练习 → 独立练习 → 案例 → 决策 → 证据。'
                      : '同一学院的章节分布在它覆盖的阶段内，纵向看能力如何上升。'}
              </p>
            </div>
            <ProgressRing percent={mode === 'root' ? totalSummary.percent : mode === 'stage' ? stageSummary?.percent ?? 0 : mode === 'chapter' ? chapterSummary?.percent ?? 0 : totalSummary.percent} size={62} />
          </header>

          {mode === 'root' ? (
            <div className="atlas-root-grid">
              {allStages.map((stage, index) => {
                const summary = summarize(stage.chapters.flatMap((chapter) => chapter.sections), pages);
                const isSelected = currentStage?.no === stage.no;
                return (
                  <button
                    type="button"
                    key={stage.no}
                    className={`atlas-stage-node${isSelected ? ' selected' : ''}`}
                    style={{ '--atlas-stage-color': stage.color } as CSSProperties}
                    onClick={() => selectStage(stage)}
                  >
                    <span className="atlas-stage-line" aria-hidden="true" />
                    <span className="atlas-stage-no">{String(index + 1).padStart(2, '0')}</span>
                    <div className="atlas-stage-node-head">
                      <div>
                        <span className="atlas-node-kicker">S{stage.no} · {stage.chapters.length} 章</span>
                        <h3>{stage.name}</h3>
                      </div>
                      <ProgressRing percent={summary.percent} size={48} />
                    </div>
                    <p>{stage.goal}</p>
                    <div className="atlas-node-stats">
                      <span>{stage.chapters.length} 章</span>
                      <span>{summary.total} 节</span>
                      <span>{Math.round(stage.chapters.reduce((sum, chapter) => sum + chapter.minutes, 0) / 60)} 小时</span>
                    </div>
                    <div className="atlas-stage-chapters">
                      {stage.chapters.slice(0, 4).map((chapter) => (
                        <span key={chapter.code}>{chapter.code}</span>
                      ))}
                      {stage.chapters.length > 4 ? <span>+{stage.chapters.length - 4}</span> : null}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : null}

          {mode === 'stage' || mode === 'college' ? (
            <div className="atlas-chapter-grid">
              {(mode === 'college' ? college?.chapters ?? [] : currentStage?.chapters ?? []).map((chapter, index) => {
                const summary = summarize(chapter.sections, pages);
                const isSelected = currentChapter?.code === chapter.code;
                return (
                  <button
                    type="button"
                    key={chapter.code}
                    className={`atlas-chapter-node${isSelected ? ' selected' : ''}`}
                    onClick={() => selectChapter(chapter)}
                  >
                    <span className="atlas-chapter-index">{String(index + 1).padStart(2, '0')}</span>
                    <div className="atlas-chapter-node-main">
                      <div className="atlas-chapter-node-head">
                        <span className="atlas-node-kicker">{chapter.code} · {mode === 'college' ? `S${chapter.stage}` : chapter.collegeTitle}</span>
                        <span className="atlas-node-percent">{summary.percent}%</span>
                      </div>
                      <h3>{chapter.title}</h3>
                      <div className="atlas-section-dots">
                        {chapter.sections.map((section) => (
                          <StatusDot key={section.id} status={(pages[section.id]?.status ?? 'none') as Status} />
                        ))}
                      </div>
                      <div className="atlas-node-stats">
                        <span>{chapter.sections.length} 节</span>
                        <span>{chapter.minutes} 分钟</span>
                        <span>{summary.done} 节完成</span>
                      </div>
                    </div>
                    <ArrowUpRight size={16} className="atlas-node-arrow" />
                  </button>
                );
              })}
            </div>
          ) : null}

          {mode === 'chapter' && currentChapter ? (
            <div className="atlas-section-path">
              <div className="atlas-path-header">
                <span className="atlas-node-kicker">{currentChapter.code} · {currentChapter.collegeTitle}</span>
                <span className="atlas-node-percent">{chapterSummary?.percent ?? 0}% 完成</span>
              </div>
              {currentChapter.sections.map((section) => {
                const status = (pages[section.id]?.status ?? 'none') as Status;
                const isSelected = currentSection?.id === section.id;
                return (
                  <button
                    type="button"
                    key={section.id}
                    className={`atlas-section-node atlas-section-${status}${isSelected ? ' selected' : ''}`}
                    onClick={() => {
                      setSelectedSection(section.id);
                      revealDetailOnMobile();
                    }}
                  >
                    <span className="atlas-section-rail">
                      <span className="atlas-section-number">{String(section.order).padStart(2, '0')}</span>
                    </span>
                    <span className="atlas-section-node-main">
                      <span className="atlas-node-kicker">{section.roleLabel}</span>
                      <h3>{section.title}</h3>
                      <span className="atlas-section-meta"><Clock3 size={13} /> {section.minutes} 分钟</span>
                    </span>
                    <span className="atlas-section-status">
                      <StatusDot status={status} />
                      {statusLabel(status)}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}

          <div className="atlas-legend">
            <span><StatusDot status="none" /> 未开始</span>
            <span><StatusDot status="learning" /> 学习中</span>
            <span><StatusDot status="review" /> 待复习</span>
            <span><StatusDot status="done" /> 已完成</span>
            <span className="atlas-legend-note">进度保存在本机</span>
          </div>
        </section>

        <aside id="atlas-detail" className="atlas-detail" aria-label="所选节点详情">
          {mode === 'root' && currentStage ? (
            <>
              <div className="atlas-detail-head">
                <span className="atlas-eyebrow">S{currentStage.no} · 阶段</span>
                <ProgressRing percent={stageSummary?.percent ?? 0} size={48} />
              </div>
              <h2>{currentStage.name}</h2>
              <p className="atlas-detail-desc">{currentStage.goal}</p>
              <div className="atlas-detail-stats">
                <span>{currentStage.chapters.length} 章</span>
                <span>{stageSummary?.total ?? 0} 节</span>
                <span>{Math.round(currentStage.chapters.reduce((sum, chapter) => sum + chapter.minutes, 0) / 60)} 小时</span>
              </div>
              <ProgressBar percent={stageSummary?.percent ?? 0} done={stageSummary?.done ?? 0} total={stageSummary?.total ?? 0} />
              <div className="atlas-detail-block">
                <span className="atlas-detail-label"><Target size={14} /> 毕业能力</span>
                <p>{currentStage.graduation}</p>
              </div>
              <div className="atlas-detail-block">
                <span className="atlas-detail-label"><BookOpen size={14} /> 本阶章节</span>
                <div className="atlas-detail-list">
                  {currentStage.chapters.slice(0, 5).map((chapter) => (
                    <Link key={chapter.code} href={chapterMapHref(chapter)}>
                      <span>{chapter.code} {chapter.title}</span>
                      <span>{summarize(chapter.sections, pages).percent}%</span>
                    </Link>
                  ))}
                  {currentStage.chapters.length > 5 ? <span className="atlas-detail-more">还有 {currentStage.chapters.length - 5} 章</span> : null}
                </div>
              </div>
              <div className="atlas-detail-actions">
                <Link href={stagePageHref(currentStage)} className="atlas-button atlas-button-primary">
                  进入阶段页 <ArrowRight size={15} />
                </Link>
                <Link href={stageMapHref(currentStage)} className="atlas-button">
                  <Map size={15} /> 阶段地图
                </Link>
              </div>
            </>
          ) : null}

          {(mode === 'stage' || mode === 'college') && currentChapter ? (
            <>
              <div className="atlas-detail-head">
                <span className="atlas-eyebrow">{currentChapter.code} · {mode === 'college' ? `S${currentChapter.stage}` : currentChapter.stageName}</span>
                <ProgressRing percent={chapterSummary?.percent ?? 0} size={48} />
              </div>
              <h2>{currentChapter.title}</h2>
              <p className="atlas-detail-desc">{currentChapter.collegeTitle} · 固定 {currentChapter.sections.length} 节，约 {currentChapter.minutes} 分钟。</p>
              <div className="atlas-detail-stats">
                <span>{currentChapter.sections.length} 节</span>
                <span>{chapterSummary?.done ?? 0} 节完成</span>
                <span>{currentChapter.minutes} 分钟</span>
              </div>
              <ProgressBar percent={chapterSummary?.percent ?? 0} done={chapterSummary?.done ?? 0} total={chapterSummary?.total ?? 0} />
              <div className="atlas-detail-block">
                <span className="atlas-detail-label"><BookOpen size={14} /> 十节目录</span>
                <div className="atlas-detail-list">
                  {currentChapter.sections.map((section) => {
                    const status = (pages[section.id]?.status ?? 'none') as Status;
                    return (
                      <Link key={section.id} href={section.href}>
                        <span>{String(section.order).padStart(2, '0')} {section.roleLabel}</span>
                        <StatusDot status={status} />
                      </Link>
                    );
                  })}
                </div>
              </div>
              <div className="atlas-detail-actions">
                <Link href={currentChapter.href} className="atlas-button atlas-button-primary">
                  进入章页 <ArrowRight size={15} />
                </Link>
                <Link href={currentChapter.sections[0]?.href ?? currentChapter.href} className="atlas-button">
                  <BookOpen size={15} /> 开始第 1 节
                </Link>
              </div>
            </>
          ) : null}

          {mode === 'chapter' && currentSection && currentChapter ? (
            <>
              <div className="atlas-detail-head">
                <span className="atlas-eyebrow">第 {String(currentSection.order).padStart(2, '0')} 节 · {currentSection.roleLabel}</span>
                <StatusDot status={sectionStatus} />
              </div>
              <h2>{currentSection.title}</h2>
              <p className="atlas-detail-desc">{currentSection.purpose || `在《${currentChapter.title}》里，这一节负责「${currentSection.roleLabel}」。`}</p>
              <div className="atlas-detail-stats">
                <span><Clock3 size={14} /> {currentSection.minutes} 分钟</span>
                <span>{statusLabel(sectionStatus)}</span>
                <span>{currentSection.order} / {currentChapter.sections.length}</span>
              </div>
              <div className="atlas-detail-block">
                <span className="atlas-detail-label"><Layers size={14} /> 当前节点</span>
                <p>{currentChapter.code} · {currentChapter.title}</p>
              </div>
              <div className="atlas-detail-actions">
                <Link href={currentSection.href} className="atlas-button atlas-button-primary">
                  进入本节 <ArrowRight size={15} />
                </Link>
                <Link href={currentChapter.href} className="atlas-button">
                  返回章页
                </Link>
              </div>
              <div className="atlas-detail-note">
                <Check size={15} /> 读完在节页点「标记完成」，这里会同步进度。
              </div>
            </>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

