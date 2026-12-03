/**
 * The literals the form route would change.
 *
 * The tab keeps the builder's own appearance (no `appearance: "folder"`), which is why the
 * route passes no tab config at all.
 */

/** Sidebar brand: the form docs have no index page of their own to return to. */
export const FORM_BRAND = { label: "Form docs", href: "#form" };

/** Copy for the Display panel when a topic has no live schema wired yet. */
export const FORM_PANEL_LABELS = {
  noDemo: "No live example yet",
  /** `source` is the package README the topic reads: a pointer, not a second description. */
  noDemoNote: (source: string) =>
    `This topic is documented in ${source}; its schema is not wired into the demo yet.`,
  waiting: "Waiting for submit…",
};
