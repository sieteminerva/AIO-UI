/** The literals the article route would change. */
export const ARTICLE_PAGE = {
  title: "Article",
  meta: "page component · view controls + list + aside + detail di dalam builder",
};

/** Copy for the article's loading / empty / error blocks. */
export const ARTICLE_LABELS = {
  loading: { title: "Memuat artikel…", detail: "GET mock/articles.json" },
  empty: {
    title: "Belum ada artikel",
    detail: "Sumber data tidak berisi artikel, jadi kontrol view dan daftar tidak dirender.",
  },
  error: (message: string) => ({ title: "Artikel gagal dimuat", detail: message }),
};
