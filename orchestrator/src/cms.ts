/**
 * CMS CONTRACT — the shapes an AIO-GAS-CMS spreadsheet accepts.
 *
 * The generator owns two tables in every site spreadsheet:
 *
 * - `profile` **kv (vertical)**: one row per field — column A is the label, B the value,
 *             C the id of an address level (`[name, id]`). The CMS renders it with
 *             `_renderKV`, so the owner edits it as a labelled form, not a wide row.
 *             The REST read returns `{ field, value, id }` rows, which `profileFromCms()`
 *             folds back into one record.
 * - `content` one row per page (`body` = the page content AST as JSON)
 *
 * Every shape here is copied from the CMS source (`AIO-GAS-CMS/src-server/`), not
 * from its handbook: a header cell's note is flat JSON, the `_schema` sheet records
 * `[sheet, layout, tableName, JSON(document)]`, and the REST API addresses a table by
 * the `sheetName` query parameter. `docs/generator/cms-content-schema.md` is the
 * prose version of this file.
 *
 * Nothing here touches Drive, Sheets or fetch: the orchestrator's Apps Script side
 * performs the writes, the generated site performs the reads.
 */
import { homepageTables } from "./homepage.ts";
import type { PresetIssue, PresetModel, PresetPage, iWebPreset } from "./types.ts";

/** Google Sheets holds 50 000 characters per cell; leave room for escaping. */
export const BODY_LIMIT = 45_000;

/** Sheet names the generator writes. `site` no longer exists: its row lives in `profile`. */
export const CMS_SHEETS = { profile: "profile", content: "content" } as const;

export type CmsCell = string | number | boolean;

/** One header cell: its title (also the camelCase key source) and the note `type`. */
export interface CmsHeader {
  title: string;
  type: "text" | "textarea" | "number" | "url" | "checkbox";
}

/** A table's CMS layout switch: `vertical` asks for the kv renderer (`_renderKV`). */
export interface CmsTableOptions {
  vertical?: boolean;
}

/** A table is a header list plus rows of raw cell values, in header order. */
export interface CmsTable {
  sheetName: string;
  headers: CmsHeader[];
  rows: CmsCell[][];
  /** CMS layout options; on a kv table `headers` are field labels, not columns. */
  options?: CmsTableOptions;
}

export interface CmsTables {
  tables: CmsTable[];
  /** Empty means "safe to write"; a too-large page is reported, never truncated. */
  issues: PresetIssue[];
}

/** `profile` as `profileFromCms()` flattens it: camelCase keys, address levels split name/id. */
export interface CmsProfileRecord {
  slug: string;
  name: string;
  tagline?: string;
  theme: string;
  locale: string;
  model: PresetModel;
  presetSchema: number;
  engineRange: string;
  engineResolved: string;
  generatedAt: string;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string;
  /* Owner-facing fields: the manifest's labels, so the CMS form is the one the template ships. */
  websiteCategory?: string;
  /** The site's own address (`preset.id`), as the manifest's `namapilihanmu.com` example. */
  websiteAddress?: string;
  websiteHeroCopywriting?: string;
  websiteAuthor?: string;
  emailAddress?: string;
  companyName?: string;
  logo?: string;
  streetName?: string;
  province?: string;
  provinceId?: CmsCell;
  city?: string;
  cityId?: CmsCell;
  kecamatan?: string;
  kecamatanId?: CmsCell;
  kelurahan?: string;
  kelurahanId?: CmsCell;
  postalCode?: string;
}

/** `content` row as the REST API returns it. */
export interface CmsContentRecord {
  order: number;
  route: string;
  title?: string;
  description?: string;
  body: string;
}

/** Query the generated site hands to `HttpService.get()`; `sheetName` is the CMS key. */
export type CmsQuery = Record<string, string | number>;

/** One `profile` field: its kv label (column A) and the note `type` the form uses. */
interface ProfileField extends CmsHeader {
  /** Address level: column C carries the wiring id, so the row is `[name, id]`. */
  level?: boolean;
}

const PROFILE_FIELDS: ProfileField[] = [
  /* The CMS's own kv labels first, in `manifest.js` `SYSTEM_SHEETS[profile]` order (minus
     `timestamp`, which the CMS writes itself): a template-shipped `profile` tab is seeded from
     that list, so the owner's fields are the ones the tab already has. */
  { title: "UUID", type: "text" },
  { title: "Key", type: "text" },
  { title: "Website Category", type: "text" },
  { title: "Website Address", type: "text" },
  { title: "Website Hero Copywriting", type: "textarea" },
  { title: "Website Author", type: "text" },
  { title: "Email Address", type: "text" },
  { title: "Company Name", type: "text" },
  { title: "Logo", type: "url" },
  { title: "Street Name", type: "text" },
  { title: "Province", type: "text", level: true },
  { title: "City", type: "text", level: true },
  { title: "Kecamatan", type: "text", level: true },
  { title: "Kelurahan", type: "text", level: true },
  { title: "Postal Code", type: "text" },
  /* Below: the generator's read model (`presetFromCms()` needs it). `ensureKvLabels` in
     `Site.js` appends these rows to a tab that only carries the manifest's labels. */
  { title: "Slug", type: "text" },
  { title: "Name", type: "text" },
  { title: "Tagline", type: "textarea" },
  { title: "Theme", type: "text" },
  { title: "Locale", type: "text" },
  { title: "Model", type: "text" },
  { title: "Preset Schema", type: "number" },
  { title: "Engine Range", type: "text" },
  { title: "Engine Resolved", type: "text" },
  { title: "Generated At", type: "text" },
  { title: "SEO Title", type: "text" },
  { title: "SEO Description", type: "textarea" },
  { title: "SEO Keywords", type: "text" },
];

const PROFILE_HEADERS: CmsHeader[] = PROFILE_FIELDS.map(({ title, type }) => ({ title, type }));

const LEVEL_LABELS = new Set(PROFILE_FIELDS.filter((field) => field.level).map((field) => field.title));

const CONTENT_HEADERS: CmsHeader[] = [
  { title: "UUID", type: "text" },
  { title: "Key", type: "text" },
  { title: "Order", type: "number" },
  { title: "Route", type: "text" },
  { title: "Title", type: "text" },
  { title: "Description", type: "textarea" },
  { title: "Body", type: "textarea" },
];

/** Wizard ids, both spellings: the contract says dashed, fixtures say camelCase. */
function answer(answers: Record<string, unknown>, dashed: string, camel: string): string {
  for (const key of [dashed, camel]) {
    const value = answers[key];
    if (typeof value === "string" && value.trim() !== "") return value.trim();
  }
  return "";
}

/**
 * The `profile` body: one kv row per declared field, in `PROFILE_FIELDS` order.
 *
 * A kv row is `[value, id?]` — an address level keeps its display name in column B and the
 * wiring id in column C, which is what `TableBuilderService._renderKV` writes and
 * `DataService._readKv` reads back. `UUID` is the CMS's own row identifier
 * (`manifest.js` `propertyIdentifier: "UUID"`), so the site id doubles as a stable,
 * human-readable one; `Key` keeps the `<site>:profile` identity of the row.
 */
function profileBody(preset: iWebPreset): CmsCell[][] {
  const answers = preset.wizard.answers ?? {};
  // Address levels keep their wiring id next to the display name, as the kv pair did.
  const level = (dashed: string, camel: string): CmsCell => {
    const raw = answers[dashed] ?? answers[camel] ?? "";
    return typeof raw === "number" ? raw : String(raw);
  };

  // Keyed by label: the label is the sheet's column A, so a missing entry stays an empty row.
  const values: Record<string, CmsCell[]> = {
    // `UUID` stays empty: the CMS owns that row and fills it from `createMandatoryProps()`.
    // Identity is `Key` (`<site>:profile`), the column `SETTINGS.propertyIdentifier` names.
    UUID: [""],
    Key: [`${preset.id}:profile`],
    "Website Category": [answer(answers, "web-type", "webType")],
    // The manifest example is `namapilihanmu.com`: the site's own address, not its street.
    "Website Address": [preset.id],
    "Website Hero Copywriting": [answer(answers, "web-reason", "webReason")],
    "Website Author": [answer(answers, "web-author", "webAuthor")],
    "Email Address": [answer(answers, "contact-email", "contactEmail")],
    "Company Name": [answer(answers, "contact-company", "contactCompany")],
    Logo: [typeof answers["contact-logo"] === "string" ? String(answers["contact-logo"]) : ""],
    "Street Name": [answer(answers, "address-jalan", "addressJalan")],
    Province: [answer(answers, "address-propinsiName", "addressPropinsiName"), level("address-propinsi", "addressPropinsi")],
    City: [answer(answers, "address-kotaName", "addressKotaName"), level("address-kota", "addressKota")],
    Kecamatan: [
      answer(answers, "address-kecamatanName", "addressKecamatanName"),
      level("address-kecamatan", "addressKecamatan"),
    ],
    Kelurahan: [
      answer(answers, "address-kelurahanName", "addressKelurahanName"),
      level("address-kelurahan", "addressKelurahan"),
    ],
    "Postal Code": [answer(answers, "address-kodepos", "addressKodepos")],
    Slug: [preset.id],
    Name: [preset.site.name],
    Tagline: [preset.site.tagline ?? ""],
    Theme: [preset.theme],
    Locale: [preset.site.locale],
    Model: [preset.model],
    "Preset Schema": [preset.presetSchema],
    "Engine Range": [preset.engine.range],
    "Engine Resolved": [preset.engine.resolved],
    "Generated At": [preset.wizard.generatedAt],
    "SEO Title": [preset.site.seo?.title ?? ""],
    "SEO Description": [preset.site.seo?.description ?? ""],
    "SEO Keywords": [(preset.site.seo?.keywords ?? []).join(", ")],
  };

  return PROFILE_FIELDS.map((field) => {
    const row = values[field.title] ?? [];
    return field.level ? [row[0] ?? "", row[1] ?? ""] : [row[0] ?? ""];
  });
}

/** One `content` row per page, in preset order (1-based `Order`). */
function contentRows(preset: iWebPreset, issues: PresetIssue[]): CmsCell[][] {
  return preset.pages.flatMap((page: PresetPage, index) => {
    const body = JSON.stringify(page.content ?? {});
    if (body.length > BODY_LIMIT) {
      issues.push({
        code: "INVALID_SHAPE",
        detail: `Page "${page.id}" body is ${body.length} characters; a Sheets cell holds ${BODY_LIMIT}.`,
        where: `pages[${index}].content`,
      });
      return [];
    }
    // Route-keyed, so a regeneration keeps the same CMS row identity.
    const uuid = `${preset.id}:${page.route}`;
    return [[uuid, uuid, index + 1, page.route, page.id, "", body]];
  });
}

/**
 * Builds the tables the orchestrator writes into a site spreadsheet.
 *
 * `profile` and `content` always exist; a homepage slice (`preset.homepage`) adds one
 * table per section, so the owner edits `homepage_hero` / `homepage_faq` instead of
 * one opaque `Body` cell. A blueprint or content-model issue blocks the write.
 *
 * @param preset - Validated preset; `wizard.answers` supplies the profile columns.
 * @returns Tables plus any issue that prevents a faithful write.
 */
export function cmsTables(preset: iWebPreset): CmsTables {
  const issues: PresetIssue[] = [];
  const rows = contentRows(preset, issues);
  if (preset.pages.length === 0) {
    issues.push({
      code: "INVALID_SHAPE",
      detail: "A preset with no page cannot be stored.",
      where: "pages",
    });
  }

  const homepage = preset.homepage
    ? homepageTables({ siteId: preset.id, blueprint: preset.homepage.blueprint, content: preset.homepage.content })
    : undefined;

  return {
    tables: [
      {
        sheetName: CMS_SHEETS.profile,
        headers: PROFILE_HEADERS,
        rows: profileBody(preset),
        options: { vertical: true },
      },
      { sheetName: CMS_SHEETS.content, headers: CONTENT_HEADERS, rows },
      ...(homepage?.tables ?? []),
    ],
    issues: [...issues, ...(homepage?.issues ?? [])],
  };
}

/**
 * The read query a generated site makes.
 *
 * `sheetName` is the CMS's own parameter (never `sheet`); the response envelope is
 * unwrapped by `unwrapCms()`.
 *
 * `profile` is kv: one REST row per field, so the read asks for every one of them (a
 * `limit: 1` would return the `UUID` label row alone).
 *
 * @param target - `profile` (one kv row per field) or `content` (every page, ordered).
 * @param apiKey - Public read key; omitted when the deployment has none.
 */
export function cmsRead(target: "profile" | "content", apiKey = ""): CmsQuery {
  if (target === "profile") {
    return { sheetName: CMS_SHEETS.profile, limit: 100, ...(apiKey ? { apiKey } : {}) };
  }
  return {
    sheetName: CMS_SHEETS.content,
    sortBy: "order",
    order: "asc",
    limit: 100,
    ...(apiKey ? { apiKey } : {}),
  };
}

/** Result of reading one CMS envelope. */
export interface CmsPayload {
  rows: Record<string, unknown>[];
  fields?: Record<string, unknown>;
  meta?: Record<string, unknown>;
  issues: PresetIssue[];
}

/**
 * Unwraps the CMS REST envelope.
 *
 * GET success is `{ success, message, data, fields, meta }`; `statusCode` only shows
 * up on errors, so it is never assumed. Empty cells are absent from a row, which is
 * why callers use `??` defaults instead of reading keys directly.
 *
 * @param payload - Parsed JSON from the deployment.
 */
export function unwrapCms(payload: unknown): CmsPayload {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { rows: [], issues: [{ code: "INVALID_SHAPE", detail: "CMS response must be a JSON object." }] };
  }
  const record = payload as Record<string, unknown>;
  if (record.success === false || (typeof record.statusCode === "number" && record.statusCode >= 400)) {
    return {
      rows: [],
      issues: [
        {
          code: "INVALID_SHAPE",
          detail: `CMS answered ${String(record.statusCode ?? "error")}: ${String(record.message ?? "no message")}.`,
        },
      ],
    };
  }
  if (!Array.isArray(record.data)) {
    return { rows: [], issues: [{ code: "INVALID_SHAPE", detail: "CMS response has no `data` array." }] };
  }
  return {
    rows: record.data.filter((row): row is Record<string, unknown> => !!row && typeof row === "object" && !Array.isArray(row)),
    ...(record.fields && typeof record.fields === "object" ? { fields: record.fields as Record<string, unknown> } : {}),
    ...(record.meta && typeof record.meta === "object" ? { meta: record.meta as Record<string, unknown> } : {}),
    issues: [],
  };
}

/**
 * The CMS's own camelCase (`textTransform(value).toCamelCase()` in `src-server/Utils.js`).
 *
 * A kv read is keyed by the sheet's label, so the record keys must match the transform the
 * server applies — splitting on anything else would rename `SEO Title` to `seo-title`.
 *
 * @param label - Field label from column A.
 */
function camel(label: string): string {
  return label
    .trim()
    .split(/[\s\-_]+/)
    .filter(Boolean)
    .map((word, index) => (index === 0 ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()))
    .join("");
}

/**
 * Folds the `profile` kv rows back into the record `presetFromCms()` expects.
 *
 * The REST read of a kv table answers one row per field — `{ field, value, id }` — because
 * GViz always reads a sheet as a row table. An address level carries its display name in
 * `value` and the wiring id in `id`; the record keeps that split (`province` / `provinceId`),
 * which is the shape the one-row layout returned before the table went vertical.
 *
 * @param rows - `data` array of a `sheetName=profile` read.
 * @returns The flattened profile record; absent rows stay absent.
 */
export function profileFromCms(rows: Record<string, unknown>[]): CmsProfileRecord {
  const record: Record<string, CmsCell> = {};
  for (const row of Array.isArray(rows) ? rows : []) {
    const label = typeof row.field === "string" ? row.field.trim() : "";
    if (!label) continue;
    const key = camel(label);
    record[key] = (row.value ?? "") as CmsCell;
    if (LEVEL_LABELS.has(label)) record[`${key}Id`] = (row.id ?? "") as CmsCell;
  }
  return record as unknown as CmsProfileRecord;
}

/** One model name per preset; anything else is refused, never guessed. */
const MODELS = new Set<PresetModel>(["gallery", "profile", "store", "blog"]);

/**
 * Rebuilds a preset from the two stored tables (the inverse of `cmsTables`).
 *
 * Used by regeneration and by an adapter that prefers the CMS over the inlined
 * preset. `wizard.answers` is not stored in the CMS for privacy, so it comes back
 * empty; `generatedAt` survives in the `profile` row.
 *
 * @param input - `profile` row and every `content` row.
 * @returns The preset, or the issues that make it unreadable.
 */
export function presetFromCms(input: {
  profile: CmsProfileRecord;
  content: CmsContentRecord[];
}): { preset?: iWebPreset; issues: PresetIssue[]; } {
  const issues: PresetIssue[] = [];
  const { profile: site, content } = input;

  if (!MODELS.has(site.model)) {
    issues.push({ code: "UNKNOWN_MODEL", detail: `Unknown model ${JSON.stringify(site.model)}.`, where: "site.model" });
  }

  const pages: PresetPage[] = [...content]
    .sort((left, right) => Number(left.order) - Number(right.order))
    .flatMap((row) => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(row.body);
      } catch {
        issues.push({
          code: "INVALID_SHAPE",
          detail: `content row for route ${JSON.stringify(row.route)} has invalid JSON in Body.`,
          where: "content.body",
        });
        return [];
      }
      return [{ id: row.title || row.route.replace(/^\//, "") || "home", route: row.route, content: parsed }];
    });

  if (pages.length === 0) {
    issues.push({ code: "INVALID_SHAPE", detail: "No readable page in the content table.", where: "content" });
  }
  if (issues.length) return { issues };

  const keywords = site.seoKeywords
    ? String(site.seoKeywords)
      .split(",")
      .map((word) => word.trim())
      .filter(Boolean)
    : [];

  const preset: iWebPreset = {
    id: site.slug,
    presetSchema: 1,
    engine: { range: site.engineRange, resolved: site.engineResolved },
    model: site.model,
    theme: site.theme,
    site: {
      name: site.name,
      locale: site.locale,
      ...(site.tagline ? { tagline: site.tagline } : {}),
      ...(site.seoTitle || site.seoDescription || keywords.length
        ? {
          seo: {
            ...(site.seoTitle ? { title: site.seoTitle } : {}),
            ...(site.seoDescription ? { description: site.seoDescription } : {}),
            ...(keywords.length ? { keywords } : {}),
          },
        }
        : {}),
    },
    pages,
    wizard: { answers: {}, generatedAt: site.generatedAt },
  };

  return { preset, issues };
}
