/**
 * PRESET — document shape (draft).
 *
 * A preset is *data*: one JSON document that says which pages exist, which
 * capabilities those pages use, and which framework release produced it.
 * It is written by the generator (server side) and consumed by the generated
 * site; no `@aio-ui` package depends on this file.
 *
 * Two versions are recorded on purpose:
 * - `presetSchema` describes the document shape, so a parser can refuse a
 *   document it does not understand.
 * - `engine.resolved` is the exact framework release the site was generated
 *   against. The runtime loads *that* release, so a later publish can never
 *   break a site that is already live. `engine.range` only documents intent
 *   for a deliberate regeneration.
 */

/** Webapp models the generator offers. One model = one preset template. */
export type PresetModel = "gallery" | "profile" | "store" | "blog";

export interface PresetPage {
  /** Stable page id, also the component key in the host registry. */
  id: string;
  /** Route the page answers, e.g. `"/"` or `"/produk/:id"`. */
  route: string;
  /**
   * Content AST (`iNodeContent`) or raw HTML string.
   * Typed as `unknown` because this file must not import the renderer: the
   * generator validates it structurally, and the site renders it at runtime.
   */
  content: unknown;
}

/** Homepage sections the generator can expose as their own editable CMS table. */
export type HomepageSectionId = "hero" | "about" | "stats" | "benefits" | "faq" | "cta";

/** One editable row; keys are CMS column titles (`Title`, `CTA Label`, …). */
export type HomepageRecord = Record<string, string | number | boolean | undefined>;

/**
 * Homepage copy the AI authored, keyed by section id. Singleton sections hold one
 * object, collection sections hold an array; the layout blueprint decides order.
 */
export type HomepageContentIntent = Partial<
  Record<HomepageSectionId, HomepageRecord | HomepageRecord[]>
>;

/** One section of the presentation blueprint (layout contract §3). */
export interface HomepageBlueprintSection {
  id: HomepageSectionId;
  /** Variant id from the layout catalogue (`hero.split`, `collection.accordion`). */
  variant: string;
  source: {
    /** Logical section key (`homepage:faq`). */
    table: string;
    /** Physical CMS tab name (`homepage_faq`); never reconstructed by a caller. */
    sheetName: string;
    /** Collection filter; `{ Published: true }` unless the blueprint narrows it. */
    filter?: Record<string, string | number | boolean>;
    /** Collection sort column; always `Order`. */
    orderBy?: string;
  };
  /** Semantic slot → CMS column title (`actions` binds a label/url pair). */
  slots: Record<string, string | { label: string; url: string }>;
}

/** Presentation plane: section order, variants and bindings. Never user-edited rows. */
export interface HomepageBlueprint {
  id: string;
  route: string;
  sections: HomepageBlueprintSection[];
}

/** The manifest entry the frontend reads instead of guessing sheet names (content contract §8). */
export interface HomepageTableManifest {
  /** Logical section key. */
  id: string;
  sheetName: string;
  kind: "singleton" | "collection";
  variant: string;
  columns: string[];
}

/** What a preset carries when the site has an editable homepage slice. */
export interface PresetHomepage {
  blueprint: HomepageBlueprint;
  /** Seed values the CMS receives; the CMS owns the rows afterwards. */
  content: HomepageContentIntent;
}

export interface PresetDataSource {
  /** Logical id used by page content (`data: "products"`). */
  id: string;
  /** Sheet the CMS serves this data from. */
  sheet: string;
  /** `/exec` endpoint of that site's own Apps Script deployment. */
  endpoint: string;
  /** Extra query parameters (`limit`, `sortBy`, `category`, …). */
  params?: Record<string, string | number | boolean>;
}

export interface PresetWizard {
  /** Raw answers, kept for regeneration and support. */
  answers: Record<string, unknown>;
  /** ISO timestamp of generation. */
  generatedAt: string;
}

export interface iWebPreset {
  /** Site slug; also the repository name suffix. */
  id: string;
  /** Document shape version. Bumped only when the parser's contract changes. */
  presetSchema: 1;
  /** Framework release this site was generated against. */
  engine: {
    /** Intent, e.g. `"^0.1.0"`. */
    range: string;
    /** Exact version the runtime loads, e.g. `"0.1.3"`. */
    resolved: string;
  };
  model: PresetModel;
  /** Theme id (`default`, `cyberpunk`, …) — themes are data, never CSS in the preset. */
  theme: string;
  site: {
    name: string;
    locale: string;
    domain?: string;
    /** One-line description the AI wrote; rendered as the meta description fallback. */
    tagline?: string;
    /** SEO copy; the runtime emits `<title>` and `<meta name="description">` from it. */
    seo?: {
      title?: string;
      description?: string;
      keywords?: string[];
    };
  };
  pages: PresetPage[];
  data?: PresetDataSource[];
  /** Editable homepage slice; absent for a site that is one opaque page document. */
  homepage?: PresetHomepage;
  wizard: PresetWizard;
}

/** One package the generated site must load, with its stylesheets. */
export interface PresetAsset {
  /** Import specifier, e.g. `"@aio-ui/article"`. */
  specifier: string;
  /** Stylesheet specifiers that belong to that package. */
  styles: string[];
  /** Package the specifier belongs to, e.g. `"@aio-ui/article"`. */
  package: string;
  /** Link in the import map (filled in by the release pipeline). */
  url?: string;
}

export type PresetIssueCode =
  /** The document does not match `iWebPreset` at all (not an object, page not an array…). */
  | "INVALID_SHAPE"
  /** A required value is missing or empty. */
  | "MISSING_FIELD"
  /** `model` is not one of the offered webapp models. */
  | "UNKNOWN_MODEL"
  /** `theme` has no package. */
  | "UNKNOWN_THEME"
  /** A `builder` word the catalogue cannot render. */
  | "UNKNOWN_BUILDER"
  /** A field `type` no module handles and the browser cannot render natively. */
  | "UNSUPPORTED_FIELD"
  /** A form node has no `schema`/`config` and no field array. */
  | "FORM_SHAPE"
  | "MISSING_PAGE_ID"
  | "DUPLICATE_ROUTE"
  /** A homepage section id outside the content-model vocabulary. */
  | "UNKNOWN_SECTION"
  /** A layout variant id outside the layout catalogue. */
  | "UNKNOWN_VARIANT"
  /** A blueprint slot the chosen variant does not declare. */
  | "UNKNOWN_SLOT"
  /** `homepage.blueprint.route` names a route no preset page answers. */
  | "HOMEPAGE_ROUTE"
  /** A CMS column the bound section table does not author. */
  | "UNKNOWN_COLUMN"
  /** A source table/content key that is not the section's own generated table. */
  | "UNKNOWN_TABLE"
  /** The same section appears twice in one blueprint. */
  | "DUPLICATE_SECTION"
  /** A generated table declares one header title twice. */
  | "DUPLICATE_HEADER";

/** A problem the generator must report or fix — never silently ignore. */
export interface PresetIssue {
  code: PresetIssueCode;
  /** Human-readable explanation, including the offending value. */
  detail: string;
  /** Where it was found, e.g. `pages[0].content` or `form.config`. */
  where?: string;
}

/** One builder word → the module that renders it (registry registration). */
export interface PresetBinding {
  /** `builder` value in content, also the registry name. */
  word: string;
  /** Module specifier that renders it. */
  specifier: string;
  /** Stylesheet specifiers for the registration manifest. */
  styles: string[];
}

/** A sub-module a builder must be told about (`iComponentModuleRef`). */
export interface PresetModuleRef {
  /** Module id the owner expects (`validation`, `dropdown`, `table`, …). */
  id: string;
  /** Module specifier to load. */
  specifier: string;
  /**
   * Named export the registry must pick (`multistepFormAdapter`, …). Without it a
   * module file that also exports its class resolves to the class, not the definition.
   */
  export?: string;
}

/** What `plan()` derives from a preset. */
export interface PresetPlan {
  /** Capability ids the site needs (`router`, `http-service`, `form`, …). */
  capabilities: string[];
  /** Stylesheets every site links, before component styles. */
  baseStyles: string[];
  /** Modules/adapters to register, in deterministic order. */
  modules: string[];
  /** Components to register. */
  components: string[];
  /** Builder word → module, for the runtime's `register()` calls. */
  bindings: PresetBinding[];
  /** Sub-modules handed to their owner (form adapters, input modules, bridges). */
  moduleRefs: PresetModuleRef[];
  /** Everything the page must load: one entry per package. */
  assets: PresetAsset[];
  /** Problems found while deriving; a non-empty list must block generation. */
  issues: PresetIssue[];
}
