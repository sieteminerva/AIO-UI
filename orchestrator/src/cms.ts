/**
 * CMS CONTRACT — the shapes an AIO-GAS-CMS spreadsheet accepts.
 *
 * The generator owns three tables in every site spreadsheet:
 *
 * - `site`    one row, the public read model (name, tagline, theme, contact…)
 * - `content` one row per page (`body` = the page content AST as JSON)
 * - `profile` the template's kv table, written from the wizard answers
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

/** Sheet names the generator writes. `profile` is registered in the template's `_schema` only. */
export const CMS_SHEETS = { site: "site", content: "content", profile: "profile" } as const;

export type CmsCell = string | number | boolean;

/** One header cell: its title (also the camelCase key source) and the note `type`. */
export interface CmsHeader {
  title: string;
  type: "text" | "textarea" | "number" | "url" | "checkbox";
}

/** A table is a header list plus rows of raw cell values, in header order. */
export interface CmsTable {
  sheetName: string;
  headers: CmsHeader[];
  rows: CmsCell[][];
}

export interface CmsTables {
  tables: CmsTable[];
  /** Empty means "safe to write"; a too-large page is reported, never truncated. */
  issues: PresetIssue[];
}

/** `site` row as the REST API returns it (camelCase keys, empty cells absent). */
export interface CmsSiteRecord {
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
  email?: string;
  company?: string;
  address?: string;
  logo?: string;
}

/** `content` row as the REST API returns it. */
export interface CmsContentRecord {
  order: number;
  route: string;
  title?: string;
  description?: string;
  body: string;
}

/** One `profile` kv row: label in column A, value in B, id in C (address levels). */
export interface CmsProfileCell {
  label: string;
  value: CmsCell;
  id?: CmsCell;
}

/** Query the generated site hands to `HttpService.get()`; `sheetName` is the CMS key. */
export type CmsQuery = Record<string, string | number>;

const SITE_HEADERS: CmsHeader[] = [
  { title: "UUID", type: "text" },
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
  { title: "Email", type: "text" },
  { title: "Company", type: "text" },
  { title: "Address", type: "textarea" },
  { title: "Logo", type: "url" },
];

const CONTENT_HEADERS: CmsHeader[] = [
  { title: "UUID", type: "text" },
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
 * The `site` row, in header order.
 *
 * `UUID` is the CMS's row identifier (`manifest.js` `propertyIdentifier: "UUID"`): a
 * table without it cannot be read through the API at all, so the site id doubles as a
 * stable, human-readable one.
 */
function siteRow(preset: iWebPreset): CmsCell[] {
  const answers = preset.wizard.answers ?? {};
  const address = [
    answer(answers, "address-jalan", "addressJalan"),
    answer(answers, "address-kota", "addressKota"),
    answer(answers, "address-propinsi", "addressPropinsi"),
  ]
    .filter(Boolean)
    .join(", ");

  return [
    preset.id,
    preset.id,
    preset.site.name,
    preset.site.tagline ?? "",
    preset.theme,
    preset.site.locale,
    preset.model,
    preset.presetSchema,
    preset.engine.range,
    preset.engine.resolved,
    preset.wizard.generatedAt,
    preset.site.seo?.title ?? "",
    preset.site.seo?.description ?? "",
    (preset.site.seo?.keywords ?? []).join(", "),
    answer(answers, "contact-email", "contactEmail"),
    answer(answers, "contact-company", "contactCompany"),
    address,
    typeof answers["contact-logo"] === "string" ? String(answers["contact-logo"]) : "",
  ];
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
    return [[uuid, index + 1, page.route, page.id, "", body]];
  });
}

/**
 * Builds the tables the orchestrator writes into a site spreadsheet.
 *
 * `site` and `content` always exist; a homepage slice (`preset.homepage`) adds one
 * table per section, so the owner edits `homepage_hero` / `homepage_faq` instead of
 * one opaque `Body` cell. A blueprint or content-model issue blocks the write.
 *
 * @param preset - Validated preset; `wizard.answers` supplies the contact fields.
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
      { sheetName: CMS_SHEETS.site, headers: SITE_HEADERS, rows: [siteRow(preset)] },
      { sheetName: CMS_SHEETS.content, headers: CONTENT_HEADERS, rows },
      ...(homepage?.tables ?? []),
    ],
    issues: [...issues, ...(homepage?.issues ?? [])],
  };
}

/** Header labels the template's `profile` kv table already declares, in order. */
const PROFILE_LABELS = [
  "Website Category",
  "Website Address",
  "Website Hero Copywriting",
  "Website Author",
  "Email Address",
  "Company Name",
  "Logo",
  "Street Name",
  "Province",
  "City",
  "Kecamatan",
  "Kelurahan",
  "Postal Code",
] as const;

/**
 * Maps wizard answers onto the template's kv `profile` rows.
 *
 * Keys are the template's **header labels** — the wizard ids (`web-type`) do not
 * survive camelCase normalisation, so writing them would create orphan rows. Address
 * levels keep their id in column C, which the CMS reads back as `<key>`/`<key>Name`.
 *
 * @param answers - Raw wizard answers (dashed-case ids are the contract).
 * @returns Rows to write over `profile!A2:C`, in template order.
 */
export function profileCells(answers: Record<string, unknown>): CmsProfileCell[] {
  const text = (dashed: string, camel: string): string => answer(answers, dashed, camel);
  const level = (dashed: string, camel: string): CmsCell => {
    const raw = answers[dashed] ?? answers[camel] ?? "";
    return typeof raw === "number" ? raw : String(raw);
  };

  return [
    { label: PROFILE_LABELS[0], value: text("web-type", "webType") },
    { label: PROFILE_LABELS[1], value: text("web-name", "webName") },
    { label: PROFILE_LABELS[2], value: text("web-reason", "webReason") },
    { label: PROFILE_LABELS[3], value: text("web-author", "webAuthor") },
    { label: PROFILE_LABELS[4], value: text("contact-email", "contactEmail") },
    { label: PROFILE_LABELS[5], value: text("contact-company", "contactCompany") },
    {
      label: PROFILE_LABELS[6],
      value: typeof answers["contact-logo"] === "string" ? String(answers["contact-logo"]) : "",
    },
    { label: PROFILE_LABELS[7], value: text("address-jalan", "addressJalan") },
    { label: PROFILE_LABELS[8], value: text("address-propinsiName", "addressPropinsiName"), id: level("address-propinsi", "addressPropinsi") },
    { label: PROFILE_LABELS[9], value: text("address-kotaName", "addressKotaName"), id: level("address-kota", "addressKota") },
    { label: PROFILE_LABELS[10], value: text("address-kecamatanName", "addressKecamatanName"), id: level("address-kecamatan", "addressKecamatan") },
    { label: PROFILE_LABELS[11], value: text("address-kelurahanName", "addressKelurahanName"), id: level("address-kelurahan", "addressKelurahan") },
    { label: PROFILE_LABELS[12], value: text("address-kodepos", "addressKodepos") },
  ];
}

/**
 * The read query a generated site makes.
 *
 * `sheetName` is the CMS's own parameter (never `sheet`); the response envelope is
 * unwrapped by `unwrapCms()`.
 *
 * @param target - `site` (one row) or `content` (every page, ordered).
 * @param apiKey - Public read key; omitted when the deployment has none.
 */
export function cmsRead(target: "site" | "content", apiKey = ""): CmsQuery {
  if (target === "site") {
    return { sheetName: CMS_SHEETS.site, limit: 1, ...(apiKey ? { apiKey } : {}) };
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

/** One model name per preset; anything else is refused, never guessed. */
const MODELS = new Set<PresetModel>(["gallery", "profile", "store", "blog"]);

/**
 * Rebuilds a preset from the two stored tables (the inverse of `cmsTables`).
 *
 * Used by regeneration and by an adapter that prefers the CMS over the inlined
 * preset. `wizard.answers` is not stored in the CMS for privacy, so it comes back
 * empty; `generatedAt` survives in the `site` row.
 *
 * @param input - `site` row and every `content` row.
 * @returns The preset, or the issues that make it unreadable.
 */
export function presetFromCms(input: {
  site: CmsSiteRecord;
  content: CmsContentRecord[];
}): { preset?: iWebPreset; issues: PresetIssue[]; } {
  const issues: PresetIssue[] = [];
  const { site, content } = input;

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
