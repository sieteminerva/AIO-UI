/**
 * file-structure renderer — the parsed indentation tree as nested `<ul>` / `<li>`.
 *
 * Pure DOM structure through the factory: the sheet draws the connector lines with
 * `::before` / `::after`, so no ASCII box characters ever reach the markup.
 */
import type { DiagramFactory, iDiagramTreeEntry } from "../Diagram.engine";

/** Every tree entry, nested by folder. */
export function renderDomTree(entries: iDiagramTreeEntry[], make: DiagramFactory): HTMLElement {
  const list = make.html("ul", "diagram-tree");
  for (const entry of entries) list.appendChild(renderEntry(entry, make));
  return list;
}

function renderEntry(entry: iDiagramTreeEntry, make: DiagramFactory): HTMLElement {
  const item = make.html("li", `diagram-tree-item ${entry.folder ? "folder" : "file"}`);

  const icon = make.html("span", `diagram-tree-icon ${entry.folder ? "folder" : "file"}`);
  icon.setAttribute("aria-hidden", "true");
  item.appendChild(icon);

  const name = make.html("span", "diagram-tree-name");
  name.appendChild(make.text(entry.name));
  item.appendChild(name);

  if (entry.comment) {
    const note = make.html("span", "diagram-tree-comment");
    note.appendChild(make.text(entry.comment));
    item.appendChild(note);
  }

  if (entry.folder && entry.children.length) {
    item.appendChild(renderDomTree(entry.children, make));
  }

  return item;
}
