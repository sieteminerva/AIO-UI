/**
 * HOMEPAGE CONTENT MODEL + LAYOUT BLUEPRINT — the editable half of a site.
 *
 * Contract: `docs/generator/homepage-content-contract.md` (rows),
 * `docs/generator/homepage-layout-contract.md` (variants and slots) and
 * `orchestrator/TASK.md` §5A–§5B.
 *
 * Three concerns stay separate on purpose:
 *
 * - content  → one small CMS table per section (`homepage_hero`, `homepage_faq`),
 * - layout   → a validated blueprint: section order, variants, slot → column bindings,
 * - metadata → `UUID`, `Order`, `Published`, owned here, never authored by the AI.
 *
 * The section key is semantic and may contain `:`; Google Sheets rejects that in a
 * tab name, so the physical name is the normalised form (`homepage:faq` →
 * `homepage_faq`) and both live in the manifest. No caller rebuilds the physical
 * name by itself: it reads the manifest or `homepageSheetName()`.
 *
 * Pure functions only (band rule 1): no `node:*`, no `fetch`, no filesystem.
 */
import { BUILDER_CATALOGUE, UNIMPLEMENTED_BUILDERS } from "./catalogue.ts";
import type { CmsCell, CmsHeader, CmsTable } from "./cms.ts";
import type {
  HomepageBlueprint,
  HomepageBlueprintSection,
  HomepageRecord,
  HomepageSectionId,
  HomepageTableManifest,
  PresetIssue,
} from "./types.ts";

/** Singleton sections hold one row; collection sections hold one row per item. */
export type HomepageSectionKind = "singleton" | "collection";

/** The semantic slots a layout variant may bind to CMS columns. */
export type HomepageSlot = "eyebrow" | "title" | "description" | "media" | "value" | "actions";

/** One authored column: the header note the CMS receives is `{ title, type }`. */
export interface HomepageColumn {
  title: string;
  type: CmsHeader["type"];
}

export interface HomepageSectionSpec {
  id: HomepageSectionId;
  kind: HomepageSectionKind;
  /** Logical key carried by the manifest and the preset (`homepage:hero`). */
  key: string;
  /** Physical Google Sheets tab name (`homepage_hero`). */
  sheetName: string;
  /** Editable columns, in CMS order. `UUID`/`Order`/`Published` are added by the model. */
  columns: HomepageColumn[];
}

/** System metadata per section kind. The owner never edits these columns. */
const SYSTEM_COLUMNS: Record<HomepageSectionKind, HomepageColumn[]> = {
  singleton: [
    { title: "UUID", type: "text" },
    { title: "Key", type: "text" },
  ],
  collection: [
    { title: "UUID", type: "text" },
    { title: "Key", type: "text" },
    { title: "Order", type: "number" },
    { title: "Published", type: "checkbox" },
  ],
};

/** A logical key → the tab name Google Sheets accepts. Deterministic and reversible. */
export function homepageSheetName(key: string): string {
  return key
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function section(
  id: HomepageSectionId,
  kind: HomepageSectionKind,
  columns: Array<[string, CmsHeader["type"]]>,
): HomepageSectionSpec {
  const key = `homepage:${id}`;
  return {
    id,
    kind,
    key,
    sheetName: homepageSheetName(key),
    columns: columns.map(([title, type]) => ({ title, type })),
  };
}

/** §3 of the content contract: one physical table per homepage section. */
export const HOMEPAGE_SECTIONS: Record<HomepageSectionId, HomepageSectionSpec> = {
  hero: section("hero", "singleton", [
    ["Eyebrow", "text"],
    ["Title", "text"],
    ["Description", "textarea"],
    ["Image", "url"],
    ["CTA Label", "text"],
    ["CTA URL", "url"],
  ]),
  about: section("about", "singleton", [
    ["Title", "text"],
    ["Description", "textarea"],
    ["Image", "url"],
  ]),
  stats: section("stats", "collection", [
    ["Title", "text"],
    ["Value", "text"],
    ["Description", "text"],
  ]),
  benefits: section("benefits", "collection", [
    ["Title", "text"],
    ["Description", "textarea"],
    ["Image", "url"],
  ]),
  faq: section("faq", "collection", [
    ["Title", "text"],
    ["Description", "textarea"],
  ]),
  cta: section("cta", "singleton", [
    ["Title", "text"],
    ["Description", "textarea"],
    ["CTA Label", "text"],
    ["CTA URL", "url"],
  ]),
};

/** The semantic slots a variant may declare, and the columns each one binds. */
const ACTION_SLOTS = { label: "CTA Label", url: "CTA URL" } as const;

const SLOT_COLUMNS: Record<HomepageSlot, [string, string?]> = {
  eyebrow: ["Eyebrow"],
  title: ["Title"],
  description: ["Description"],
  media: ["Image"],
  value: ["Value"],
  actions: [ACTION_SLOTS.label, ACTION_SLOTS.url],
};

export type HomepageVariantKind = "hero" | "content" | "collection" | "cta";

export interface HomepageVariant {
  kind: HomepageVariantKind;
  /** Slots the variant can render; `required` slots must carry a value. */
  slots: Array<{ name: HomepageSlot; required?: boolean; }>;
  /** Builder word the variant renders with, validated against the AIO-UI catalogue. */
  builder?: string;
}

function variant(
  kind: HomepageVariantKind,
  slots: Array<[HomepageSlot, boolean?]>,
  builder?: string,
): HomepageVariant {
  return {
    kind,
    slots: slots.map(([name, required]) => ({ name, ...(required ? { required } : {}) })),
    ...(builder ? { builder } : {}),
  };
}

/** §2 of the layout contract. Adding a variant means adding one row here. */
export const HOMEPAGE_VARIANTS: Record<string, HomepageVariant> = {
  "hero.centered": variant("hero", [["title", true], ["description"], ["actions"]]),
  "hero.split": variant("hero", [["eyebrow"], ["title", true], ["description"], ["media", true], ["actions"]]),
  "hero.media-right": variant("hero", [["eyebrow"], ["title", true], ["description"], ["media", true], ["actions"]]),
  "content.text-only": variant("content", [["title", true], ["description"]]),
  "content.image-left": variant("content", [["title", true], ["description"], ["media", true]]),
  "content.image-right": variant("content", [["title", true], ["description"], ["media", true]]),
  "collection.grid": variant("collection", [["title", true], ["description"], ["media"]]),
  "collection.list": variant("collection", [["title", true], ["description"], ["media"]]),
  "collection.carousel": variant("collection", [["title", true], ["description"], ["media"]], "carousel"),
  "collection.accordion": variant("collection", [["title", true], ["description"]], "accordion"),
  "cta.banner": variant("cta", [["title", true], ["description"], ["actions", true]]),
  "cta.centered": variant("cta", [["title", true], ["description"], ["actions", true]]),
  "cta.split": variant("cta", [["title", true], ["description"], ["actions", true]]),
};

/** A section renders with a variant of its own kind; nothing else is legal. */
const SECTION_VARIANT_KIND: Record<HomepageSectionId, HomepageVariantKind> = {
  hero: "hero",
  about: "content",
  stats: "collection",
  benefits: "collection",
  faq: "collection",
  cta: "cta",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asText(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() !== "" ? value.trim() : undefined;
}

function isSectionId(value: string): value is HomepageSectionId {
  return Object.hasOwn(HOMEPAGE_SECTIONS, value);
}

function isVariantId(value: string): boolean {
  return Object.hasOwn(HOMEPAGE_VARIANTS, value);
}

/** Columns of a section that a variant's slots bind, in section (CMS) order. */
function boundColumns(spec: HomepageSectionSpec, variant: HomepageVariant): HomepageColumn[] {
  const bound = new Set(variant.slots.flatMap((slot) => SLOT_COLUMNS[slot.name].filter((title) => !!title)));
  return spec.columns.filter((column) => bound.has(column.title));
}

/** Full header list of a section table: system metadata first, then bound columns. */
function tableColumns(spec: HomepageSectionSpec, variant: HomepageVariant): HomepageColumn[] {
  return [...SYSTEM_COLUMNS[spec.kind], ...boundColumns(spec, variant)];
}

export interface HomepageBlueprintCheck {
  /** Present only when `issues` is empty; collections carry the normalised defaults. */
  blueprint?: HomepageBlueprint;
  issues: PresetIssue[];
}

/**
 * Validates and normalises a layout blueprint before any CMS side effect.
 *
 * Rejects exactly what the layout contract §6 lists: unknown variant, unknown slot,
 * slot bound to a missing column, a source table that is not the section's own, and a
 * builder the AIO-UI catalogue cannot render.
 *
 * @param input - Raw blueprint (parsed JSON from the AI or the editor).
 * @returns A blueprint with canonical keys/sheet names, or every issue found.
 */
export function validateHomepageBlueprint(input: unknown): HomepageBlueprintCheck {
  if (!isRecord(input)) {
    return { issues: [{ code: "INVALID_SHAPE", detail: "`homepage.blueprint` must be a JSON object.", where: "homepage" }] };
  }

  const issues: PresetIssue[] = [];
  const list = input.sections;
  if (!Array.isArray(list) || list.length === 0) {
    return {
      issues: [{ code: "INVALID_SHAPE", detail: "A blueprint needs at least one section.", where: "homepage.sections" }],
    };
  }

  const id = asText(input.id) ?? "home";
  const route = asText(input.route);
  if (!route || !route.startsWith("/")) {
    issues.push({ code: "MISSING_FIELD", detail: "`homepage.route` must start with `/`.", where: "homepage.route" });
  }

  const seen = new Set<string>();
  const sections: HomepageBlueprintSection[] = [];

  list.forEach((raw, index) => {
    const where = `homepage.sections[${index}]`;
    if (!isRecord(raw)) {
      issues.push({ code: "INVALID_SHAPE", detail: `${where} must be an object.`, where });
      return;
    }

    const sectionId = asText(raw.id);
    if (!sectionId || !isSectionId(sectionId)) {
      issues.push({
        code: "UNKNOWN_SECTION",
        detail: `${where}.id ${JSON.stringify(raw.id)} is not a homepage section.`,
        where: `${where}.id`,
      });
      return;
    }
    if (seen.has(sectionId)) {
      issues.push({
        code: "DUPLICATE_SECTION",
        detail: `Section ${JSON.stringify(sectionId)} appears twice in the blueprint.`,
        where: `${where}.id`,
      });
      return;
    }
    seen.add(sectionId);

    const spec = HOMEPAGE_SECTIONS[sectionId];
    const variantId = asText(raw.variant);
    if (!variantId || !isVariantId(variantId)) {
      issues.push({
        code: "UNKNOWN_VARIANT",
        detail: `${where}.variant ${JSON.stringify(raw.variant)} is not in the layout catalogue.`,
        where: `${where}.variant`,
      });
      return;
    }
    const layout = HOMEPAGE_VARIANTS[variantId];

    if (layout.kind !== SECTION_VARIANT_KIND[sectionId]) {
      issues.push({
        code: "UNKNOWN_VARIANT",
        detail: `Variant ${JSON.stringify(variantId)} renders ${layout.kind}, not a ${spec.kind === "singleton" ? "singleton" : "collection"} \`${sectionId}\` section.`,
        where: `${where}.variant`,
      });
    }
    if (layout.builder && (!Object.hasOwn(BUILDER_CATALOGUE, layout.builder) || UNIMPLEMENTED_BUILDERS.has(layout.builder))) {
      issues.push({
        code: "UNKNOWN_BUILDER",
        detail: `Variant ${JSON.stringify(variantId)} needs builder ${JSON.stringify(layout.builder)}, which no package implements.`,
        where: `${where}.variant`,
      });
    }

    if (!isRecord(raw.source)) {
      issues.push({ code: "INVALID_SHAPE", detail: `${where}.source is required.`, where: `${where}.source` });
      return;
    }
    const table = asText(raw.source.table);
    if (table !== spec.key) {
      issues.push({
        code: "UNKNOWN_TABLE",
        detail: `${where}.source.table must be ${JSON.stringify(spec.key)}, got ${JSON.stringify(raw.source.table)}.`,
        where: `${where}.source.table`,
      });
    }
    const sheetName = asText(raw.source.sheetName);
    if (sheetName !== spec.sheetName) {
      issues.push({
        code: "UNKNOWN_TABLE",
        detail: `${where}.source.sheetName must be ${JSON.stringify(spec.sheetName)}, got ${JSON.stringify(raw.source.sheetName)}.`,
        where: `${where}.source.sheetName`,
      });
    }

    const source: HomepageBlueprintSection["source"] = { table: spec.key, sheetName: spec.sheetName };
    if (spec.kind === "collection") {
      const orderBy = raw.source.orderBy === undefined ? "Order" : asText(raw.source.orderBy);
      if (orderBy !== "Order") {
        issues.push({
          code: "UNKNOWN_COLUMN",
          detail: `${where}.source.orderBy must be "Order" so the collection stays orderable.`,
          where: `${where}.source.orderBy`,
        });
      }
      source.orderBy = "Order";

      const filter = raw.source.filter === undefined ? { Published: true } : raw.source.filter;
      if (!isRecord(filter)) {
        issues.push({ code: "INVALID_SHAPE", detail: `${where}.source.filter must be an object.`, where: `${where}.source.filter` });
      } else {
        const normalised: Record<string, HomepageCellValue> = {};
        Object.entries(filter).forEach(([column, value]) => {
          if (column !== "Published") {
            issues.push({
              code: "UNKNOWN_COLUMN",
              detail: `${where}.source.filter keys ${JSON.stringify(column)}; only \`Published\` is filtered.`,
              where: `${where}.source.filter`,
            });
            return;
          }
          if (typeof value !== "boolean") {
            issues.push({
              code: "INVALID_SHAPE",
              detail: `${where}.source.filter.Published must be a boolean.`,
              where: `${where}.source.filter.Published`,
            });
            return;
          }
          normalised[column] = value;
        });
        source.filter = normalised;
      }
    } else if (raw.source.orderBy !== undefined || raw.source.filter !== undefined) {
      issues.push({
        code: "INVALID_SHAPE",
        detail: `A singleton section cannot be ordered or filtered.`,
        where: `${where}.source`,
      });
    }

    const slots = validateSlots(raw.slots, spec, layout, where, issues);
    sections.push({ id: sectionId, variant: variantId, source, slots });
  });

  if (issues.length) return { issues };
  return { blueprint: { id, route: route as string, sections }, issues: [] };
}

function validateSlots(
  raw: unknown,
  spec: HomepageSectionSpec,
  layout: HomepageVariant,
  where: string,
  issues: PresetIssue[],
): HomepageBlueprintSection["slots"] {
  const slots: HomepageBlueprintSection["slots"] = {};
  if (!isRecord(raw)) {
    issues.push({ code: "INVALID_SHAPE", detail: `${where}.slots must be an object.`, where: `${where}.slots` });
    return slots;
  }

  const authored = new Set(spec.columns.map((column) => column.title));
  const declared = new Map(layout.slots.map((slot) => [slot.name, slot]));

  Object.entries(raw).forEach(([name, value]) => {
    const slot = declared.get(name as HomepageSlot);
    if (!slot) {
      issues.push({
        code: "UNKNOWN_SLOT",
        detail: `${where}.slots.${name} is not a slot of ${JSON.stringify(Object.keys(HOMEPAGE_VARIANTS).find((key) => HOMEPAGE_VARIANTS[key] === layout) ?? "this variant")}.`,
        where: `${where}.slots.${name}`,
      });
      return;
    }

    if (name === "actions") {
      if (!isRecord(value)) {
        issues.push({
          code: "INVALID_SHAPE",
          detail: `${where}.slots.actions must be { label, url }.`,
          where: `${where}.slots.actions`,
        });
        return;
      }
      const label = asText(value.label);
      const url = asText(value.url);
      if (label !== ACTION_SLOTS.label || url !== ACTION_SLOTS.url) {
        issues.push({
          code: "UNKNOWN_COLUMN",
          detail: `${where}.slots.actions must bind { label: "CTA Label", url: "CTA URL" }.`,
          where: `${where}.slots.actions`,
        });
        return;
      }
      slots.actions = { label: ACTION_SLOTS.label, url: ACTION_SLOTS.url };
      return;
    }

    const column = asText(value);
    if (!column || !authored.has(column)) {
      issues.push({
        code: "UNKNOWN_COLUMN",
        detail: `${where}.slots.${name} binds ${JSON.stringify(value)}, which \`${spec.sheetName}\` does not author.`,
        where: `${where}.slots.${name}`,
      });
      return;
    }
    if (!SLOT_COLUMNS[name as HomepageSlot].includes(column)) {
      issues.push({
        code: "UNKNOWN_COLUMN",
        detail: `${where}.slots.${name} must bind ${JSON.stringify(SLOT_COLUMNS[name as HomepageSlot][0])}, got ${JSON.stringify(column)}.`,
        where: `${where}.slots.${name}`,
      });
      return;
    }
    slots[name] = column;
  });

  layout.slots.forEach((slot) => {
    if (!slot.required) return;
    if (slots[slot.name] === undefined) {
      issues.push({
        code: "MISSING_FIELD",
        detail: `${where}.slots.${slot.name} is required by this variant.`,
        where: `${where}.slots.${slot.name}`,
      });
    }
  });

  return slots;
}

/** Cell values an owner may edit. Metadata (`UUID`/`Order`/`Published`) is not here. */
export type HomepageCellValue = string | number | boolean;

export interface HomepageTablesInput {
  /** Site slug; the UUID prefix that keeps a regeneration's row identity stable. */
  siteId: string;
  /** Raw or validated blueprint — validated here when it is not already a blueprint. */
  blueprint: unknown;
  /** Raw homepage content intent (the AI's copy, keyed by section id). */
  content: unknown;
}

export interface HomepageTablesResult {
  /** Normalised blueprint, present only when `issues` is empty. */
  blueprint?: HomepageBlueprint;
  /** Section key → physical table + variant + header list, for the frontend. */
  manifest: HomepageTableManifest[];
  /** One CMS table per section, ready for `siteAction`'s `tables` payload. */
  tables: CmsTable[];
  issues: PresetIssue[];
}

/** Result of checking homepage copy against a blueprint, with no row built. */
export interface HomepageContentCheck {
  issues: PresetIssue[];
}

/**
 * Validates the copy against a validated blueprint — the site-independent half.
 *
 * Split from `homepageTables()` so the AI gate (`parseAiContent`) can check a section
 * table without a site id or a built row.
 *
 * @param blueprint - Blueprint that passed `validateHomepageBlueprint()`.
 * @param content - Raw content intent, keyed by section id.
 * @returns Every unknown section, unknown column and missing required value.
 */
export function validateHomepageContent(blueprint: HomepageBlueprint, content: unknown): HomepageContentCheck {
  const issues: PresetIssue[] = [];
  if (content === undefined) {
    return {
      issues: [{ code: "MISSING_FIELD", detail: "`homepage.content` is required when a blueprint exists.", where: "homepage.content" }],
    };
  }
  if (!isRecord(content)) {
    return {
      issues: [{ code: "INVALID_SHAPE", detail: "`homepage.content` must be a JSON object keyed by section.", where: "homepage.content" }],
    };
  }

  const referenced = new Set(blueprint.sections.map((section) => section.id));
  Object.keys(content).forEach((key) => {
    if (!isSectionId(key) || !referenced.has(key)) {
      issues.push({
        code: "UNKNOWN_TABLE",
        detail: `Homepage content for ${JSON.stringify(key)} is not referenced by the blueprint.`,
        where: `homepage.content.${key}`,
      });
    }
  });

  blueprint.sections.forEach((section) => {
    const spec = HOMEPAGE_SECTIONS[section.id];
    const layout = HOMEPAGE_VARIANTS[section.variant];
    recordsOf(spec, content[section.id], issues).forEach((record, index) => {
      checkRecord(section, spec, layout, record, index, issues);
    });
  });

  return { issues };
}

/**
 * Turns homepage content intent into the section tables `siteAction` seeds.
 *
 * Order of operations matters: the blueprint is validated first, because it decides
 * which columns each table gets, then the copy. `UUID`, `Order` and `Published` are
 * assigned here so the AI can never invent row identity.
 *
 * @param input - Site id, blueprint and content intent.
 * @returns Manifest, CMS tables and issues; tables are empty when any issue exists.
 */
export function homepageTables(input: HomepageTablesInput): HomepageTablesResult {
  const check = validateHomepageBlueprint(input.blueprint);
  if (!check.blueprint) return { manifest: [], tables: [], issues: check.issues };

  const blueprint = check.blueprint;
  const contentCheck = validateHomepageContent(blueprint, input.content);
  if (contentCheck.issues.length) return { manifest: [], tables: [], issues: contentCheck.issues };

  const content = input.content as Record<string, unknown>;
  const ignored: PresetIssue[] = [];
  const tables: CmsTable[] = blueprint.sections.map((section) => {
    const spec = HOMEPAGE_SECTIONS[section.id];
    const layout = HOMEPAGE_VARIANTS[section.variant];
    const records = recordsOf(spec, content[section.id], ignored);

    return {
      sheetName: spec.sheetName,
      headers: tableColumns(spec, layout).map((column): CmsHeader => ({ title: column.title, type: column.type })),
      rows: records.map((record, index) => rowOf(spec, layout, record, index, input.siteId)),
    };
  });

  const duplicates = duplicateHeaders(tables);
  if (duplicates.length) {
    return {
      manifest: [],
      tables: [],
      issues: duplicates.map((detail) => ({ code: "DUPLICATE_HEADER", detail })),
    };
  }

  return { blueprint, manifest: homepageManifest(blueprint), tables, issues: [] };
}

function recordsOf(spec: HomepageSectionSpec, raw: unknown, issues: PresetIssue[]): HomepageRecord[] {
  if (raw === undefined) {
    issues.push({
      code: "MISSING_FIELD",
      detail: `Homepage section ${JSON.stringify(spec.id)} has no content.`,
      where: `homepage.content.${spec.id}`,
    });
    return [];
  }
  if (spec.kind === "singleton") {
    if (!isRecord(raw)) {
      issues.push({
        code: "INVALID_SHAPE",
        detail: `\`${spec.sheetName}\` is a singleton; its content must be one object.`,
        where: `homepage.content.${spec.id}`,
      });
      return [];
    }
    return [raw as HomepageRecord];
  }
  if (!Array.isArray(raw)) {
    issues.push({
      code: "INVALID_SHAPE",
      detail: `\`${spec.sheetName}\` is a collection; its content must be an array of objects.`,
      where: `homepage.content.${spec.id}`,
    });
    return [];
  }
  const records: HomepageRecord[] = [];
  raw.forEach((item, index) => {
    if (!isRecord(item)) {
      issues.push({
        code: "INVALID_SHAPE",
        detail: `homepage.content.${spec.id}[${index}] must be an object.`,
        where: `homepage.content.${spec.id}[${index}]`,
      });
      return;
    }
    records.push(item as HomepageRecord);
  });
  return records;
}

function checkRecord(
  section: HomepageBlueprintSection,
  spec: HomepageSectionSpec,
  layout: HomepageVariant,
  record: HomepageRecord,
  index: number,
  issues: PresetIssue[],
): void {
  const where = `homepage.content.${spec.id}${spec.kind === "collection" ? `[${index}]` : ""}`;
  const authored = new Set(spec.columns.map((column) => column.title));

  Object.entries(record).forEach(([key, value]) => {
    if (!authored.has(key)) {
      issues.push({
        code: "UNKNOWN_COLUMN",
        detail: `${where}.${key} is not a column of \`${spec.sheetName}\`.`,
        where: `${where}.${key}`,
      });
      return;
    }
    if (typeof value !== "string" && typeof value !== "number" && typeof value !== "boolean") {
      issues.push({
        code: "INVALID_SHAPE",
        detail: `${where}.${key} must be a string, number or boolean.`,
        where: `${where}.${key}`,
      });
    }
  });

  layout.slots.forEach((slot) => {
    if (!slot.required) return;
    const title = SLOT_COLUMNS[slot.name][0];
    if (!authored.has(title)) return;
    const value = record[title];
    if (value === undefined || value === null || String(value).trim() === "") {
      issues.push({
        code: "MISSING_FIELD",
        detail: `${where}.${title} is required by ${JSON.stringify(section.variant)}.`,
        where: `${where}.${title}`,
      });
    }
  });
}

function rowOf(
  spec: HomepageSectionSpec,
  layout: HomepageVariant,
  record: HomepageRecord,
  index: number,
  siteId: string,
): CmsCell[] {
  const order = index + 1;
  const uuid = `${siteId}-${spec.id}-${String(order).padStart(3, "0")}`;
  const published = record.Published === undefined ? true : record.Published;

  return tableColumns(spec, layout).map((column): CmsCell => {
    if (column.title === "UUID") return uuid;
    if (column.title === "Key") return `${siteId}:${spec.id}:${order}`;
    if (column.title === "Order") return order;
    if (column.title === "Published") return typeof published === "boolean" ? published : true;
    const value = record[column.title];
    return value === undefined || value === null ? "" : value;
  });
}

function duplicateHeaders(tables: CmsTable[]): string[] {
  const found: string[] = [];
  tables.forEach((table) => {
    const seen = new Set<string>();
    table.headers.forEach((header) => {
      if (seen.has(header.title)) found.push(`\`${table.sheetName}\` declares ${JSON.stringify(header.title)} twice.`);
      seen.add(header.title);
    });
  });
  return found;
}

/**
 * The preset-side manifest (§8 of the content contract).
 *
 * The frontend binds sections through this list instead of reconstructing sheet
 * names, so a logical key and a physical tab always travel together.
 *
 * @param blueprint - A blueprint that passed `validateHomepageBlueprint()`.
 */
export function homepageManifest(blueprint: HomepageBlueprint): HomepageTableManifest[] {
  return blueprint.sections.map((section) => {
    const spec = HOMEPAGE_SECTIONS[section.id];
    const layout = HOMEPAGE_VARIANTS[section.variant];
    return {
      id: spec.key,
      sheetName: spec.sheetName,
      kind: spec.kind,
      variant: section.variant,
      columns: tableColumns(spec, layout).map((column) => column.title),
    };
  });
}
