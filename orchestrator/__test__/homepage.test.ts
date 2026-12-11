import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { cmsTables } from "../src/cms.ts";
import {
  HOMEPAGE_SECTIONS,
  HOMEPAGE_VARIANTS,
  homepageManifest,
  homepageSheetName,
  homepageTables,
  validateHomepageBlueprint,
  validateHomepageContent,
} from "../src/homepage.ts";
import type { HomepageBlueprint, HomepageContentIntent } from "../src/types.ts";
import { galleryPreset } from "./fixtures.ts";

const GOLDEN = join(dirname(fileURLToPath(import.meta.url)), "golden", "warna");

function readJson(name: string): unknown {
  return JSON.parse(readFileSync(join(GOLDEN, name), "utf8"));
}

/** The WARNA slice: one hero and one FAQ collection, both editable. */
const blueprint = readJson("layout-blueprint.json");
const content = readJson("ai-output.json");

describe("homepage section catalogue", () => {
  it("normalises a logical key to a tab name Google Sheets accepts", () => {
    expect(homepageSheetName("homepage:faq")).toBe("homepage_faq");
    expect(homepageSheetName("homepage:benefits")).toBe("homepage_benefits");
    expect(HOMEPAGE_SECTIONS.faq.key).toBe("homepage:faq");
    expect(HOMEPAGE_SECTIONS.faq.sheetName).toBe("homepage_faq");
  });

  it("keeps singleton and collection variants apart", () => {
    expect(HOMEPAGE_SECTIONS.hero.kind).toBe("singleton");
    expect(HOMEPAGE_SECTIONS.faq.kind).toBe("collection");
    expect(HOMEPAGE_VARIANTS["hero.split"].kind).toBe("hero");
    expect(HOMEPAGE_VARIANTS["collection.accordion"].builder).toBe("accordion");
  });
});

describe("validateHomepageBlueprint", () => {
  it("normalises the WARNA blueprint and fills collection defaults", () => {
    const { blueprint: normalised, issues } = validateHomepageBlueprint(blueprint);

    expect(issues).toEqual([]);
    expect(normalised?.route).toBe("/");
    expect(normalised?.sections.map((section) => section.id)).toEqual(["hero", "faq"]);
    expect(normalised?.sections[1].source).toEqual({
      table: "homepage:faq",
      sheetName: "homepage_faq",
      filter: { Published: true },
      orderBy: "Order",
    });
  });

  it("defaults a collection filter when the blueprint omits one", () => {
    const bare = {
      id: "home",
      route: "/",
      sections: [
        {
          id: "faq",
          variant: "collection.accordion",
          source: { table: "homepage:faq", sheetName: "homepage_faq" },
          slots: { title: "Title" },
        },
      ],
    };

    const { blueprint: normalised, issues } = validateHomepageBlueprint(bare);

    expect(issues).toEqual([]);
    expect(normalised?.sections[0].source.filter).toEqual({ Published: true });
    expect(normalised?.sections[0].source.orderBy).toBe("Order");
  });

  it("rejects an unknown section, variant, slot and bound column", () => {
    const bad = {
      id: "home",
      route: "/",
      sections: [
        {
          id: "pricing",
          variant: "hero.split",
          source: { table: "homepage:pricing", sheetName: "homepage_pricing" },
          slots: {},
        },
        {
          id: "hero",
          variant: "hero.mosaic",
          source: { table: "homepage:hero", sheetName: "homepage_hero" },
          slots: {},
        },
        {
          id: "faq",
          variant: "collection.accordion",
          source: { table: "homepage:faq", sheetName: "homepage_faq" },
          slots: { headline: "Title" },
        },
        {
          id: "cta",
          variant: "cta.banner",
          source: { table: "homepage:cta", sheetName: "homepage_cta" },
          slots: { title: "Headline", actions: { label: "CTA Label", url: "CTA URL" } },
        },
      ],
    };

    const { blueprint: refused, issues } = validateHomepageBlueprint(bad);

    expect(refused).toBeUndefined();
    expect(issues.map((issue) => issue.code)).toEqual([
      "UNKNOWN_SECTION",
      "UNKNOWN_VARIANT",
      "UNKNOWN_SLOT",
      "MISSING_FIELD",
      "UNKNOWN_COLUMN",
      "MISSING_FIELD",
    ]);
  });

  it("rejects a source table that is not the section's own", () => {
    const misplaced = {
      id: "home",
      route: "/",
      sections: [
        {
          id: "hero",
          variant: "hero.split",
          source: { table: "homepage:about", sheetName: "homepage_about" },
          slots: { title: "Title", media: "Image", actions: { label: "CTA Label", url: "CTA URL" } },
        },
      ],
    };

    const { issues } = validateHomepageBlueprint(misplaced);

    expect(issues.map((issue) => issue.code)).toEqual(["UNKNOWN_TABLE", "UNKNOWN_TABLE"]);
  });

  it("rejects a duplicate section and a variant of the wrong kind", () => {
    const bad = {
      id: "home",
      route: "/",
      sections: [
        {
          id: "faq",
          variant: "collection.accordion",
          source: { table: "homepage:faq", sheetName: "homepage_faq" },
          slots: { title: "Title" },
        },
        {
          id: "faq",
          variant: "hero.centered",
          source: { table: "homepage:faq", sheetName: "homepage_faq" },
          slots: { title: "Title" },
        },
      ],
    };

    const { issues } = validateHomepageBlueprint(bad);

    expect(issues.map((issue) => issue.code)).toEqual(["DUPLICATE_SECTION"]);
  });

  it("refuses a collection that cannot be ordered, and a filtered singleton", () => {
    const bad = {
      id: "home",
      route: "/",
      sections: [
        {
          id: "faq",
          variant: "collection.accordion",
          source: { table: "homepage:faq", sheetName: "homepage_faq", orderBy: "Position" },
          slots: { title: "Title" },
        },
        {
          id: "hero",
          variant: "hero.split",
          source: { table: "homepage:hero", sheetName: "homepage_hero", filter: { Published: true } },
          slots: { title: "Title", media: "Image", actions: { label: "CTA Label", url: "CTA URL" } },
        },
      ],
    };

    const { issues } = validateHomepageBlueprint(bad);

    expect(issues.map((issue) => issue.code)).toEqual(["UNKNOWN_COLUMN", "INVALID_SHAPE"]);
  });
});

describe("validateHomepageContent", () => {
  const normalised = validateHomepageBlueprint(blueprint).blueprint as HomepageBlueprint;

  it("accepts the golden copy", () => {
    expect(validateHomepageContent(normalised, content)).toEqual({ issues: [] });
  });

  it("requires the copy and matches it to the section kind", () => {
    expect(validateHomepageContent(normalised, undefined).issues[0].code).toBe("MISSING_FIELD");

    const wrongKind = validateHomepageContent(normalised, { hero: [], faq: {} });
    expect(wrongKind.issues.map((issue) => issue.code)).toEqual(["INVALID_SHAPE", "INVALID_SHAPE"]);
  });
});

describe("homepageTables", () => {
  it("emits one flat CMS table per section with metadata and a manifest", () => {
    const result = homepageTables({ siteId: "warna", blueprint, content });

    expect(result.issues).toEqual([]);
    expect(result.tables.map((table) => table.sheetName)).toEqual(["homepage_hero", "homepage_faq"]);

    const [hero, faq] = result.tables;
    expect(hero.headers.map((header) => header.title)).toEqual([
      "UUID",
      "Key",
      "Eyebrow",
      "Title",
      "Description",
      "Image",
      "CTA Label",
      "CTA URL",
    ]);
    expect(hero.rows).toHaveLength(1);
    expect(hero.rows[0][0]).toBe("warna-hero-001");

    expect(faq.headers.map((header) => header.title)).toEqual(["UUID", "Key", "Order", "Published", "Title", "Description"]);
    expect(faq.rows.map((row) => row[2])).toEqual([1, 2]);
    expect(faq.rows.map((row) => row[3])).toEqual([true, true]);
    expect(faq.rows.map((row) => row[0])).toEqual(["warna-faq-001", "warna-faq-002"]);
    expect(faq.rows.map((row) => row[1])).toEqual(["warna:faq:1", "warna:faq:2"]);

    expect(result.manifest).toEqual(homepageManifest(result.blueprint as HomepageBlueprint));
    expect(result.manifest[1]).toEqual({
      id: "homepage:faq",
      sheetName: "homepage_faq",
      kind: "collection",
      variant: "collection.accordion",
      columns: ["UUID", "Key", "Order", "Published", "Title", "Description"],
    });
  });

  it("matches the checked-in golden fixture", () => {
    expect(homepageTables({ siteId: "warna", blueprint, content })).toEqual(readJson("content-model.json"));
  });

  it("rejects a section without content and a field the table does not author", () => {
    const result = homepageTables({
      siteId: "warna",
      blueprint,
      content: { hero: { Title: "Halo", Subtitle: "bukan kolom" }, about: {} },
    });

    expect(result.tables).toEqual([]);
    expect(result.issues.map((issue) => issue.code)).toEqual([
      "UNKNOWN_TABLE",
      "UNKNOWN_COLUMN",
      "MISSING_FIELD",
      "MISSING_FIELD",
    ]);
  });

  it("rejects an empty required slot", () => {
    const result = homepageTables({
      siteId: "warna",
      blueprint,
      content: {
        hero: { Title: "  ", Image: "https://example.test/hero.jpg" },
        faq: [],
      },
    });

    expect(result.issues).toEqual([
      { code: "MISSING_FIELD", detail: "homepage.content.hero.Title is required by \"hero.split\".", where: "homepage.content.hero.Title" },
    ]);
  });

  it("blocks the whole write when the blueprint is invalid", () => {
    const result = homepageTables({ siteId: "warna", blueprint: { sections: [] }, content });

    expect(result.tables).toEqual([]);
    expect(result.manifest).toEqual([]);
    expect(result.issues[0].code).toBe("INVALID_SHAPE");
  });
});

describe("cmsTables with a homepage slice", () => {
  it("appends the section tables to the site and content tables", () => {
    const preset = {
      ...galleryPreset,
      homepage: {
        blueprint: blueprint as HomepageBlueprint,
        content: content as HomepageContentIntent,
      },
    };

    const { tables, issues } = cmsTables(preset);

    expect(issues).toEqual([]);
    expect(tables.map((table) => table.sheetName)).toEqual([
      "profile",
      "content",
      "homepage_hero",
      "homepage_faq",
    ]);
  });

  it("reports the content-model issue instead of seeding a broken table", () => {
    const preset = {
      ...galleryPreset,
      homepage: { blueprint: blueprint as HomepageBlueprint, content: {} },
    };

    const { tables, issues } = cmsTables(preset);

    expect(tables.map((table) => table.sheetName)).toEqual(["profile", "content"]);
    expect(issues.map((issue) => issue.code)).toEqual(["MISSING_FIELD", "MISSING_FIELD"]);
  });
});
