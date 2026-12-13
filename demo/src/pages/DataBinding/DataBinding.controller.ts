import type { iPageContent } from "@aio-ui/core";

import { pageHead, shellPage } from "../../shell";
import { Page } from "../Base/Page";
import { DATA_BINDING_PAGE } from "./DataBinding.config";
import { mountDataBinding } from "./DataBinding.view";

/**
 * Data Binding — the guide owns a fixed URL before the seam it documents is complete.
 */
export class DataBindingPage extends Page {
  async onPrepare(): Promise<iPageContent> {
    return shellPage({
      main: {
        ...pageHead(DATA_BINDING_PAGE.title, DATA_BINDING_PAGE.meta),
        "div.doc-host": {
          onCreated: (element: HTMLElement) => mountDataBinding(element),
        },
      },
    });
  }
}
