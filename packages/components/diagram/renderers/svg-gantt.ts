/**
 * gantt renderer — title, axis, task labels and proportional bars.
 *
 * The chart is a fixed drawing area; bars are a fraction of `max`, so a document that
 * changes its units keeps the same shape.
 */
import type { DiagramFactory } from "../Diagram.engine";
import type { iGanttParseResult } from "../engines/gantt";

const PAD = 20;
const LABEL_W = 190;
const CHART_W = 620;
const ROW = 30;
const AXIS_H = 24;

export function renderGantt(ast: iGanttParseResult, make: DiagramFactory): SVGElement {
  const top = PAD + (ast.title ? 22 : 0) + AXIS_H;
  const height = top + ast.tasks.length * ROW + PAD;
  const width = PAD * 2 + LABEL_W + CHART_W;

  const svg = make.svg("svg", {
    viewBox: `0 0 ${width} ${height}`,
    class: "diagram-svg",
    role: "img",
    "aria-label": ast.title ? `Gantt chart: ${ast.title}` : "Gantt chart",
  });

  if (ast.title) {
    const heading = make.svg("text", {
      x: PAD,
      y: PAD + 4,
      class: "diagram-text",
      "text-anchor": "start",
      "font-weight": "600",
    });
    heading.appendChild(make.text(ast.title));
    svg.appendChild(heading);
  }

  const chartLeft = PAD + LABEL_W;

  // Grid: quarter lines, with the 0/50/100 labels a reader checks the scale against.
  for (let step = 0; step <= 4; step++) {
    const fraction = step / 4;
    const x = chartLeft + fraction * CHART_W;

    svg.appendChild(
      make.svg("line", {
        x1: x,
        y1: top - AXIS_H + 6,
        x2: x,
        y2: height - PAD,
        class: "diagram-grid",
      }),
    );

    if (step % 2 === 0) {
      const tick = make.svg("text", {
        x,
        y: top - AXIS_H + 2,
        class: "diagram-label",
        "text-anchor": "middle",
      });
      tick.appendChild(make.text(`${Math.round(fraction * ast.max)}`));
      svg.appendChild(tick);
    }
  }

  ast.tasks.forEach((task, index) => {
    const y = top + index * ROW;

    const name = make.svg("text", {
      x: chartLeft - 10,
      y: y + ROW / 2 + 4,
      class: "diagram-text",
      "text-anchor": "end",
    });
    name.appendChild(make.text(task.name));
    svg.appendChild(name);

    const startX = chartLeft + (task.start / ast.max) * CHART_W;
    const barWidth = Math.max(2, ((task.end - task.start) / ast.max) * CHART_W);

    svg.appendChild(
      make.svg("rect", {
        x: startX,
        y: y + 6,
        width: barWidth,
        height: ROW - 12,
        rx: 3,
        class: "diagram-bar",
      }),
    );
  });

  return svg;
}
