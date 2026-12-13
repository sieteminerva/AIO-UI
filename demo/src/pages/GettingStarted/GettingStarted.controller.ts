import type { iPageContent } from "@aio-ui/core";

import { pageHead, shellPage } from "../../shell";
import { Page } from "../Base/Page";
import type { BuildFn } from "../Base/View";
import { GETTING_STARTED_PAGE } from "./GettingStarted.config";
import { mountGettingStarted } from "./GettingStarted.view";

/**
 * Getting Started — setup, then the AioApp contract, in one column.
 *
 * The document itself is `GettingStarted.view.ts`; the page head owns the copy a caller changes.
 */
export class GettingStartedPage extends Page {
  async onPrepare(): Promise<iPageContent> {
    return shellPage({
      main: {
        ...pageHead(GETTING_STARTED_PAGE.title, GETTING_STARTED_PAGE.meta),
        "div.doc-host": {
          onCreated: (element: HTMLElement, _render: any, build: BuildFn) =>
            mountGettingStarted(element, build),
        },
      },
    });
  }
}
