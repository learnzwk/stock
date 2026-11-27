// @ts-nocheck
import { useEffect, useMemo, useRef, useState } from 'react';
import ForceGraph2D from 'react-force-graph-2d';

type GraphNode = {
  id: string;
  name: string;
  href: string;
  kind: 'stage' | 'chapter' | 'section' | 'term' | 'glossary' | 'appendix' | 'page';
};

type GraphLink = { source: string; target: string };

type Props = {
  graphData: { nodes: GraphNode[]; links: GraphLink[] };
};

const COLORS: Record<GraphNode['kind'], string> = {
  stage: '#b6822f',
  chapter: '#3f6f66',
  section: '#496b8a',
  term: '#7a5d8f',
  glossary: '#8a6a4a',
  appendix: '#687386',
  page: '#8a8f98',
};

export default function KnowledgeGraph({ graphData }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const graphRef = useRef<any>(null);
  const [size, setSize] = useState({ width: 900, height: 620 });
  const [hoverId, setHoverId] = useState<string | null>(null);

  const neighbors = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const link of graphData.links) {
      if (!map.has(link.source)) map.set(link.source, new Set());
      if (!map.has(link.target)) map.set(link.target, new Set());
      map.get(link.source)!.add(link.target);
      map.get(link.target)!.add(link.source);
    }
    return map;
  }, [graphData.links]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const width = Math.floor(entry.contentRect.width);
      setSize({ width, height: Math.max(520, Math.min(760, Math.round(window.innerHeight * 0.72))) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const graph = graphRef.current;
    if (!graph) return;
    graph.d3Force('charge')?.strength(-95);
    graph.d3Force('link')?.distance(42).strength(0.22);
  }, [graphData]);

  return (
    <div className="kg-shell" ref={wrapRef}>
      <div className="kg-legend" aria-hidden="true">
        <span><i className="kg-dot kg-dot--stage" />阶段</span>
        <span><i className="kg-dot kg-dot--chapter" />章节</span>
        <span><i className="kg-dot kg-dot--section" />小节</span>
        <span><i className="kg-dot kg-dot--term" />术语</span>
        <span><i className="kg-dot kg-dot--appendix" />附录</span>
      </div>
      <ForceGraph2D
        ref={graphRef}
        graphData={graphData}
        width={size.width}
        height={size.height}
        nodeId="id"
        nodeLabel="name"
        nodeRelSize={5}
        linkColor={(link: any) => {
          if (!hoverId) return 'rgba(145, 158, 171, 0.22)';
          const source = typeof link.source === 'object' ? link.source.id : link.source;
          const target = typeof link.target === 'object' ? link.target.id : link.target;
          return source === hoverId || target === hoverId ? 'rgba(182, 130, 47, 0.9)' : 'rgba(145, 158, 171, 0.08)';
        }}
        linkWidth={(link: any) => {
          if (!hoverId) return 0.55;
          const source = typeof link.source === 'object' ? link.source.id : link.source;
          const target = typeof link.target === 'object' ? link.target.id : link.target;
          return source === hoverId || target === hoverId ? 1.35 : 0.35;
        }}
        nodeCanvasObject={(node: any, ctx: CanvasRenderingContext2D, scale: number) => {
          const color = COLORS[node.kind] || COLORS.page;
          const dimmed = Boolean(hoverId && node.id !== hoverId && !neighbors.get(hoverId)?.has(node.id));
          const isHover = node.id === hoverId;
          const r = (node.kind === 'stage' ? 7 : node.kind === 'chapter' ? 5.8 : node.kind === 'term' ? 5 : 4.2) * (isHover ? 1.35 : 1);
          ctx.save();
          ctx.globalAlpha = dimmed ? 0.1 : 1;
          if (isHover) {
            const glow = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, r * 4);
            glow.addColorStop(0, color + 'aa');
            glow.addColorStop(1, color + '00');
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(node.x, node.y, r * 4, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.beginPath();
          ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
          ctx.strokeStyle = isHover ? '#fff' : 'rgba(255,255,255,0.4)';
          ctx.lineWidth = isHover ? 1.4 : 0.6;
          ctx.stroke();
          if (scale > 1.15 || isHover) {
            ctx.font = `${isHover ? 600 : 400} ${Math.max(8, 10 / scale)}px Geist, sans-serif`;
            ctx.fillStyle = '#39404d';
            ctx.textAlign = 'center';
            ctx.fillText(node.name, node.x, node.y + r + 9 / scale);
          }
          ctx.restore();
        }}
        nodePointerAreaPaint={(node: any, color: string, ctx: CanvasRenderingContext2D) => {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(node.x, node.y, 8, 0, Math.PI * 2);
          ctx.fill();
        }}
        onNodeHover={(node: any) => setHoverId(node?.id ?? null)}
        onNodeClick={(node: any) => {
          if (node?.href) window.location.href = node.href;
        }}
        cooldownTicks={140}
        d3AlphaDecay={0.028}
        d3VelocityDecay={0.35}
        backgroundColor="rgba(0,0,0,0)"
        showNavInfo={false}
      />
    </div>
  );
}
