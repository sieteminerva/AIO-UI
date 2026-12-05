import { MAX_NODES } from "../Diagram.engine.js";
const TASK = /^(.+?)\s*:\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/;
export function parseGantt(lines) {
    let title;
    const tasks = [];
    for (const raw of lines) {
        const line = raw.trim();
        if (!line || line.startsWith("%%") || /^gantt\b/i.test(line))
            continue;
        const titled = line.match(/^title\s+(.+)$/i);
        if (titled) {
            title = titled[1].trim();
            continue;
        }
        if (/^section\s+/i.test(line))
            continue;
        const task = line.match(TASK);
        if (!task)
            continue;
        const start = Number(task[2]);
        const end = Number(task[3]);
        if (!Number.isFinite(start) || !Number.isFinite(end))
            continue;
        tasks.push({ name: task[1].trim(), start: Math.min(start, end), end: Math.max(start, end) });
        if (tasks.length >= MAX_NODES)
            break;
    }
    const max = Math.max(1, ...tasks.map((task) => task.end));
    return { title, tasks, max };
}
//# sourceMappingURL=gantt.js.map