/**
 * flowchart renderer — layered layout with straight-ish cubic edges.
 *
 * Nodes are assigned a layer by longest path from a source (Kahn order), then distributed
 * symmetrically inside their layer. TD stacks layers vertically, LR horizontally; the same
 * geometry function is used with the axes swapped.
 */
import type { DiagramFactory, iFlowEdge, iFlowNode } from "../Diagram.engine";
import type { iFlowchartParseResult } from "../engines/flowchart";

const PAD = 24;
const GAP_X = 40;
const GAP_Y = 62;
const WIDTH = 138;
const HEIGHT = 48;
const DECISION_WIDTH = 116;
const DECISION_HEIGHT = 76;

interface Placed {
  node: iFlowNode;
  cx: number;
  cy: number;
  w: number;
  h: number;
}

let markerSeq = 0;

export function renderFlowchart(ast: iFlowchartParseResult, make: DiagramFactory): SVGElement {
  const nodes = ast.nodes;
  const size = (node: iFlowNode) =>
    node.shape === "decision" ? { w: DECISION_WIDTH, h: DECISION_HEIGHT } : { w: WIDTH, h: HEIGHT };

  const layers = layerOf(nodes, ast.edges);
  const placed = new Map<string, Placed>();

  const horizontal = ast.direction === "LR";
  const layerCount = layers.length;
  const layerSpan = (index: number) => {
    const member = layers[index];
    const gap = horizontal ? GAP_Y : GAP_X;
    const extent = member.reduce((sum, node) => sum + (horizontal ? size(node).h : size(node).w), 0);
    return { extent: extent + Math.max(member.length - 1, 0) * gap, gap };
  };

  const trackExtent = Math.max(...layers.map((_, index) => layerSpan(index).extent), 1);
  const step = (horizontal ? DECISION_WIDTH : DECISION_HEIGHT) + (horizontal ? GAP_X + 60 : GAP_Y + 8);

  // A TD diagram is naturally narrow; without a floor the sheet's `width: 100%` would blow
  // its height up. The floor keeps the aspect ratio readable at a full-width container.
  const naturalWidth = horizontal ? PAD * 2 + (layerCount - 1) * step + DECISION_WIDTH : trackExtent + PAD * 2;
  const width = Math.max(naturalWidth, 420);
  const height = horizontal ? trackExtent + PAD * 2 : PAD * 2 + (layerCount - 1) * (HEIGHT + GAP_Y) + DECISION_HEIGHT;

  layers.forEach((member, layerIndex) => {
    const span = layerSpan(layerIndex);
    let cursor = horizontal ? PAD : (width - span.extent) / 2;

    for (const node of member) {
      const { w, h } = size(node);
      const cx = horizontal ? PAD + layerIndex * step + w / 2 : cursor + w / 2;
      const cy = horizontal ? cursor + h / 2 : PAD + layerIndex * (HEIGHT + GAP_Y) + h / 2;
      placed.set(node.id, { node, cx, cy, w, h });
      cursor += (horizontal ? h : w) + span.gap;
    }
  });

  const svg = make.svg("svg", {
    viewBox: `0 0 ${Math.round(width)} ${Math.round(height)}`,
    class: "diagram-svg",
    role: "img",
    "aria-label": "Flowchart",
  });

  const markerId = `diagram-flow-arrow-${++markerSeq}`;
  const defs = make.svg("defs");
  const marker = make.svg("marker", {
    id: markerId,
    viewBox: "0 0 10 10",
    refX: 9,
    refY: 5,
    markerWidth: 8,
    markerHeight: 8,
    orient: "auto-start-reverse",
  });
  marker.appendChild(make.svg("path", { d: "M 0 0 L 10 5 L 0 10 z", class: "diagram-arrow" }));
  defs.appendChild(marker);
  svg.appendChild(defs);

  for (const edge of ast.edges) {
    const from = placed.get(edge.from);
    const to = placed.get(edge.to);
    if (!from || !to) continue;
    svg.appendChild(edgePath(make, from, to, edge, horizontal, markerId));
  }

  for (const item of placed.values()) svg.appendChild(nodeShape(make, item));

  return svg;
}

/** Longest-path layering; a cycle is broken at the first node that never reaches indegree 0. */
function layerOf(nodes: iFlowNode[], edges: iFlowEdge[]): iFlowNode[][] {
  const ids = nodes.map((node) => node.id);
  const known = new Set(ids);
  const outgoing = new Map<string, string[]>(ids.map((id) => [id, []]));
  const indegree = new Map<string, number>(ids.map((id) => [id, 0]));

  for (const edge of edges) {
    if (!known.has(edge.from) || !known.has(edge.to) || edge.from === edge.to) continue;
    outgoing.get(edge.from)!.push(edge.to);
    indegree.set(edge.to, (indegree.get(edge.to) ?? 0) + 1);
  }

  const level = new Map<string, number>(ids.map((id) => [id, 0]));
  const queue = ids.filter((id) => (indegree.get(id) ?? 0) === 0);
  const visited = new Set<string>();

  while (queue.length) {
    const id = queue.shift()!;
    if (visited.has(id)) continue;
    visited.add(id);

    for (const next of outgoing.get(id) ?? []) {
      level.set(next, Math.max(level.get(next) ?? 0, (level.get(id) ?? 0) + 1));
      indegree.set(next, (indegree.get(next) ?? 1) - 1);
      if ((indegree.get(next) ?? 0) === 0) queue.push(next);
    }
  }

  // A cycle leaves nodes unvisited: they go one layer past their longest known neighbour.
  let fallback = Math.max(...levels(level)) + 1;
  for (const id of ids) {
    if (visited.has(id)) continue;
    level.set(id, fallback);
    visited.add(id);
    fallback++;
  }

  const rows: iFlowNode[][] = [];
  for (const node of nodes) {
    const index = level.get(node.id) ?? 0;
    (rows[index] ??= []).push(node);
  }
  return rows.filter(Boolean);
}

function levels(level: Map<string, number>): number[] {
  return level.size ? [...level.values()] : [0];
}

function nodeShape(make: DiagramFactory, item: Placed): SVGElement {
  const { node, cx, cy, w, h } = item;

  if (node.shape === "decision") {
    const points = [
      `${cx},${cy - h / 2}`,
      `${cx + w / 2},${cy}`,
      `${cx},${cy + h / 2}`,
      `${cx - w / 2},${cy}`,
    ].join(" ");
    return withText(make, make.svg("polygon", { points, class: "diagram-node" }), node.label, cx, cy);
  }

  const rect = make.svg("rect", {
    x: cx - w / 2,
    y: cy - h / 2,
    width: w,
    height: h,
    rx: node.shape === "rounded" ? h / 2 : 6,
    class: "diagram-node",
  });
  return withText(make, rect, node.label, cx, cy);
}

function withText(make: DiagramFactory, shape: SVGElement, text: string, cx: number, cy: number): SVGElement {
  const group = make.svg("g");
  group.appendChild(shape);
  const label = make.svg("text", { x: cx, y: cy + 4, class: "diagram-text", "text-anchor": "middle" });
  label.appendChild(make.text(text));
  group.appendChild(label);
  return group;
}

function edgePath(
  make: DiagramFactory,
  from: Placed,
  to: Placed,
  edge: iFlowEdge,
  horizontal: boolean,
  markerId: string,
): SVGElement {
  const group = make.svg("g");

  const x1 = horizontal ? from.cx + from.w / 2 : from.cx;
  const y1 = horizontal ? from.cy : from.cy + from.h / 2;
  const x2 = horizontal ? to.cx - to.w / 2 : to.cx;
  const y2 = horizontal ? to.cy : to.cy - to.h / 2;

  const bend = horizontal
    ? `C ${x1 + (x2 - x1) / 2} ${y1}, ${x2 - (x2 - x1) / 2} ${y2}, ${x2} ${y2}`
    : `C ${x1} ${y1 + (y2 - y1) / 2}, ${x2} ${y2 - (y2 - y1) / 2}, ${x2} ${y2}`;

  group.appendChild(
    make.svg("path", {
      d: `M ${x1} ${y1} ${bend}`,
      class: "diagram-edge",
      "marker-end": `url(#${markerId})`,
    }),
  );

  if (edge.label) {
    const label = make.svg("text", {
      x: (x1 + x2) / 2,
      y: (y1 + y2) / 2 - 6,
      class: "diagram-label",
      "text-anchor": "middle",
    });
    label.appendChild(make.text(edge.label));
    group.appendChild(label);
  }

  return group;
}
