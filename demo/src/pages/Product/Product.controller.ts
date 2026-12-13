import type { iPageContent, iPageContext } from "@aio-ui/core";

import { pageHead, shellPage } from "../../shell";
import { Page } from "../Base/Page";
import type { BuildFn } from "../Base/View";
import { PRODUCT_PAGE } from "./Product.config";
import { hydrateProduct } from "./Product.view";

/**
 * Product page — filters + one composition.
 *
 * The catalog is fetched through the app's http port and painted into the existing host; the
 * view in `Product.view.ts` owns the filter ⇄ grid wiring.
 */
export class ProductPage extends Page {
  async onPrepare({ http, signal }: iPageContext): Promise<iPageContent> {
    return shellPage({
      main: {
        ...pageHead(PRODUCT_PAGE.title, PRODUCT_PAGE.meta),
        "div.product-host": {
          onCreated: (host: HTMLElement, _render: any, build: BuildFn) => {
            void hydrateProduct(host, build, http, signal);
          },
        },
      },
    });
  }
}
