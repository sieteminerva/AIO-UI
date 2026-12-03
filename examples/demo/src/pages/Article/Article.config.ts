/** The literals the article route would change. */
export const ARTICLE_PAGE = {
  title: "Article",
  meta: "page component · view controls + list + aside + detail inside the builder",
};

/** Copy for the article's loading / empty / error blocks. */
export const ARTICLE_LABELS = {
  loading: { title: "Loading article…", detail: "GET mock/articles.json" },
  empty: {
    title: "No articles yet",
    detail: "The data source has no articles, so the view controls and list are not rendered.",
  },
  error: (message: string) => ({ title: "Failed to load the article", detail: message }),
};
