import type { iPageContent, iPageContext } from "@aio-ui/core";

import type { iDemoEntry } from "../../manifest";
import { shellPage } from "../../shell";
import { Page } from "../Base/Page";
import type { BuildFn } from "../Base/View";
import { entryForFragment } from "./Kitchen.model";
import { kitchenSidebar, kitchenTabs } from "./Kitchen.view";

/**
 * Elements route — the docs shell from `.archives/1x/Artboard 1.png`.
 *
 *   header "Menu Utama"   menu builder, `type: "top"` (supplied by `shellPage`)
 *   aside                 one menu builder, `type: "sidebar"`, grouped by tier
 *   main                  tab builder: Display · Usage · API
 *
 * Selection lives in the route fragment (`#kitchen/<name>`), so refresh and deep links work
 * without a new API: the router already splits `#route/fragment`, and this page reads it.
 * Both menus and the tab are the framework's own builders — the page only supplies data.
 *
 * Lifecycle (shell handle, `releaseBuilders` on the way out) is `Base/Page.ts`: every fragment
 * re-creates the controller, and the carousel's `setInterval` or the masonry's listener must
 * not outlive the DOM.
 */
function kitchenContent(entry: iDemoEntry): iPageContent {
  return shellPage({
    aside: {
      isRoot: true, // should be in root
      onCreated: (element: HTMLElement, _render: any, build: BuildFn) =>
        kitchenSidebar(element, build, entry.name),
    },
    main: {
      onCreated: (element: HTMLElement, _render: any, build: BuildFn) =>
        kitchenTabs(element, entry, build),
    },
  });
}

/**
 * A fragment that names no row falls back to the first entry instead of rendering an empty page.
 */
export class KitchenPage extends Page {
  async onPrepare({ fragment }: iPageContext): Promise<iPageContent> {
    return kitchenContent(entryForFragment(fragment));
  }
}
