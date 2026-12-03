/** The literals the product route would change. */
export const PRODUCT_PAGE = {
  title: "Product",
  meta: "page component · list + filter, composed inside the builder",
};

/** Copy for the catalog's loading / empty / error blocks and its controls. */
export const PRODUCT_LABELS = {
  loading: { title: "Loading catalog…", detail: "GET mock/products.json" },
  empty: {
    title: "Empty catalog",
    detail: "The data source has no items, so the filter and grid are not rendered.",
  },
  error: (message: string) => ({ title: "Failed to load the catalog", detail: message }),
  all: "All",
  added: (title: string | undefined, color?: string) => `Added: ${title}${color ? ` (${color})` : ""}`,
};
