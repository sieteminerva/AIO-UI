import { describe, expect, it } from "vitest";

import {
  BODY_LIMIT,
  CMS_SHEETS,
  cmsRead,
  cmsTables,
  presetFromCms,
  profileFromCms,
  unwrapCms,
} from "../src/cms.ts";
import type { CmsCell, CmsContentRecord, CmsProfileRecord } from "../src/cms.ts";
import type { iWebPreset } from "../src/types.ts";
import { galleryPreset, storePreset } from "./fixtures.ts";

/** camelCase of a header title — the key the CMS returns in a record row. */
function keyOf(title: string): string {
  return title
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((part, index) => (index === 0 ? part.toLowerCase() : part[0].toUpperCase() + part.slice(1)))
    .join("");
}

/**
 * Turns the writer's raw cells back into what the REST API answers.
 *
 * `profile` is kv, so its REST rows are `{ field, value, id }` — the shape
 * `profileFromCms()` folds back into one record. `content` is still a row table.
 */
function records(preset: iWebPreset): { profile: CmsProfileRecord; content: CmsContentRecord[]; } {
  const { tables } = cmsTables(preset);
  const [profileTable, contentTable] = tables;

  const kvRows = profileTable.rows.map((row, index) => ({
    field: profileTable.headers[index].title,
    value: row[0] ?? "",
    id: row[1] ?? "",
  }));

  const toRecord = (table: (typeof tables)[number], row: CmsCell[]) =>
    Object.fromEntries(table.headers.map((header, index) => [keyOf(header.title), row[index]]));

  const profile = profileFromCms(kvRows);
  const content = contentTable.rows.map((row) => toRecord(contentTable, row) as unknown as CmsContentRecord);
  return { profile, content };
}

describe("cmsTables", () => {
  it("writes profile as kv: one labelled row per field", () => {
    const { tables, issues } = cmsTables(storePreset);

    expect(issues).toEqual([]);
    expect(tables.map((table) => table.sheetName)).toEqual([CMS_SHEETS.profile, CMS_SHEETS.content]);

    const [profile] = tables;
    // The CMS resolves this to the kv renderer (`TableBuilderService._renderKV`).
    expect(profile.options).toEqual({ vertical: true });

    const labels = profile.headers.map((header) => header.title);
    // The CMS manifest's own kv labels first (`manifest.js` `SYSTEM_SHEETS[profile]`), then
    // the generator's read model: `Site.js` appends those rows to a manifest-shaped tab.
    expect(labels).toEqual([
      "UUID",
      "Key",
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
      "Slug",
      "Name",
      "Tagline",
      "Theme",
      "Locale",
      "Model",
      "Preset Schema",
      "Engine Range",
      "Engine Resolved",
      "Generated At",
      "SEO Title",
      "SEO Description",
      "SEO Keywords",
    ]);

    // One body row per label: `[value]`, or `[name, id]` for an address level.
    expect(profile.rows).toHaveLength(labels.length);
    const row = (label: string) => profile.rows[labels.indexOf(label)];
    // `UUID` is the CMS's own row: it stays empty and `createMandatoryProps()` fills it.
    expect(row("UUID")).toEqual([""]);
    expect(row("Key")).toEqual(["tenun-lestari:profile"]);
    expect(row("Website Address")).toEqual(["tenun-lestari"]);
    expect(row("Model")).toEqual(["store"]);
    expect(row("Preset Schema")).toEqual([1]);
    expect(row("Engine Resolved")).toEqual(["0.1.3"]);
    expect(row("Province")).toEqual(["", ""]);
  });

  it("writes one ordered content row per page with the AST as JSON", () => {
    const { tables } = cmsTables(storePreset);
    const content = tables[1];

    expect(content.rows).toHaveLength(storePreset.pages.length);
    expect(content.rows.map((row) => row[0])).toEqual(["/", "/produk", "/checkout"].map((route) => `${storePreset.id}:${route}`));
    expect(content.rows.map((row) => row[1])).toEqual(["/", "/produk", "/checkout"].map((route) => `${storePreset.id}:${route}`));
    expect(content.rows.map((row) => row[2])).toEqual([1, 2, 3]);
    expect(content.rows.map((row) => row[3])).toEqual(["/", "/produk", "/checkout"]);
    expect(content.rows.map((row) => row[4])).toEqual(["home", "catalog", "checkout"]);
    expect(JSON.parse(String(content.rows[2][6]))).toEqual(storePreset.pages[2].content);
  });

  it("reports a page body that cannot fit a cell instead of truncating it", () => {
    const huge: iWebPreset = {
      ...galleryPreset,
      pages: [{ id: "home", route: "/", content: { text: "x".repeat(BODY_LIMIT) } }],
    };

    const { tables, issues } = cmsTables(huge);

    expect(tables[1].rows).toHaveLength(0);
    expect(issues).toHaveLength(1);
    expect(issues[0].detail).toContain(String(BODY_LIMIT));
  });
});

describe("profile columns", () => {
  /** The kv row of one label: `[value]`, or `[name, id]` for an address level. */
  function profileRow(preset: iWebPreset, label: string): CmsCell[] {
    const table = cmsTables(preset).tables[0];
    return table.rows[table.headers.map((header) => header.title).indexOf(label)];
  }

  it("maps dashed wizard ids into the profile fields and keeps address ids in column C", () => {
    const preset: iWebPreset = {
      ...storePreset,
      wizard: {
        ...storePreset.wizard,
        answers: {
          "web-type": "ecommerce",
          "web-reason": "Kain yang bercerita.",
          "web-author": "Sri",
          "contact-email": "hello@tenun.id",
          "contact-company": "Tenun Lestari",
          "address-jalan": "Jl. Veteran 17",
          "address-propinsi": 11,
          "address-propinsiName": "DKI Jakarta",
          "address-kota": 156,
          "address-kotaName": "Jakarta Pusat",
          "address-kecamatan": 1913,
          "address-kecamatanName": "Gambir",
          "address-kelurahan": 25024,
          "address-kelurahanName": "Gambir",
          "address-kodepos": "10110",
        },
      },
    };

    // The kv row carries the display name in B and the wiring id in C.
    expect(profileRow(preset, "Province")).toEqual(["DKI Jakarta", 11]);
    expect(profileRow(preset, "City")).toEqual(["Jakarta Pusat", 156]);
    expect(profileRow(preset, "Postal Code")).toEqual(["10110"]);

    const { profile } = records(preset);

    expect(profile.websiteCategory).toBe("ecommerce");
    expect(profile.websiteHeroCopywriting).toBe("Kain yang bercerita.");
    expect(profile.websiteAuthor).toBe("Sri");
    expect(profile.websiteAddress).toBe("tenun-lestari");
    expect(profile.emailAddress).toBe("hello@tenun.id");
    expect(profile.companyName).toBe("Tenun Lestari");
    expect(profile.streetName).toBe("Jl. Veteran 17");
    expect(profile.province).toBe("DKI Jakarta");
    expect(profile.provinceId).toBe(11);
    expect(profile.postalCode).toBe("10110");
  });

  it("leaves absent answers empty rather than inventing them", () => {
    const { profile } = records({ ...storePreset, wizard: { ...storePreset.wizard, answers: {} } });

    expect(profile.websiteCategory).toBe("");
    expect(profile.provinceId).toBe("");
    expect(profile.postalCode).toBe("");
  });
});

describe("profileFromCms", () => {
  it("folds kv rows into one record and turns multi-word labels into camelCase keys", () => {
    const profile = profileFromCms([
      { field: "Slug", value: "tenun-lestari", id: null },
      { field: "SEO Title", value: "Tenun Lestari", id: null },
      { field: "Preset Schema", value: 1, id: null },
      { field: "Province", value: "DKI Jakarta", id: 11 },
    ]);

    expect(profile.slug).toBe("tenun-lestari");
    expect(profile.seoTitle).toBe("Tenun Lestari");
    expect(profile.presetSchema).toBe(1);
    expect(profile.province).toBe("DKI Jakarta");
    expect(profile.provinceId).toBe(11);
  });

  it("ignores rows without a label", () => {
    expect(profileFromCms([{ value: "orphan" }, {}])).toEqual({});
  });
});

describe("cmsRead", () => {
  it("addresses the table with sheetName, never sheet", () => {
    // `profile` is kv: one row per field, so the read asks for all of them.
    expect(cmsRead("profile")).toEqual({ sheetName: "profile", limit: 100 });
    expect(cmsRead("content", "read-key")).toEqual({
      sheetName: "content",
      sortBy: "order",
      order: "asc",
      limit: 100,
      apiKey: "read-key",
    });
  });
});

describe("unwrapCms", () => {
  it("reads the success envelope and keeps fields/meta", () => {
    const payload = {
      success: true,
      message: "Data retrieved successfully.",
      data: [{ route: "/" }, { route: "/produk" }],
      fields: { content: [] },
      meta: { totalItems: 2 },
    };

    expect(unwrapCms(payload)).toMatchObject({
      rows: payload.data,
      fields: payload.fields,
      meta: payload.meta,
      issues: [],
    });
  });

  it("turns an error envelope into one issue", () => {
    const result = unwrapCms({ statusCode: 400, success: false, message: "Sheet name is required." });

    expect(result.rows).toEqual([]);
    expect(result.issues[0].detail).toContain("Sheet name is required.");
  });

  it("refuses a payload without a data array", () => {
    expect(unwrapCms({ success: true }).issues).toHaveLength(1);
    expect(unwrapCms("nope").issues).toHaveLength(1);
  });
});

describe("presetFromCms", () => {
  it("round-trips every page, ordered by Order", () => {
    const { profile, content } = records(storePreset);

    const { preset, issues } = presetFromCms({ profile, content: [...content].reverse() });

    expect(issues).toEqual([]);
    expect(preset?.id).toBe(storePreset.id);
    expect(preset?.engine).toEqual(storePreset.engine);
    expect(preset?.theme).toBe(storePreset.theme);
    expect(preset?.pages.map((page) => page.route)).toEqual(["/", "/produk", "/checkout"]);
    expect(preset?.pages[2].content).toEqual(storePreset.pages[2].content);
  });

  it("reports invalid Body JSON instead of throwing", () => {
    const { profile, content } = records(storePreset);
    content[0].body = "{not json";

    const { preset, issues } = presetFromCms({ profile, content });

    expect(preset).toBeUndefined();
    expect(issues[0].code).toBe("INVALID_SHAPE");
    expect(issues[0].detail).toContain("invalid JSON");
  });

  it("refuses an unknown model", () => {
    const { profile, content } = records(storePreset);

    const { issues } = presetFromCms({ profile: { ...profile, model: "shop" as never }, content });

    expect(issues[0].code).toBe("UNKNOWN_MODEL");
  });
});
