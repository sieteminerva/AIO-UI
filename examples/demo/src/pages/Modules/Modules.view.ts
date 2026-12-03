/**
 * The modules route's view: a flat sidebar and one README panel.
 *
 * The document itself is not written here: `src/modules.ts` imports each package README as
 * text, and `markdown` turns it into DOM. Editing the README is the only step to update the page.
 */
import { node } from "../../dom";
import type { iDemoModule } from "../../modules";
import { MODULES, moduleHash } from "../../modules";

import { mountSidebar, type BuildFn } from "../Base/View";
import { MODULE_BRAND } from "./Modules.config";

/**
 * Sidebar data: the flat-list case of `Base/View.mountSidebar` (`label: null` keeps every module
 * as a direct link). The brand is swallowed, because there is no "modules index" page.
 */
export function moduleSidebar(host: HTMLElement, build: BuildFn, activeName: string): void {
  mountSidebar(host, build, {
    brand: MODULE_BRAND,
    groups: [
      {
        label: null,
        children: MODULES.map((row) => ({
          label: row.name,
          href: moduleHash(row.name),
          ...(row.name === activeName ? { className: "is-active" } : {}),
        })),
      },
    ],
    // A bare route (no fragment) is what the menu passes for the brand.
    swallow: (href) => !String(href ?? "").includes("/"),
  });
}

/** The selected module's README, rendered by the `markdown` builder. */
export function moduleDoc(host: HTMLElement, module: iDemoModule, build: BuildFn): void {
  const panel = node("div", "doc-panel");
  panel.appendChild(build("markdown", { source: module.readme }));
  host.appendChild(panel);
}
