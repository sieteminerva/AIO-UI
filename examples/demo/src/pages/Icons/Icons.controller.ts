import type { iPageContent } from "@aio-ui/core";

import { shellPage } from "../../shell";
import { Page } from "../Base/Page";
import type { BuildFn } from "../Base/View";
import { iconsTab } from "./Icons.view";

/**
 * `#icons` — the same docs shape as the element route: one tab, Display · Usage · API.
 *
 * The icon channel owns its own README, like every module, so this route only mounts the tab.
 * Lifecycle (shell handle, `releaseBuilders`) is `Base/Page.ts`.
 */
function iconsContent(): iPageContent {
  return shellPage({
    main: {
      "section.icons": {
        onCreated: (element: HTMLElement, _render: any, build: BuildFn) => iconsTab(element, build),
      },
    },
  });
}

export class IconsPage extends Page {
  async onPrepare(): Promise<iPageContent> {
    return iconsContent();
  }
}
