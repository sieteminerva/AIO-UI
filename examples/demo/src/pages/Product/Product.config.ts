/** The literals the product route would change. */
export const PRODUCT_PAGE = {
  title: "Product",
  meta: "page component · list + filter, komposisi di dalam builder",
};

/** Copy for the catalog's loading / empty / error blocks and its controls. */
export const PRODUCT_LABELS = {
  loading: { title: "Memuat katalog…", detail: "GET mock/products.json" },
  empty: {
    title: "Katalog kosong",
    detail: "Sumber data tidak berisi item, jadi filter dan grid tidak dirender.",
  },
  error: (message: string) => ({ title: "Katalog gagal dimuat", detail: message }),
  all: "Semua",
  added: (title: string | undefined, color?: string) => `Ditambahkan: ${title}${color ? ` (${color})` : ""}`,
};
