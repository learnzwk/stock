'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from '@/components/ui/Link';
import type { CSSProperties } from 'react';
import {
  Background,
  Controls,
  Handle,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from '@xyflow/react';
import { hierarchy, tree } from 'd3-hierarchy';
import type { MindTree } from '@/lib/mindmap';

interface MindNodeData extends Record<string, unknown> {
  label: string;
  kind: string;
  meta?: string;
  href?: string;
  color?: string;
}

type MindNode = Node<MindNodeData, 'mind'>;

const KIND_LABEL: Record<string, string> = {
  root: '总图',
  stage: '阶段',
  college: '学院',
  chapter: '章',
  section: '节',
};

function MindNodeView({ data }: NodeProps<MindNode>) {
  return (
    <div className={`mindmap-node ${data.kind}`} style={{ '--node-color': data.color ?? '#5eead4' } as CSSProperties}>
      <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
      <span className="k">{KIND_LABEL[data.kind] ?? data.kind}</span>
      <span className="t">{data.label}</span>
      {data.meta ? <span className="s">{data.meta}</span> : null}
      <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />
    </div>
  );
}

const nodeTypes = { mind: MindNodeView };

function MobileNode({ node, depth = 0 }: { node: MindTree; depth?: number }) {
  return (
    <div className={`mindmap-mobile-node depth-${Math.min(depth, 3)}`}>
      <Link href={node.href ?? '#'} className="mindmap-mobile-link">
        <span className="k">{KIND_LABEL[node.kind] ?? node.kind}</span>
        <strong>{node.label}</strong>
        {node.meta ? <span className="s">{node.meta}</span> : null}
      </Link>
      {node.children?.length ? (
        <div className="mindmap-mobile-children">
          {node.children.map((child) => (
            <MobileNode key={child.id} node={child} depth={depth + 1} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function MindMapMobile({ tree }: { tree: MindTree }) {
  return (
    <div className="mindmap-mobile" role="tree" aria-label="课程导图列表">
      <MobileNode node={tree} />
    </div>
  );
}


interface HierarchyDatum {
  id: string;
  label: string;
  kind: string;
  meta?: string;
  href?: string;
  color?: string;
  children?: HierarchyDatum[];
}

function toElements(root: MindTree): { nodes: MindNode[]; edges: Edge[] } {
  const rootDatum = root as unknown as HierarchyDatum;
  const rootHierarchy = hierarchy<HierarchyDatum>(rootDatum, (datum) => datum.children);
  const layout = tree<HierarchyDatum>().nodeSize([250, 180]);
  layout(rootHierarchy);

  const positions = new Map<string, { x: number; y: number }>();
  if (root.kind === 'root') {
    for (const node of rootHierarchy.descendants()) {
      positions.set(node.data.id, { x: node.x ?? 0, y: node.y ?? 0 });
    }
  } else {
    const children = rootHierarchy.descendants().filter((node) => node.depth === 1);
    const columns = root.kind === 'stage' ? 3 : 2;
    const spacingX = 260;
    const spacingY = 100;
    const startY = 130;
    positions.set(root.id, { x: 0, y: 0 });
    children.forEach((node, index) => {
      const col = index % columns;
      const row = Math.floor(index / columns);
      positions.set(node.data.id, {
        x: (col - (columns - 1) / 2) * spacingX,
        y: startY + row * spacingY,
      });
    });
  }

  const nodes: MindNode[] = rootHierarchy.descendants().map((node) => ({
    id: node.data.id,
    type: 'mind',
    position: positions.get(node.data.id) ?? { x: node.x ?? 0, y: node.y ?? 0 },
    data: {
      label: node.data.label,
      kind: node.data.kind,
      meta: node.data.meta,
      href: node.data.href,
      color: node.data.color,
    },
  }));

  const edges: Edge[] = rootHierarchy.links().map((link) => ({
    id: `${link.source.data.id}-${link.target.data.id}`,
    source: link.source.data.id,
    target: link.target.data.id,
    type: 'smoothstep',
    style: { stroke: 'rgba(148,163,184,0.28)', strokeWidth: 1.2 },
  }));

  return { nodes, edges };
}

export function MindMap({ tree }: { tree: MindTree }) {
  const elements = useMemo(() => toElements(tree), [tree]);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 700px)');
    const update = () => setIsMobile(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  if (isMobile) return <MindMapMobile tree={tree} />;

  return (
    <div className={`mindmap-shell${tree.kind === 'root' ? ' overview' : ''}`}>
      <ReactFlow
        nodes={elements.nodes}
        edges={elements.edges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.22 }}
        minZoom={0.25}
        maxZoom={1.6}
        nodesDraggable
        nodesConnectable={false}
        elementsSelectable
        proOptions={{ hideAttribution: true }}
        onInit={(instance) => {
          window.setTimeout(() => {
            const viewport = instance.getViewport();
            instance.setViewport({ ...viewport, y: 24 }, { duration: 0 });
          }, 60);
        }}
        onNodeClick={(_, node) => {
          const href = node.data.href;
          if (typeof href === 'string' && href) window.location.assign(href);
        }}
      >
        <Background gap={20} size={1} color="rgba(148,163,184,0.16)" />
        <Controls className="flow-controls" showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
