import { useEffect, useMemo, useRef, useState } from 'react';
import { animated, useSpring } from '@react-spring/web';

const BASE = import.meta.env.BASE_URL;

type Section = { id: string; title: string; href: string };
type Chapter = {
  no: number;
  title: string;
  url: string;
  sectionCount: number;
  minutes: number;
  sections: Section[];
};
type Stage = {
  n: number;
  name: string;
  tag: string;
  goal: string;
  period: string;
  url: string;
  chapterCount: number;
  sectionCount: number;
  chapters: Chapter[];
};
type Props = {
  stages: Stage[];
  counts: { stages: number; chapters: number; sections: number; terms: number };
};

function ChapterRow({ chapter, open, onToggle }: { chapter: Chapter; open: boolean; onToggle: () => void }) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (!contentRef.current) return;
    const measure = () => setHeight(open ? (contentRef.current?.scrollHeight ?? 0) : 0);
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(contentRef.current);
    return () => resize.disconnect();
  }, [open]);

  const spring = useSpring({
    height,
    opacity: open ? 1 : 0,
    config: { tension: 250, friction: 30, mass: 0.9 },
  });

  return (
    <div className={`map-chapter ${open ? 'is-open' : ''}`}>
      <div className="map-chapter__row">
        <button
          type="button"
          className="map-chapter__toggle"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`sections-chapter-${chapter.no}`}
        >
          <span className="map-chapter__chevron" aria-hidden="true">
            <svg viewBox="0 0 12 12" width="12" height="12">
              <path d="M4 2.5 8 6l-4 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </span>
          <span className="map-chapter__no">{String(chapter.no).padStart(2, '0')}</span>
          <span className="map-chapter__title">{chapter.title}</span>
          <span className="map-chapter__meta">{chapter.sectionCount} 节</span>
        </button>
        <a className="map-chapter__jump" href={chapter.url} aria-label={`进入${chapter.title}`}>
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            <path
              d="M3 8h9M8.5 3.5 13 8l-4.5 4.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
        </a>
      </div>
      <animated.div
        id={`sections-chapter-${chapter.no}`}
        className="map-chapter__drawer"
        style={{ height: spring.height, opacity: spring.opacity }}
      >
        <div ref={contentRef} className="map-chapter__sections">
          {open &&
            chapter.sections.map((section) => (
              <a key={section.id} href={section.href} className="map-section">
                <span className="map-section__dot" aria-hidden="true" />
                <span>{section.title}</span>
              </a>
            ))}
        </div>
      </animated.div>
    </div>
  );
}

export default function KnowledgeMap({ stages, counts }: Props) {
  const [openChapter, setOpenChapter] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const visibleStages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return stages;
    return stages
      .map((stage) => {
        const chapters = stage.chapters.filter(
          (chapter) =>
            chapter.title.toLowerCase().includes(q) ||
            String(chapter.no).includes(q) ||
            chapter.sections.some((section) => section.title.toLowerCase().includes(q)),
        );
        return {
          ...stage,
          chapters,
          chapterCount: chapters.length,
          sectionCount: chapters.reduce((count, chapter) => count + chapter.sections.length, 0),
        };
      })
      .filter((stage) => stage.chapters.length > 0);
  }, [query, stages]);

  return (
    <div className="map-shell not-content">
      <div className="map-head">
        <div className="map-head__copy">
          <span className="map-eyebrow">KNOWLEDGE MAP / {counts.stages} 阶地图</span>
          <h3>从筑基到顶级交易者，一张可走的地图</h3>
          <p>
            只展示真实的 {counts.stages} 阶 / {counts.chapters} 章 / {counts.sections}{' '}
            节层级。点击章节展开小节；箭头直接进入章节页。
          </p>
        </div>
        <div className="map-head__tools">
          <div className="map-counts">
            <span>
              <b>{counts.stages}</b> 阶
            </span>
            <span>
              <b>{counts.chapters}</b> 章
            </span>
            <span>
              <b>{counts.sections}</b> 节
            </span>
          </div>
          <label className="map-search">
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
              <circle cx="7" cy="7" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.3" />
              <path d="m10.2 10.2 3 3" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索章节 / 小节"
              aria-label="搜索知识地图"
            />
          </label>
        </div>
      </div>

      <div className="map-board">
        {visibleStages.map((stage, index) => (
          <section key={stage.n} className={`map-lane stage-${stage.n}`} style={{ ['--lane-index' as string]: index }}>
            <a className="map-stage" href={stage.url}>
              <span className="map-stage__spine" aria-hidden="true">
                <span className="map-stage__dot">{String(stage.n).padStart(2, '0')}</span>
              </span>
              <span className="map-stage__copy">
                <span className="map-stage__kicker">STAGE {String(stage.n).padStart(2, '0')}</span>
                <strong>{stage.name}</strong>
                <span className="map-stage__tag">{stage.tag}</span>
                <span className="map-stage__meta">
                  {stage.chapterCount} 章 · {stage.sectionCount} 节
                </span>
              </span>
            </a>

            <div className="map-lane__chapters">
              {stage.chapters.map((chapter) => (
                <ChapterRow
                  key={chapter.url}
                  chapter={chapter}
                  open={openChapter === chapter.url}
                  onToggle={() => setOpenChapter(openChapter === chapter.url ? null : chapter.url)}
                />
              ))}
            </div>
          </section>
        ))}
        {visibleStages.length === 0 && (
          <div className="map-empty">
            <b>没有匹配的章节</b>
            <p>试试“均线”“仓位”“财报”或章节号。</p>
          </div>
        )}
      </div>

      <div className="map-foot">
        <span className="map-foot__pulse" aria-hidden="true" />
        <span>
          地图只表达层级，不制造概念关联。概念之间的真实连接在 <a href={`${BASE}graph/`}>知识图谱</a> 中。
        </span>
      </div>
    </div>
  );
}
