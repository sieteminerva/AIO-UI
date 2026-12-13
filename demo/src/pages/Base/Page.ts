/**
 * The docs controller base.
 *
 * Every route is the same lifecycle: prepare content from the fragment, keep the shell once it
 * is painted, and hand the shell back to `releaseBuilders` on the way out. The sweep matters
 * because fragments share one route — a topic switch re-creates the controller while the old
 * builders (a carousel's `setInterval`, a modal's listener) would otherwise outlive the DOM.
 *
 * One instance per render, so storing the shell on `this` is exactly one page's ownership.
 */
import { releaseBuilders } from "@aio-ui/core";
import type { iPageContent, iPageContext, iPageController, iPageReadyContext } from "@aio-ui/core";

export abstract class Page implements iPageController {
  /** The shell this controller rendered — its own handle on the builders it owns. */
  #shell: HTMLElement | null = null;

  /** The route's content, built from the fragment. The only method a route must supply. */
  abstract onPrepare(context: iPageContext): Promise<iPageContent | void> | iPageContent | void;

  onReady({ shell }: iPageReadyContext): void {
    this.#shell = shell;
  }

  onDestroy(): void {
    if (this.#shell) releaseBuilders(this.#shell);
    this.#shell = null;
  }
}
