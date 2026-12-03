/**
 * The product route's view: filters + one composition.
 *
 * The page owns what only a page can know: where the data came from, how the catalog is
 * narrowed, and what "add to cart" means. Everything else belongs to `product`:
 * `ProductBuilder` composes the grid and the detail view from its own sub-modules, so this
 * file never names either builder and never swaps them itself.
 */
import type { iPageContext } from "@aio-ui/core";

import { stateBlock } from "../../states";
import type { BuildFn } from "../Base/View";
import { PRODUCT_LABELS } from "./Product.config";

interface iProductRecord {
  uid?: string;
  category?: string;
  title?: string;
  name?: string;
  color?: { name?: string };
}

/** Filters chips plus the live catalog; rebuilt from scratch on each category change. */
export function mountProductCatalog(host: HTMLElement, products: iProductRecord[], build: BuildFn): void {
  const categories = ["all", ...new Set(products.map((product) => product.category).filter(Boolean) as string[])];

  let activeCategory = "all";

  const filters = document.createElement("div");
  filters.className = "filters";
  filters.setAttribute("role", "toolbar");
  filters.setAttribute("aria-label", "Filter by category");

  const status = document.createElement("p");
  status.className = "catalog-status";
  status.setAttribute("role", "status");

  const catalogHost = document.createElement("div");
  catalogHost.className = "catalog-body";

  const announce = (message: string): void => {
    status.textContent = message;
  };

  const listOf = (): iProductRecord[] =>
    activeCategory === "all" ? products : products.filter((product) => product.category === activeCategory);

  const render = (): void => {
    catalogHost.replaceChildren();

    // One node, one registration: the list ⇄ detail composition happens inside it, driven
    // by the sub-modules `productModules()` declares on the registration.
    const catalog = build("product", {
      builder: "product",
      content: { items: listOf() },
      config: {
        onAddToCart: ({ product, color }: { product: iProductRecord; color?: { name?: string } }) => {
          announce(PRODUCT_LABELS.added(product.title ?? product.name, color?.name));
        },
      },
    });

    catalogHost.appendChild(catalog);
  };

  categories.forEach((category) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "filter";
    chip.dataset.category = category;
    chip.textContent = category === "all" ? PRODUCT_LABELS.all : category;
    chip.setAttribute("aria-pressed", String(category === activeCategory));
    chip.classList.toggle("active", category === activeCategory);

    chip.addEventListener("click", () => {
      activeCategory = category;
      filters.querySelectorAll<HTMLButtonElement>(".filter").forEach((node) => {
        const isActive = node.dataset.category === category;
        node.classList.toggle("active", isActive);
        node.setAttribute("aria-pressed", String(isActive));
      });
      announce("");
      render();
    });

    filters.appendChild(chip);
  });

  host.append(filters, status, catalogHost);
  render();
}

/**
 * The route paints its shell first and fills the catalog when the data arrives, so the
 * loading block is a frame the visitor actually sees rather than a hidden `await`.
 *
 * The three outcomes share one host: loading → catalog | empty | error. Nothing is thrown
 * out of here; a failed fetch is content, not a blank page.
 */
export async function hydrateProduct(
  host: HTMLElement,
  build: BuildFn,
  http: iPageContext["http"],
  signal: AbortSignal,
): Promise<void> {
  host.append(stateBlock("loading", PRODUCT_LABELS.loading));

  try {
    const envelope = await http.get({ sheetName: "products" });

    // A newer navigation already started: drop this pass instead of painting it.
    if (signal.aborted) return;

    const products: iProductRecord[] = Array.isArray(envelope?.data) ? envelope.data : [];

    if (!products.length) {
      host.replaceChildren(stateBlock("empty", PRODUCT_LABELS.empty));
      return;
    }

    const catalog = document.createElement("div");
    catalog.className = "catalog";
    mountProductCatalog(catalog, products, build);
    host.replaceChildren(catalog);
  } catch (error) {
    if (signal.aborted) return;
    host.replaceChildren(stateBlock("error", PRODUCT_LABELS.error((error as Error).message)));
  }
}
