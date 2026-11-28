import { useEffect, useMemo, useRef, useState } from 'react';
import ForceGraph2D from 'react-force-graph-2d';

const BASE = import.meta.env.BASE_URL;

export type Kind = 'stage' | 'chapter' | 'section' | 'term' | 'glossary' | 'entity' | 'appendix' | 'page';

export type GraphNode = {
  id: string;
  name: string;
  href: string;
  kind: Kind;
  orphan?: boolean;
  degree?: number;
};

export type GraphLink = { source: string; target: string; type?: string };

type Props = {
  graphData: { nodes: GraphNode[]; links: GraphLink[] };
  stats?: {
    nodes: number;
    edges?: number;
    semanticEdges: number;
    sequenceEdges?: number;
    orphans: number;
  };
};

const FALLBACK: Record<string, string> = {
  stage: '#7dd3fc',
  chapter: '#5eead4',
  section: '#94a3b8',
  term: '#c4b5fd',
  glossary: '#c4b5fd',
  entity: '#d8a7e8',
  appendix: '#d6b483',
  page: '#b8c1cf',
  orphan: '#566174',
};

const KIND_LABEL: Record<string, string> = {
  stage: '阶段',
  chapter: '章节',
  section: '小节',
  term: '术语',
  glossary: '术语分类',
  entity: '人物机构',
  appendix: '附录',
  page: '页面',
};

function cssVar(name: string, fallback: string) {
  if (typeof document === 'undefined') return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

function readPalette() {
  return {
    stage: cssVar('--graph-stage', FALLBACK.stage),
    chapter: cssVar('--graph-chapter', FALLBACK.chapter),
    section: cssVar('--graph-section', FALLBACK.section),
    term: cssVar('--graph-term', FALLBACK.term),
    glossary: cssVar('--graph-glossary', FALLBACK.glossary),
    entity: cssVar('--graph-entity', FALLBACK.entity),
    appendix: cssVar('--graph-appendix', FALLBACK.appendix),
    page: cssVar('--graph-page', FALLBACK.page),
    orphan: cssVar('--graph-orphan', FALLBACK.orphan),
    link: cssVar('--graph-link', 'rgba(125,211,252,0.16)'),
    ink: cssVar('--ink', '#edf1f7'),
    surface: cssVar('--surface-solid', '#121620'),
  };
}

function endpointId(endpoint: any): string {
  return typeof endpoint === 'object' && endpoint ? endpoint.id : String(endpoint);
}

function truncate(text: string, length = 20) {
  return text.length > length ? `${text.slice(0, length - 1)}…` : text;
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

type Palette = ReturnType<typeof readPalette>;

export default function KnowledgeGraph({ graphData, stats }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const graphRef = useRef<any>(null);
  const palette = useRef<Palette | null>(null);
  if (!palette.current) palette.current = readPalette();
  const hoverRef = useRef<{ id: string | null; start: number }>({ id: null, start: 0 });
  const [size, setSize] = useState({ width: 900, height: 640 });
  const [filter, setFilter] = useState<'all' | Kind>('all');
  const [showOrphans, setShowOrphans] = useState(true);
  const [selected, setSelected] = useState<GraphNode | null>(null);
  const [previewPos, setPreviewPos] = useState({ left: 16, top: 16 });
  const [reducedMotion, setReducedMotion] = useState(false);
  const hoverFrame = useRef<number | null>(null);

  useEffect(() => {
    setSelected(null);
  }, [filter, showOrphans]);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setReducedMotion(query.matches);
    apply();
    query.addEventListener('change', apply);
    return () => query.removeEventListener('change', apply);
  }, []);

  useEffect(
    () => () => {
      if (hoverFrame.current !== null) cancelAnimationFrame(hoverFrame.current);
    },
    [],
  );

  useEffect(() => {
    palette.current = readPalette();
    const observer = new MutationObserver(() => {
      palette.current = readPalette();
      graphRef.current?.refresh?.();
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const width = Math.floor(entry.contentRect.width);
      const height = Math.max(240, Math.floor(entry.contentRect.height) || 640);
      setSize({ width, height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const kindCounts = useMemo(() => {
    const counts: Record<string, number> = { all: graphData.nodes.length };
    for (const node of graphData.nodes) counts[node.kind] = (counts[node.kind] ?? 0) + 1;
    return counts;
  }, [graphData.nodes]);

  const data = useMemo(() => {
    let nodes = graphData.nodes.map((node) => ({ ...node }));
    if (filter !== 'all') nodes = nodes.filter((node) => node.kind === filter);
    if (!showOrphans) nodes = nodes.filter((node) => !node.orphan);
    const ids = new Set(nodes.map((node) => node.id));
    const links = graphData.links
      .filter((link) => ids.has(endpointId(link.source)) && ids.has(endpointId(link.target)))
      .map((link) => ({ ...link, source: endpointId(link.source), target: endpointId(link.target) }));
    return { nodes, links };
  }, [graphData, filter, showOrphans]);

  const neighbors = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const link of data.links) {
      const source = endpointId(link.source);
      const target = endpointId(link.target);
      if (!map.has(source)) map.set(source, new Set());
      if (!map.has(target)) map.set(target, new Set());
      map.get(source)!.add(target);
      map.get(target)!.add(source);
    }
    return map;
  }, [data.links]);

  useEffect(() => {
    const graph = graphRef.current;
    if (!graph) return;
    const timer = window.setTimeout(() => {
      graph.d3Force('charge')?.strength(-118).distanceMax(460);
      graph
        .d3Force('link')
        ?.distance((link: any) => (link.type === 'mentions' ? 38 : 52))
        .strength(0.22);
      graph.d3ReheatSimulation?.();
      graph.refresh?.();
    }, 40);
    return () => window.clearTimeout(timer);
  }, [data]);

  const updateHover = (node: any) => {
    const id = node?.id ?? null;
    hoverRef.current = { id, start: performance.now() };
    if (hoverFrame.current !== null) {
      cancelAnimationFrame(hoverFrame.current);
      hoverFrame.current = null;
    }
    // With autoPauseRedraw the canvas is idle after the engine cools down. A
    // single repaint would freeze the 380ms hover transition at its first
    // frame, so run a short invalidation loop while the highlight animates.
    const graph = graphRef.current;
    if (!graph) return;
    const refresh = () => {
      if (typeof graph.refresh === 'function') {
        graph.refresh();
        return;
      }
      const scale = typeof graph.zoom === 'function' ? graph.zoom() : null;
      if (typeof scale === 'number') graph.zoom(scale);
    };
    refresh();
    if (reducedMotion) return;
    const started = performance.now();
    const tick = () => {
      refresh();
      if (performance.now() - started < 420) {
        hoverFrame.current = requestAnimationFrame(tick);
      } else {
        hoverFrame.current = null;
      }
    };
    hoverFrame.current = requestAnimationFrame(tick);
  };

  return (
    <div className="kg-shell">
      <div className="kg-toolbar">
        <div className="kg-filters" role="group" aria-label="按类型筛选图谱">
          <button
            className={filter === 'all' ? 'is-active' : ''}
            onClick={() => setFilter('all')}
            type="button"
            aria-pressed={filter === 'all'}
          >
            全部 <b>{kindCounts.all ?? 0}</b>
          </button>
          {(['stage', 'chapter', 'section', 'term', 'glossary', 'entity', 'appendix', 'page'] as Kind[]).map((kind) =>
            kindCounts[kind] ? (
              <button
                key={kind}
                className={filter === kind ? 'is-active' : ''}
                onClick={() => setFilter(kind)}
                type="button"
                aria-pressed={filter === kind}
              >
                {KIND_LABEL[kind]} <b>{kindCounts[kind]}</b>
              </button>
            ) : null,
          )}
        </div>
        <button
          type="button"
          className={`kg-orphan-toggle ${showOrphans ? 'is-active' : ''}`}
          onClick={() => setShowOrphans((value) => !value)}
          aria-pressed={showOrphans}
          title="孤立节点没有任何真实关系，默认灰度显示"
        >
          孤立节点 <b>{stats?.orphans ?? graphData.nodes.filter((node) => node.orphan).length}</b>
        </button>
      </div>

      <div
        className="kg-canvas"
        ref={wrapRef}
        role="img"
        aria-label={`知识图谱：${graphData.nodes.length} 个页面节点，${graphData.links.length} 条显式连接；可用上方筛选按钮和结构化目录访问同一内容。`}
        aria-describedby="kg-hint"
      >
        <ForceGraph2D
          ref={graphRef}
          graphData={data}
          width={size.width}
          height={size.height}
          nodeId="id"
          nodeRelSize={5}
          backgroundColor="rgba(0,0,0,0)"
          autoPauseRedraw
          cooldownTicks={reducedMotion ? 40 : 180}
          d3AlphaDecay={0.026}
          d3VelocityDecay={0.32}
          linkCanvasObjectMode={() => 'replace'}
          linkCanvasObject={(link: any, ctx: CanvasRenderingContext2D) => {
            const source = typeof link.source === 'object' ? link.source : null;
            const target = typeof link.target === 'object' ? link.target : null;
            if (!source || !target || typeof source.x !== 'number' || typeof target.x !== 'number') return;
            const now = performance.now();
            const active = hoverRef.current.id;
            const progress = active ? (reducedMotion ? 1 : Math.min(1, (now - hoverRef.current.start) / 380)) : 0;
            const highlighted = Boolean(active && (source.id === active || target.id === active));
            const alpha = active ? (highlighted ? 0.95 : 0.1 + 0.9 * (1 - progress)) : 0.68;
            const sx = source.x;
            const sy = source.y;
            const tx = target.x;
            const ty = target.y;
            const bend = Math.abs(tx - sx) * 0.48 + 8;
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.bezierCurveTo(sx + bend, sy, tx - bend, ty, tx, ty);
            if (highlighted) {
              const gradient = ctx.createLinearGradient(sx, sy, tx, ty);
              const from = palette.current![source.kind as keyof Palette] || palette.current!.page;
              const to = palette.current![target.kind as keyof Palette] || palette.current!.page;
              gradient.addColorStop(0, from);
              gradient.addColorStop(1, to);
              ctx.strokeStyle = gradient;
              ctx.lineWidth = 1.55;
              ctx.shadowBlur = 10;
              ctx.shadowColor = palette.current!.stage;
              ctx.stroke();
              ctx.shadowBlur = 0;
              if (!reducedMotion) {
                ctx.setLineDash([5, 9]);
                ctx.lineDashOffset = -((now / 26) % 14);
                ctx.globalAlpha = 0.74 * progress;
                ctx.strokeStyle = palette.current!.ink;
                ctx.lineWidth = 1.1;
                ctx.stroke();
              }
            } else {
              ctx.strokeStyle = palette.current!.link;
              ctx.lineWidth = active ? 0.45 : 0.75;
              ctx.stroke();
            }
            ctx.restore();
          }}
          nodeCanvasObject={(node: any, ctx: CanvasRenderingContext2D, scale: number) => {
            if (typeof node.x !== 'number' || typeof node.y !== 'number') return;
            const now = performance.now();
            const active = hoverRef.current.id;
            const progress = active ? (reducedMotion ? 1 : Math.min(1, (now - hoverRef.current.start) / 380)) : 0;
            const isHover = node.id === active;
            const isNeighbor = Boolean(active && neighbors.get(active)?.has(node.id));
            const dimmed = Boolean(active && !isHover && !isNeighbor);
            const color = node.orphan
              ? palette.current!.orphan
              : palette.current![node.kind as keyof Palette] || palette.current!.page;
            const density = size.width < 640 ? 0.68 : 1.2;
            const base =
              (node.kind === 'stage' ? 8 : node.kind === 'chapter' ? 6.3 : node.kind === 'term' ? 5.4 : 4.5) * density;
            const radius = base * (isHover ? 1 + 0.3 * progress : 1);
            const alpha = dimmed ? 0.1 + 0.9 * (1 - progress) : node.orphan ? 0.62 : 1;
            ctx.save();
            ctx.globalAlpha = alpha;

            if (isHover) {
              const glow = ctx.createRadialGradient(node.x, node.y, radius * 0.4, node.x, node.y, radius * 4.4);
              glow.addColorStop(0, `${color}cc`);
              glow.addColorStop(0.35, `${color}55`);
              glow.addColorStop(1, `${color}00`);
              ctx.fillStyle = glow;
              ctx.beginPath();
              ctx.arc(node.x, node.y, radius * 4.4, 0, Math.PI * 2);
              ctx.fill();
            } else if (node.kind === 'stage' || node.kind === 'chapter' || node.kind === 'term') {
              const halo = ctx.createRadialGradient(node.x, node.y, radius * 0.8, node.x, node.y, radius * 2.5);
              halo.addColorStop(0, `${color}2e`);
              halo.addColorStop(1, `${color}00`);
              ctx.fillStyle = halo;
              ctx.beginPath();
              ctx.arc(node.x, node.y, radius * 2.5, 0, Math.PI * 2);
              ctx.fill();
            }

            if (isNeighbor) {
              ctx.beginPath();
              ctx.arc(node.x, node.y, radius + 2.4, 0, Math.PI * 2);
              ctx.strokeStyle = `${color}33`;
              ctx.lineWidth = 1;
              ctx.stroke();
            }

            const sphere = ctx.createRadialGradient(
              node.x - radius * 0.35,
              node.y - radius * 0.4,
              0,
              node.x,
              node.y,
              radius,
            );
            sphere.addColorStop(0, `${color}f2`);
            sphere.addColorStop(0.68, color);
            sphere.addColorStop(1, `${color}aa`);
            ctx.beginPath();
            ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
            ctx.fillStyle = sphere;
            ctx.fill();
            ctx.strokeStyle = isHover ? palette.current!.ink : node.orphan ? `${color}55` : `${color}cc`;
            ctx.lineWidth = isHover ? 1.5 : 0.7;
            if (node.orphan) ctx.setLineDash([2, 3]);
            ctx.stroke();
            ctx.setLineDash([]);

            if (isHover) {
              ctx.beginPath();
              ctx.arc(node.x, node.y, radius + 5.5, 0, Math.PI * 2);
              ctx.strokeStyle = `${color}55`;
              ctx.lineWidth = 1;
              ctx.stroke();
            }

            if (isHover || scale > 1.75 || (node.kind === 'stage' && scale > 0.8)) {
              const label = truncate(node.name, isHover ? 24 : 18);
              const fontSize = Math.max(8, 10.5 / scale);
              ctx.font = `600 ${fontSize}px Geist, "Geist Variable", sans-serif`;
              const textWidth = ctx.measureText(label).width;
              const padX = 5 / scale;
              const padY = 3 / scale;
              const labelY = node.y + radius + 7 / scale;
              ctx.globalAlpha = alpha * (isHover ? 0.95 : 0.72);
              roundedRect(
                ctx,
                node.x - textWidth / 2 - padX,
                labelY,
                textWidth + padX * 2,
                fontSize + padY * 2,
                4 / scale,
              );
              ctx.fillStyle = palette.current!.surface;
              ctx.fill();
              ctx.strokeStyle = `${color}44`;
              ctx.lineWidth = 0.7 / scale;
              ctx.stroke();
              ctx.fillStyle = palette.current!.ink;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'top';
              ctx.fillText(label, node.x, labelY + padY);
            }
            ctx.restore();
          }}
          nodePointerAreaPaint={(node: any, color: string, ctx: CanvasRenderingContext2D) => {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(node.x, node.y, 9, 0, Math.PI * 2);
            ctx.fill();
          }}
          onNodeHover={updateHover}
          onEngineStop={() => graphRef.current?.refresh?.()}
          nodeLabel={() => ''}
          linkLabel={() => ''}
          onNodeClick={(node: any) => {
            if (!node?.href) return;
            if (node.kind === 'term' || node.kind === 'glossary') {
              const point = graphRef.current?.graph2ScreenCoords(node.x, node.y) ?? { x: 20, y: 20 };
              const width = 300;
              const offsetX = wrapRef.current?.offsetLeft ?? 0;
              const offsetY = wrapRef.current?.offsetTop ?? 0;
              setPreviewPos({
                left: Math.max(12, Math.min(offsetX + point.x + 18, offsetX + size.width - width - 12)),
                top: Math.max(64, Math.min(offsetY + point.y - 50, offsetY + size.height - 180)),
              });
              setSelected(node);
              return;
            }
            window.location.href = node.href;
          }}
          onBackgroundClick={() => setSelected(null)}
        />
      </div>

      {selected && (
        <aside className="kg-preview" style={previewPos} onMouseLeave={() => setSelected(null)}>
          <button type="button" className="kg-preview__close" onClick={() => setSelected(null)} aria-label="关闭预览">
            ×
          </button>
          <span className="kg-preview__kind">{KIND_LABEL[selected.kind] ?? '页面'}</span>
          <h3>{selected.name}</h3>
          <p>
            {selected.orphan
              ? '暂无真实关联，以灰度节点显示。'
              : `与 ${selected.degree ?? neighbors.get(selected.id)?.size ?? 0} 个节点直接相连。`}
          </p>
          <a href={selected.href}>
            打开定义页 <span aria-hidden="true">↗</span>
          </a>
        </aside>
      )}

      <div className="kg-legend" aria-hidden="true">
        <span>
          <i className="kg-dot kg-dot--stage" />
          阶段
        </span>
        <span>
          <i className="kg-dot kg-dot--chapter" />
          章节
        </span>
        <span>
          <i className="kg-dot kg-dot--section" />
          小节
        </span>
        <span>
          <i className="kg-dot kg-dot--term" />
          术语
        </span>
        <span>
          <i className="kg-dot kg-dot--glossary" />
          术语分类
        </span>
        <span>
          <i className="kg-dot kg-dot--entity" />
          人物/机构
        </span>
        <span>
          <i className="kg-dot kg-dot--appendix" />
          附录
        </span>
        <span>
          <i className="kg-dot kg-dot--page" />
          页面
        </span>
        <span>
          <i className="kg-dot kg-dot--orphan" />
          孤立
        </span>
      </div>
      <div className="kg-hint" id="kg-hint">
        悬停节点高亮邻居 · 滚轮缩放 · 拖动探索 · 键盘用户可用 <a href={`${BASE}stage/1/`}>阶与章</a> 或{' '}
        <a href={`${BASE}glossary/`}>术语速查</a> 访问同一内容
      </div>
    </div>
  );
}
