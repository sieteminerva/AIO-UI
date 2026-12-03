/**
 * The article route's view: one builder that owns its own view composition.
 *
 * `ArticleBuilder` renders `controls` → `list` → `aside` and swaps `list` to `detail` on
 * selection, so the page only supplies data and a config. The component communicates intent
 * through the `navigate` callback, never by pushing history itself.
 */
import type { iPageContext } from "@aio-ui/core";

import { stateBlock } from "../../states";
import type { BuildFn } from "../Base/View";
import { ARTICLE_LABELS } from "./Article.config";

/**
 * The shell paints first and the builder mounts once the data is there, so the loading
 * block is visible instead of the previous route lingering on screen.
 */
export async function hydrateArticle(
  host: HTMLElement,
  build: BuildFn,
  http: iPageContext["http"],
  signal: AbortSignal,
  fragment: string,
): Promise<void> {
  host.append(stateBlock("loading", ARTICLE_LABELS.loading));

  try {
    const envelope = await http.get({ sheetName: "articles" });

    if (signal.aborted) return;

    const count = Array.isArray(envelope?.data) ? envelope.data.length : 0;

    if (!count) {
      host.replaceChildren(stateBlock("empty", ARTICLE_LABELS.empty));
      return;
    }

    // `host` is a content node, so it carries `mount()` from the DOM renderer.
    host.replaceChildren();
    host.mount(
      build("article", {
        builder: "article",
        // The API envelope is the content: `meta.links` drives pagination, and the
        // registry no longer needs to unwrap a `{ schema }` wrapper.
        content: envelope,
        config: {
          view: "card",
          recommendation: true,
          items: 3,
          // `#article/<slug>` is the host's URL. The page reads the fragment and
          // tells the component which record to open on first paint; the component
          // never parses the hash itself.
          initialSlug: fragment,
          initialView: fragment ? "detail" : "list",
          navigate: (slug: string) => {
            const base = "#article";
            if (slug) {
              location.hash = `${base}/${slug}`;
            } else {
              location.hash = base;
            }
          },
        },
      }),
    );
  } catch (error) {
    if (signal.aborted) return;
    host.replaceChildren(stateBlock("error", ARTICLE_LABELS.error((error as Error).message)));
  }
}
