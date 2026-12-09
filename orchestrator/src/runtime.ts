/**
 * RUNTIME TEMPLATE — emits the two files a generated site actually serves.
 *
 * Why a generator and not a template repo with placeholders: the file set is
 * small but its *contents* depend on the plan (import map, registrations, which
 * modules to register). Regenerating from data means a preset change never
 * leaves a stale placeholder behind.
 *
 * Why no build step: Apps Script cannot run `tsc` or Vite, and the site is
 * hosted on static storage. The browser loads ES modules directly through the
 * import map; nothing is compiled after generation.
 */
import type { iWebPreset, PresetPlan } from "./types.ts";
import { HOMEPAGE_VARIANTS } from "./homepage.ts";
import type { EmittedSite } from "./emit.ts";

export interface RuntimeFiles {
  "index.html": string;
  "app.js": string;
}

export interface RuntimeInput {
  preset: iWebPreset;
  /** The same plan used to build `site`; registrations need specifiers, not URLs. */
  plan: PresetPlan;
  site: EmittedSite;
}

/**
 * Builder words that are sub-modules, not page components.
 *
 * `input` renders fields inside a form, `dropdown`/`input-controls` are field
 * modules the form asks for. Registering them as top-level components would
 * give the registry names nothing ever builds.
 */
const NON_COMPONENT_WORDS = new Set(["input", "dropdown", "input-controls"]);

/**
 * Component words each page mounts, so the generated app can preload them.
 *
 * This is the generator's half of the preload contract: it emits one `iPageDefinition` per
 * route and the app derives the preload plan from `word` + `requires` instead of guessing
 * from node payloads. A node's `builder` names the component the node *is* — it is not a
 * dependency list, and a component mounted from an `onCreated` hook is invisible to a
 * content walk. Declaring the requirements per page is what keeps such a page from
 * rendering before its components loaded.
 *
 * Words come from the preset itself (`builder` on a node), deduplicated and sorted, with
 * sub-module words (`input`, `dropdown`, …) left out: the registry builds those through a
 * parent's manifest, never from their own page entry.
 *
 * Exported so a test can compare the emitted plan with what each page actually builds: a
 * requirement the registry cannot resolve is a blank element in the client's browser.
 *
 * @param preset - Validated preset; one entry per page, in preset order.
 * @returns Route and the component words that route preloads.
 */
export function pageRequires(preset: iWebPreset): Array<{ route: string; requires: string[] }> {
  const walk = (node: unknown, found: Set<string>): void => {
    if (Array.isArray(node)) {
      node.forEach((child) => walk(child, found));
      return;
    }
    if (!node || typeof node !== "object") return;
    const record = node as Record<string, unknown>;
    if (typeof record.builder === "string" && !NON_COMPONENT_WORDS.has(record.builder)) {
      found.add(record.builder);
    }
    Object.values(record).forEach((child) => walk(child, found));
  };

  return preset.pages.map((page) => {
    const found = new Set<string>();
    walk(page.content, found);
    // The homepage page is compiled in the browser from the blueprint, so its
    // builders are invisible to the content walk above; declare them here or the
    // first route renders before its accordion/carousel module loaded.
    if (preset.homepage && preset.homepage.blueprint.route === page.route) {
      preset.homepage.blueprint.sections.forEach((section) => {
        const builder = HOMEPAGE_VARIANTS[section.variant]?.builder;
        if (builder) found.add(builder);
      });
    }
    return { route: page.id, requires: [...found].sort() };
  });
}

function escapeAttribute(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** `null`/`undefined` drop the line; empty strings are meaningful for attributes. */
function metaTag(name: string, value: string | undefined): string {
  return value ? `<meta name="${name}" content="${escapeAttribute(value)}">` : "";
}

/**
 * The homepage transformer, emitted as plain browser JS.
 *
 * Two halves, both pure data work:
 * - `compileHomepage()` turns `PRESET.homepage` (blueprint + seed copy) into the
 *   page AST, so the first paint never waits for the network;
 * - `homepageHydrate()` replaces every bound value with the row the CMS returned,
 *   keeping the seed when a source is empty or fails.
 *
 * CMS rows arrive camelCased from the header titles (`CTA Label` → `ctaLabel`),
 * while blueprint slots bind the authored title, so `homepageRow()` bridges both
 * and the seed copy (exact titles) keeps working.
 */
export const HOMEPAGE_RUNTIME = `
function homepageKey(column) {
  const parts = String(column).trim().split(/[^A-Za-z0-9]+/).filter(Boolean);
  return (parts[0] || "").toLowerCase() + parts.slice(1)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join("");
}

function homepageRow(record, column) {
  if (!record || column === undefined || column === null) return "";
  const key = homepageKey(column);
  const value = record[key] !== undefined ? record[key] : record[column];
  return value === undefined || value === null ? "" : value;
}

function homepageRecords(homepage, id) {
  const raw = homepage.content ? homepage.content[id] : undefined;
  if (Array.isArray(raw)) return raw.filter((record) => record && typeof record === "object");
  return raw && typeof raw === "object" ? [raw] : [];
}

function homepageItemNodes(slots, record) {
  const item = {};
  Object.keys(slots).forEach((slot) => {
    if (slot === "actions") {
      item["a.action"] = {
        attrs: { href: homepageRow(record, slots.actions.url) },
        content: homepageRow(record, slots.actions.label),
      };
    } else if (slot === "media") {
      item["img.media"] = { attrs: { src: homepageRow(record, slots[slot]), alt: "", loading: "lazy" } };
    } else if (slot === "title") {
      item["h3.title"] = { content: homepageRow(record, slots[slot]) };
    } else {
      item["p." + slot] = { content: homepageRow(record, slots[slot]) };
    }
  });
  return { "article.item": { content: item } };
}

function homepageItem(variant, slots, record) {
  if (variant === "collection.accordion") {
    return { title: homepageRow(record, slots.title), description: homepageRow(record, slots.description) };
  }
  if (variant === "collection.carousel") {
    return {
      title: homepageRow(record, slots.title),
      desc: homepageRow(record, slots.description),
      image: homepageRow(record, slots.media),
    };
  }
  return homepageItemNodes(slots, record);
}

function homepageSection(section, records) {
  const variant = String(section.variant || "");
  const slots = section.slots || {};
  const collection = variant.indexOf("collection.") === 0;

  if (collection) {
    const builder = variant === "collection.accordion" ? "accordion" : variant === "collection.carousel" ? "carousel" : "";
    if (builder) {
      // "isRoot" makes the component own the section element; without it the renderer
      // keeps an empty host div, because nothing mounts a builder that did not ask.
      const node = { builder: builder, isRoot: true, content: records.map((record) => homepageItem(variant, slots, record)) };
      return {
        key: "div#" + section.id,
        node: node,
        update: (next) => { node.content = next.map((record) => homepageItem(variant, slots, record)); },
      };
    }
    const tag = variant === "collection.list" ? "ul" : "div";
    const node = { content: records.map((record) => homepageItemNodes(slots, record)) };
    return {
      key: tag + "#" + section.id,
      node: node,
      update: (next) => { node.content = next.map((record) => homepageItemNodes(slots, record)); },
    };
  }

  const row = records[0] || {};
  const node = { content: {} };
  const targets = {};

  Object.keys(slots).forEach((slot) => {
    const column = slots[slot];
    if (slot === "actions") {
      const link = {
        attrs: { href: homepageRow(row, column.url) },
        content: homepageRow(row, column.label),
      };
      node.content["div.actions"] = { content: { "a.action": link } };
      targets.actions = link;
    } else if (slot === "media") {
      const image = { attrs: { src: homepageRow(row, column), alt: "", loading: "lazy" } };
      node.content["img.media"] = image;
      targets.media = image;
    } else {
      const tag = slot === "title" ? (section.id === "hero" ? "h1" : "h2") : "p";
      const element = { content: homepageRow(row, column) };
      node.content[tag + "." + slot] = element;
      targets[slot] = element;
    }
  });

  return {
    key: "section#" + section.id,
    node: node,
    update: (next) => {
      const live = next[0] || {};
      Object.keys(targets).forEach((slot) => {
        const column = slots[slot];
        if (slot === "actions") {
          targets.actions.content = homepageRow(live, column.label);
          targets.actions.attrs.href = homepageRow(live, column.url);
        } else if (slot === "media") {
          targets.media.attrs.src = homepageRow(live, column);
        } else {
          targets[slot].content = homepageRow(live, column);
        }
      });
    },
  };
}

function compileHomepage(homepage) {
  const page = {};
  const sections = [];
  ((homepage.blueprint && homepage.blueprint.sections) || []).forEach((section) => {
    const compiled = homepageSection(section, homepageRecords(homepage, section.id));
    page[compiled.key] = compiled.node;
    sections.push({ section: section, update: compiled.update });
  });
  return { page: page, sections: sections };
}

function homepageSelect(section, rows) {
  const source = section.source || {};
  const filter = source.filter || null;
  const isPublished = (value) => value === true || value === 1 || /^(true|1)$/i.test(String(value));

  let selected = rows.filter((row) => !filter || Object.keys(filter).every((column) => {
    if (column === "Published" && filter[column] === true) return isPublished(row.published ?? row.Published);
    return String(homepageRow(row, column)) === String(filter[column]);
  }));

  if (source.orderBy) {
    const index = homepageKey(source.orderBy);
    selected = selected.slice().sort((left, right) => Number(left[index] ?? 0) - Number(right[index] ?? 0));
  }
  return selected;
}

/**
 * True when every cell the record carries repeats its own column title — the CMS
 * answered the header row as data. Measured on the 2026-12-09 live run: the singleton
 * \`homepage_hero\` table came back as [labels, row] while the collection
 * \`homepage_faq\` came back clean, and a label row bound as content renders the word
 * "Title" where a hero title belongs.
 *
 * The walk runs over the record's own keys, not the field list: the CMS omits empty
 * cells, so a label row can arrive as a subset of the columns. One unknown or
 * mismatched key means this is content, not a header.
 */
function homepageHeaderRow(record, fields) {
  if (!record || !Array.isArray(fields) || !fields.length) return false;
  const titles = {};
  fields.forEach((field) => {
    const title = field && field.title !== undefined ? field.title : undefined;
    if (title === undefined || title === null || title === "") return;
    titles[homepageKey(title)] = title;
  });
  const keys = Object.keys(record);
  if (!keys.length) return false;
  let matched = 0;
  for (const key of keys) {
    const title = titles[key];
    if (title === undefined) return false;
    if (String(record[key]) !== String(title)) return false;
    matched++;
  }
  return matched > 0;
}

async function homepageHydrate(homepage, source) {
  if (!source || !source.endpoint) return;
  const params = source.params || {};
  const apiKey = params.apiKey ? "&apiKey=" + encodeURIComponent(String(params.apiKey)) : "";

  await Promise.all(homepage.sections.map(async (entry) => {
    const sheetName = entry.section.source.sheetName;
    const url = source.endpoint + "?sheetName=" + encodeURIComponent(sheetName) + "&limit=100" + apiKey;
    try {
      const response = await fetch(url);
      const payload = await response.json();
      if (!payload || payload.success === false || !Array.isArray(payload.data)) return;
      const live = payload.data.filter((record) => !homepageHeaderRow(record, payload.fields));
      const rows = homepageSelect(entry.section, live);
      // An empty source keeps the seed copy: an owner who cleared a table has
      // edited the site, it has not broken it.
      if (rows.length) entry.update(rows);
    } catch (error) {
      console.warn("[homepage]", sheetName, error);
    }
  }));
}
`;

/**
 * Emits `index.html` and `app.js` for one preset.
 *
 * @param input - Preset, its plan and its emitted assets.
 * @returns File map ready to be committed by the generator.
 */
export function emitRuntime(input: RuntimeInput): RuntimeFiles {
  const { preset, plan, site } = input;
  const title = preset.site.seo?.title || preset.site.name || preset.id;
  const description = preset.site.seo?.description || preset.site.tagline || "";

  const links = site.links.map((href) => `<link rel="stylesheet" href="${escapeAttribute(href)}">`).join("\n  ");
  // Import maps require the `imports` wrapper; a bare specifier object is
  // ignored by the browser, which then fails the first bare import.
  const importMap = JSON.stringify(site.importMap, null, 2);

  const html = `<!doctype html>
<html lang="${escapeAttribute(preset.site.locale)}" data-theme="${escapeAttribute(preset.theme)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeAttribute(title)}</title>
  ${metaTag("description", description)}
  ${links}
  <script type="importmap">
${importMap}
  </script>
</head>
<body>
  <div id="app" class="page"></div>
  <script type="module" src="./app.js"></script>
</body>
</html>
`;

  return { "index.html": html, "app.js": emitApp(preset, plan, site) };
}

/** Builds the module script: imports, registrations, app bootstrap. */
function emitApp(preset: iWebPreset, plan: PresetPlan, site: EmittedSite): string {
  const has = (capability: string): boolean => plan.capabilities.includes(capability);

  const imports = [
    `import { ComponentRegistry, DOMRenderer, AioApp } from "@aio-ui/core";`,
    `import { HashRouter } from "@aio-ui/router";`,
  ];
  if (has("http-service")) imports.push(`import { HttpService } from "@aio-ui/http-service";`);
  if (has("animations")) imports.push(`import { AnimationsService } from "@aio-ui/animations";`);
  if (has("event-emitter")) imports.push(`import { EventEmitter } from "@aio-ui/event-emitter";`);

  // Lazy loaders keyed by specifier: the registry resolves a manifest's `path`
  // against this map, so the key must be the specifier, not the URL.
  const loaders = site.table
    .map((row) => `  "${row.specifier}": () => import("${row.url}")`)
    .join(",\n");

  const formModules = plan.moduleRefs
    .map((ref) => `{ id: "${ref.id}", path: "${ref.specifier}"${ref.export ? `, export: "${ref.export}"` : ""} }`)
    .join(", ");

  const registrations = plan.bindings
    .filter((binding) => !NON_COMPONENT_WORDS.has(binding.word))
    .map((binding) => {
      // No `stylesheet` here on purpose: `index.html` already links every sheet,
      // so asking the registry to load one too would only duplicate it.

      // The form is the one builder that partitions sub-modules and receives
      // `{ config, schema }` instead of raw content. `data` here is the whole
      // node (AioApp passes nodes), so the payload lives in `data.content`.
      if (binding.word === "form") {
        const modules = formModules ? `, modules: [${formModules}]` : "";
        // The package ships several exports; name the builder so the loader never guesses.
        return `registry.register("form", (data) => { const payload = data?.content ?? data; return { path: "${binding.specifier}", export: "FormBuilder", config: payload?.config, schema: payload?.schema ?? payload${modules} }; });`;
      }

      // No `schema` for the rest: the registry falls back to the node content,
      // which is exactly the payload those builders expect.
      return `registry.register("${binding.word}", () => ({ path: "${binding.specifier}" }));`;
    })
    .join("\n");

  const httpModule = has("http-service") && preset.data?.length
    ? `\n  .registerModule(HttpService, { url: PRESET.data[0].endpoint, cacheEnabled: true })`
    : "";
  const animationsModule = has("animations") ? `\n  .registerModule(AnimationsService)` : "";

  return `${imports.join("\n")}

/** Generated from preset.json — edit the preset, not this file. */
const PRESET = ${JSON.stringify(preset, null, 2)};${preset.homepage ? `\n${HOMEPAGE_RUNTIME}` : ""}

const assets = {
  modules: {
${loaders}
  },
  // Stylesheets are linked in index.html; the registry reads the same specifiers
  // from the injected links, so this map stays empty on purpose.
  styles: {},
};

const registry = new ComponentRegistry(assets);
${registrations}

const pages = Object.fromEntries(PRESET.pages.map((page) => [page.id, page.content]));
${
    preset.homepage
      ? `
/**
 * The homepage page is the blueprint's page: the compiled AST replaces the hand
 * written one at the same route, so a CMS title edit reaches a node that exists.
 * Hydration starts here and is awaited before the first render; a slow or failed
 * source keeps the seed copy already compiled above.
 */
const homepage = compileHomepage(PRESET.homepage);
PRESET.pages.forEach((page) => {
  if (page.route === PRESET.homepage.blueprint.route) pages[page.id] = homepage.page;
});
const homepageReady = homepageHydrate(homepage, (PRESET.data || [])[0]);
`
      : "const homepageReady = Promise.resolve();\n"
  }

/**
 * One page definition per route. A node's "builder" names the component the node IS —
 * it is not a dependency list, and a component mounted from an onCreated hook is
 * invisible to a content walk, so each page declares what it needs in "requires".
 * The page tree itself stays in source.pages; the definition owns the route contract.
 *
 * Plain JavaScript on purpose: this file is served to a browser as-is, so no "import type"
 * and no type annotation may appear here — both are syntax errors at runtime.
 */
const pageDefinitions = ${JSON.stringify(pageRequires(preset), null, 2)};

/**
 * A node carrying a builder name is either the component itself or a host box.
 *
 * Default: the component OWNS the element. The renderer builds the root for
 * isRoot: true and moves the key's id/classes/attrs onto it, so a generated page
 * carries no empty wrapper div per block. This is the same shape AioApp emits for
 * a page block.
 *
 * isRoot: false asks for a host: the renderer creates the key's element and the
 * bridge below mounts the component inside it. An onCreated hook also keeps the
 * host, because the hook was handed that element and owns its mount.
 */
function mount(owner) {
  if (Array.isArray(owner)) { owner.forEach(mount); return; }
  if (!owner || typeof owner !== "object") return;
  if (typeof owner.builder === "string") {
    if (owner.isRoot !== false && typeof owner.onCreated !== "function") {
      owner.isRoot = true;
      mount(owner.content);
      return;
    }
    const name = owner.builder;
    const host = owner.onCreated;
    owner.onCreated = (el, render, build) => {
      if (typeof host === "function") host(el, render, build);
      const child = build(name, owner);
      if (child && child !== el && !el.contains(child)) el.appendChild(child);
    };
    return;
  }
  for (const value of Object.values(owner)) mount(value);
}
PRESET.pages.forEach((page) => mount(page.content));

const app = new AioApp({
  container: document.querySelector("#app"),
  defaultRoute: PRESET.pages[0]?.id,
  theme: PRESET.theme,
  source: { pages },
});

pageDefinitions.forEach((definition) => app.registerPage(definition));

app
  .registerModule(registry)
  .registerModule(HashRouter)
  .registerModule(DOMRenderer)${httpModule}${animationsModule};

/**
 * One preload pass before the first paint.
 *
 * The registry skips a component that is already loading, so two routes rendering
 * close together can build the second route before the first preload resolves — a
 * form then arrives with no modules. The preset already names every word a page
 * needs, so load that closed set once, in one call, before any route renders.
 */
const requiredComponents = [...new Set(pageDefinitions.flatMap((definition) => definition.requires))];
await registry.load(requiredComponents);
await homepageReady;

/**
 * Generated content links by path (/kontak) — that is how a page is named. The app
 * routes on the hash, so a path link would leave the document for a URL a static host
 * does not serve (measured: the router answered #blocked on a generated site). One
 * delegated listener keeps content authored the natural way and still lands on a route.
 */
document.addEventListener("click", (event) => {
  const target = event.target;
  const anchor = target instanceof Element ? target.closest("a[href]") : null;
  if (!anchor) return;
  const href = anchor.getAttribute("href");
  if (!href || !href.startsWith("/") || href.startsWith("//")) return;
  event.preventDefault();
  location.hash = href;
});

await app.render();
`;
}
