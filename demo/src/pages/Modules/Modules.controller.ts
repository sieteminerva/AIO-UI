import type { iPageContent, iPageContext } from "@aio-ui/core";

import type { iDemoModule } from "../../modules";
import { moduleForFragment } from "../../modules";
import { pageHead, shellPage } from "../../shell";
import { Page } from "../Base/Page";
import type { BuildFn } from "../Base/View";
import { moduleDoc, moduleSidebar } from "./Modules.view";

/**
 * Modules route — the docs shell with a module table instead of a component table.
 *
 *   aside   one `menu` (`position: "left sticky"`) listing the six module packages
 *   main    header + the selected module's README, rendered by the `markdown` builder
 *
 * Selection lives in the fragment (`#modules/router`), exactly like `#kitchen/<name>`, so
 * deep links and refresh work without a second routing API.
 */
function modulesContent(module: iDemoModule): iPageContent {
  return shellPage({
    aside: {
      onCreated: (element: HTMLElement, _render: any, build: BuildFn) =>
        moduleSidebar(element, build, module.name),
    },
    main: {
      ...pageHead(module.name, `${module.pkg} · slot: ${module.slot ?? "none"} · ${module.entry}`),
      "div.module-doc": {
        onCreated: (element: HTMLElement, _render: any, build: BuildFn) =>
          moduleDoc(element, module, build),
      },
    },
  });
}

export class ModulesPage extends Page {
  async onPrepare({ fragment }: iPageContext): Promise<iPageContent> {
    return modulesContent(moduleForFragment(fragment));
  }
}
