import { useId, useMemo, useState } from 'react';

type Node = { id: string; name: string; kind: string; orphan?: boolean };
type Link = { source: string; target: string; type?: string };

type Props = {
  nodes: Node[];
  links: Link[];
  current: string;
};

const W = 360;
const H = 238;
const CX = 180;
const CY = 112;

const SHORT: Record<string, string> = {
  stage: '阶',
  chapter: '章',
  section: '节',
  term: '术语',
  glossary: '分类',
  entity: '人物/机构',
  appendix: '附录',
  page: '页面',
};

function truncate(text: string, length = 9) {
  return text.length > length ? `${text.slice(0, length - 1)}…` : text;
}

export default function LocalGraphView({ nodes, links, current }: Props) {
  const [hover, setHover] = useState<string | null>(null);
  const gradientId = `lgv-centre-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const layout = useMemo(() => {
    const centre = nodes.find((node) => node.id === current) ?? nodes[0];
    const neighbours = nodes.filter((node) => node.id !== centre?.id);
    const radius = neighbours.length <= 2 ? 64 : neighbours.length <= 6 ? 76 : 86;
    const points = new Map<
      string,
      { x: number; y: number; anchor: 'start' | 'middle' | 'end'; dx: number; dy: number }
    >();
    points.set(centre?.id ?? current, { x: CX, y: CY, anchor: 'middle', dx: 0, dy: 0 });
    neighbours.forEach((node, index) => {
      const angle = -Math.PI / 2 + (index * Math.PI * 2) / Math.max(neighbours.length, 1);
      const x = CX + Math.cos(angle) * radius;
      const y = CY + Math.sin(angle) * (radius * 0.78);
      let anchor: 'start' | 'middle' | 'end' = 'middle';
      let dx = 0;
      let dy = 13;
      if (x < CX - 24) {
        anchor = 'end';
        dx = -8;
        dy = 3;
      } else if (x > CX + 24) {
        anchor = 'start';
        dx = 8;
        dy = 3;
      } else if (y < CY) {
        dy = -11;
      }
      points.set(node.id, { x, y, anchor, dx, dy });
    });
    return { centre, neighbours, points, radius };
  }, [nodes, current]);

  if (!layout.centre) return null;
  const centreKind = layout.centre.kind;
  const centreColor = `var(--graph-${centreKind}, var(--graph-page))`;

  return (
    <div className="lgv">
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id={gradientId} cx="50%" cy="40%" r="65%">
            <stop offset="0%" stopColor={centreColor} stopOpacity="0.95" />
            <stop offset="100%" stopColor={centreColor} stopOpacity="0.45" />
          </radialGradient>
        </defs>

        {links.map((link, index) => {
          const from = layout.points.get(link.source);
          const to = layout.points.get(link.target);
          if (!from || !to) return null;
          const active = hover && (link.source === hover || link.target === hover);
          return (
            <line
              key={`${link.source}-${link.target}-${index}`}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              className={`lgv__edge${active ? ' is-active' : ''}${link.type === 'sequence' ? ' is-sequence' : ''}`}
            />
          );
        })}

        {layout.neighbours.map((node) => {
          const point = layout.points.get(node.id);
          if (!point) return null;
          const active = hover === node.id;
          return (
            <a
              key={node.id}
              href={node.id}
              tabIndex={-1}
              onMouseEnter={() => setHover(node.id)}
              onMouseLeave={() => setHover(null)}
            >
              <title>{`${SHORT[node.kind] ?? '页面'} · ${node.name}`}</title>
              <circle
                cx={point.x}
                cy={point.y}
                r={active ? 6.2 : 5}
                className={`lgv__node lgv__node--${node.kind}${node.orphan ? ' is-orphan' : ''}`}
              />
              <text
                x={point.x + point.dx}
                y={point.y + point.dy}
                textAnchor={point.anchor}
                className={`lgv__label${active ? ' is-active' : ''}`}
              >
                {truncate(node.name)}
              </text>
            </a>
          );
        })}

        <circle cx={CX} cy={CY} r={11} fill={`url(#${gradientId})`} className="lgv__centre" />
        <circle cx={CX} cy={CY} r={3.2} className="lgv__centre-dot" />
        <text x={CX} y={CY + 30} textAnchor="middle" className="lgv__centre-label">
          当前页
        </text>
      </svg>
    </div>
  );
}
