"use client";

import { useMemo } from "react";
import {
  Background,
  Controls,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { useTheme } from "@/components/ui/ThemeProvider";
import type { DagNode, RoadmapEdge } from "./types";

interface Props {
  nodes: DagNode[];
  edges: RoadmapEdge[];
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
}

type MilestoneNode = Node<
  { milestone: DagNode; isSelected: boolean; onSelect: (id: string) => void },
  "milestone"
>;

type BadgeTone = "indigo" | "emerald" | "amber" | "slate";

const TIERS = ["foundational", "core", "advanced"];
const COLUMN_WIDTH = 340;
const ROW_HEIGHT = 200;

function statusOf(node: DagNode): { label: string; tone: BadgeTone } {
  if (node.needs_remediation) return { label: "Bridge Needed", tone: "amber" };
  if (node.completed) return { label: "Completed", tone: "emerald" };
  if (node.unlocked) return { label: "Ready", tone: "indigo" };
  return { label: "Advisory Lock", tone: "slate" };
}

function MilestoneCard({ data }: NodeProps<MilestoneNode>) {
  const { milestone, isSelected, onSelect } = data;
  const status = statusOf(milestone);
  const confidence = milestone.confidence ?? milestone.confidence_rating;

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(milestone.id);
        }
      }}
      className="w-[240px] cursor-pointer rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500"
    >
      <Handle type="target" position={Position.Left} isConnectable={false} />
      <Card
        className={`flex h-[150px] flex-col justify-between gap-2 overflow-hidden p-3 ${
          isSelected ? "ring-2 ring-brand-600" : ""
        }`}
      >
        <p className="line-clamp-2 text-sm font-semibold leading-snug" title={milestone.title}>
          {milestone.title}
        </p>
        <p className="text-xs opacity-70">{milestone.estimated_hours} h estimated</p>
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge tone={status.tone}>{status.label}</Badge>
          {confidence !== null && (
            <Badge tone="indigo">Confidence {confidence}/5</Badge>
          )}
        </div>
      </Card>
      <Handle type="source" position={Position.Right} isConnectable={false} />
    </div>
  );
}

const nodeTypes = { milestone: MilestoneCard };

/**
 * Tiers run left to right. A tier with internal dependencies splits into
 * sub-columns, so an edge never has to loop back within one column.
 */
function layout(nodes: DagNode[], edges: RoadmapEdge[]) {
  const tierOf = (n: DagNode) => {
    const i = TIERS.indexOf(n.difficulty_tier.toLowerCase());
    return i >= 0 ? i : TIERS.indexOf(n.tier);
  };
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const parents = new Map<string, string[]>();
  for (const e of edges) {
    if (byId.has(e.source) && byId.has(e.target)) {
      parents.set(e.target, [...(parents.get(e.target) ?? []), e.source]);
    }
  }

  const depthCache = new Map<string, number>();
  const depthInTier = (id: string): number => {
    const cached = depthCache.get(id);
    if (cached !== undefined) return cached;
    depthCache.set(id, 0); // guards against cycles in bad data
    const tier = tierOf(byId.get(id)!);
    const depth = Math.max(
      0,
      ...(parents.get(id) ?? [])
        .filter((p) => tierOf(byId.get(p)!) === tier)
        .map((p) => depthInTier(p) + 1),
    );
    depthCache.set(id, depth);
    return depth;
  };

  const columns = new Map<number, DagNode[]>();
  for (const n of nodes) {
    const key = tierOf(n) * 1000 + depthInTier(n.id);
    columns.set(key, [...(columns.get(key) ?? []), n]);
  }

  const positions = new Map<string, { x: number; y: number }>();
  [...columns.keys()]
    .sort((a, b) => a - b)
    .forEach((key, column) => {
      // Order rows by the average height of each node's parents to reduce crossings.
      const weight = (n: DagNode) => {
        const ys = (parents.get(n.id) ?? []).flatMap((p) => positions.get(p)?.y ?? []);
        return ys.length ? ys.reduce((a, b) => a + b, 0) / ys.length : 0;
      };
      [...columns.get(key)!]
        .sort((a, b) => weight(a) - weight(b))
        .forEach((n, row) => positions.set(n.id, { x: column * COLUMN_WIDTH, y: row * ROW_HEIGHT }));
    });
  return positions;
}

export function RoadmapDagCanvas({ nodes, edges, selectedNodeId, onSelectNode }: Props) {
  const { theme } = useTheme();
  const positions = useMemo(() => layout(nodes, edges), [nodes, edges]);

  const flowNodes: MilestoneNode[] = nodes.map((n) => ({
    id: n.id,
    type: "milestone",
    position: positions.get(n.id)!,
    data: { milestone: n, isSelected: n.id === selectedNodeId, onSelect: onSelectNode },
  }));

  const flowEdges: Edge[] = edges.map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    type: "smoothstep",
    markerEnd: { type: MarkerType.ArrowClosed },
  }));

  return (
    <div className="h-[600px] w-full overflow-hidden rounded-lg border border-black/15 dark:border-white/15">
      <ReactFlow
        key={nodes.map((n) => n.id).join("|")} // refit when the role changes
        nodes={flowNodes}
        edges={flowEdges}
        nodeTypes={nodeTypes}
        onNodeClick={(_, node) => onSelectNode(node.id)}
        nodesDraggable={false}
        nodesConnectable={false}
        nodesFocusable={false}
        fitView
        minZoom={0.2}
      >
        <Background
          color={
            theme === "dark"
              ? "rgba(255, 255, 255, 0.12)"
              : "rgba(12, 13, 14, 0.14)"
          }
        />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}

export default RoadmapDagCanvas;