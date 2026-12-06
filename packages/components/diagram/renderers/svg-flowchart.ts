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
const MIN_WIDTH = 138;
const MIN_HEIGHT = 48;
const MAX_WIDTH = 280;
const DECISION_MIN_WIDTH = 116;
const DECISION_MIN_HEIGHT = 76;
/** A diamond spends its width on the slants, so its label needs extra room. */
const DECISION_EXTRA = 56;
/** Average advance of the 12px system sans in `Diagram.css`, in viewBox units. */
const CHAR_WIDTH = 6.6;
const LINE_HEIGHT = 16;
const PAD_X = 14;
const PAD_Y = 10;
const MAX_CHARS = 30;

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
  const sizes = new Map(nodes.map((node) => [node.id, sizeOf(node)]));
  const size = (node: iFlowNode) => sizes.get(node.id)!;

  const layers = layerOf(nodes, ast.edges);
  const placed = new Map<string, Placed>();

  const horizontal = ast.direction === "LR";

  // One band per layer, sized by its tallest (TD) or widest (LR) member: a wrapped label
  // grows its node, and the layer has to grow with it or the next layer draws over the text.
  const bands = layers.map((member) =>
    Math.max(...member.map((node) => (horizontal ? size(node).w : size(node).h)), 1),
  );
  const bandGap = horizontal ? GAP_X : GAP_Y;
  const bandsTotal =
    bands.reduce((sum, band) => sum + band, 0) + Math.max(bands.length - 1, 0) * bandGap;

  const extentOf = (member: iFlowNode[]) => {
    const gap = horizontal ? GAP_Y : GAP_X;
    const total = member.reduce((sum, node) => sum + (horizontal ? size(node).h : size(node).w), 0);
    return total + Math.max(member.length - 1, 0) * gap;
  };
  const trackExtent = Math.max(...layers.map(extentOf), 1);

  // A TD diagram is naturally narrow; without a floor the sheet's `width: 100%` would blow
  // its height up. The floor keeps the aspect ratio readable at a full-width container.
  const width = horizontal ? PAD * 2 + bandsTotal : Math.max(trackExtent + PAD * 2, 420);
  const height = horizontal ? Math.max(trackExtent + PAD * 2, 420) : PAD * 2 + bandsTotal;

  const bandStart = (index: number) => {
    let offset = PAD;
    for (let i = 0; i < index; i++) offset += bands[i] + bandGap;
    return offset;
  };

  layers.forEach((member, layerIndex) => {
    const gap = horizontal ? GAP_Y : GAP_X;
    const band = bandStart(layerIndex);
    let cursor = horizontal ? PAD : (width - extentOf(member)) / 2;

    for (const node of member) {
      const { w, h } = size(node);
      const cx = horizontal ? band + w / 2 : cursor + w / 2;
      const cy = horizontal ? cursor + h / 2 : band + h / 2;
      placed.set(node.id, { node, cx, cy, w, h });
      cursor += (horizontal ? h : w) + gap;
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

/**
 * Node box derived from the label, not the other way round.
 *
 * The renderer never touches `document`, so there is no measuring pass: the label is wrapped
 * on a character budget and the box is sized from the wrapped lines (average advance of the
 * CSS font). Long labels therefore grow their node instead of spilling out of it.
 */
function sizeOf(node: iFlowNode): { w: number; h: number; lines: string[] } {
  const lines = wrapLabel(node.label);
  const longest = Math.max(...lines.map((line) => line.length), 1);
  const textWidth = longest * CHAR_WIDTH;
  const textHeight = lines.length * LINE_HEIGHT;

  if (node.shape === "decision") {
    return {
      w: Math.max(DECISION_MIN_WIDTH, Math.min(MAX_WIDTH + DECISION_EXTRA, textWidth * 1.5 + DECISION_EXTRA)),
      h: Math.max(DECISION_MIN_HEIGHT, textHeight * 1.8 + 28),
      lines,
    };
  }

  return {
    w: Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, textWidth + PAD_X * 2)),
    h: Math.max(MIN_HEIGHT, textHeight + PAD_Y * 2),
    lines,
  };
}

/** Greedy word wrap; a single word longer than the budget is chunked. */
function wrapLabel(label: string, maxChars = MAX_CHARS): string[] {
  const words = String(label ?? "").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [""];

  const lines: string[] = [];
  let line = "";

  for (const word of words) {
    if (!line && word.length > maxChars) {
      for (let index = 0; index < word.length; index += maxChars) lines.push(word.slice(index, index + maxChars));
      continue;
    }

    const candidate = line ? `${line} ${word}` : word;
    if (candidate.length <= maxChars) {
      line = candidate;
      continue;
    }

    lines.push(line);
    line = word;
  }

  if (line) lines.push(line);
  return lines.length ? lines : [""];
}

function nodeShape(make: DiagramFactory, item: Placed): SVGElement {
  const { node, cx, cy, w, h } = item;
  const { lines } = sizeOf(node);

  if (node.shape === "decision") {
    const points = [
      `${cx},${cy - h / 2}`,
      `${cx + w / 2},${cy}`,
      `${cx},${cy + h / 2}`,
      `${cx - w / 2},${cy}`,
    ].join(" ");
    return withText(make, make.svg("polygon", { points, class: "diagram-node" }), lines, cx, cy);
  }

  const rect = make.svg("rect", {
    x: cx - w / 2,
    y: cy - h / 2,
    width: w,
    height: h,
    rx: node.shape === "rounded" ? h / 2 : 6,
    class: "diagram-node",
  });
  return withText(make, rect, lines, cx, cy);
}

function withText(make: DiagramFactory, shape: SVGElement, lines: string[], cx: number, cy: number): SVGElement {
  const group = make.svg("g");
  group.appendChild(shape);

  // One `tspan` per wrapped line, each anchored to the same centre `x`; `dy` stacks them so
  // the block stays vertically centred on the node.
  const label = make.svg("text", {
    x: cx,
    y: cy - ((lines.length - 1) * LINE_HEIGHT) / 2 + 4,
    class: "diagram-text",
    "text-anchor": "middle",
  });

  lines.forEach((line, index) => {
    const span = make.svg("tspan", { x: cx, dy: index === 0 ? 0 : LINE_HEIGHT });
    span.appendChild(make.text(line));
    label.appendChild(span);
  });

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
