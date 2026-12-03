import type { iPageContent, iPageContext } from "@aio-ui/core";

import { pageHead, shellPage } from "../../shell";
import { Page } from "../Base/Page";
import type { BuildFn } from "../Base/View";
import { ARTICLE_PAGE } from "./Article.config";
import { hydrateArticle } from "./Article.view";

/**
 * Article page — view composition lives inside `ArticleBuilder`, so the route only supplies
 * data, a config, and the fragment that selects the first record.
 */
export class ArticlePage extends Page {
  async onPrepare({ http, signal, fragment }: iPageContext): Promise<iPageContent> {
    return shellPage({
      main: {
        ...pageHead(ARTICLE_PAGE.title, ARTICLE_PAGE.meta),
        ".article-host": {
          onCreated: (host: HTMLElement, _render: any, build: BuildFn) => {
            void hydrateArticle(host, build, http, signal, fragment);
          },
        },
      },
    });
  }
}
