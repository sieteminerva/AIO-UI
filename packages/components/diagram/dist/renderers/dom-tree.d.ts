/**
 * file-structure renderer — the parsed indentation tree as nested `<ul>` / `<li>`.
 *
 * Pure DOM structure through the factory: the sheet draws the connector lines with
 * `::before` / `::after`, so no ASCII box characters ever reach the markup.
 */
import type { DiagramFactory, iDiagramTreeEntry } from "../Diagram.engine";
/** Every tree entry, nested by folder. */
export declare function renderDomTree(entries: iDiagramTreeEntry[], make: DiagramFactory): HTMLElement;
//# sourceMappingURL=dom-tree.d.ts.map