import { describe, expect, it } from "vitest";

import {
  BODY_LIMIT,
  CMS_SHEETS,
  cmsRead,
  cmsTables,
  presetFromCms,
  profileCells,
  unwrapCms,
} from "../src/cms.ts";
import type { CmsContentRecord, CmsSiteRecord } from "../src/cms.ts";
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

/** Turns the writer's raw cell rows back into the API's camelCase records. */
function records(preset: iWebPreset): { site: CmsSiteRecord; content: CmsContentRecord[] } {
  const { tables } = cmsTables(preset);
  const toRecord = (table: (typeof tables)[number], row: (string | number)[]) =>
    Object.fromEntries(table.headers.map((header, index) => [keyOf(header.title), row[index]]));

  const site = toRecord(tables[0], tables[0].rows[0]) as unknown as CmsSiteRecord;
  const content = tables[1].rows.map((row) => toRecord(tables[1], row) as unknown as CmsContentRecord);
  return { site, content };
}

describe("cmsTables", () => {
  it("writes the site row in header order", () => {
    const { tables, issues } = cmsTables(storePreset);

    expect(issues).toEqual([]);
    expect(tables.map((table) => table.sheetName)).toEqual([CMS_SHEETS.site, CMS_SHEETS.content]);

    const [site] = tables;
    expect(site.headers.map((header) => header.title)).toEqual([
      "UUID",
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
      "Email",
      "Company",
      "Address",
      "Logo",
    ]);
    expect(site.rows).toHaveLength(1);
    expect(site.rows[0][0]).toBe("tenun-lestari");
    expect(site.rows[0][1]).toBe("tenun-lestari");
    expect(site.rows[0][6]).toBe("store");
    expect(site.rows[0][8]).toBe("^0.1.0");
    expect(site.rows[0][9]).toBe("0.1.3");
  });

  it("writes one ordered content row per page with the AST as JSON", () => {
    const { tables } = cmsTables(storePreset);
    const content = tables[1];

    expect(content.rows).toHaveLength(storePreset.pages.length);
    expect(content.rows.map((row) => row[0])).toEqual(["/", "/produk", "/checkout"].map((route) => `${storePreset.id}:${route}`));
    expect(content.rows.map((row) => row[1])).toEqual([1, 2, 3]);
    expect(content.rows.map((row) => row[2])).toEqual(["/", "/produk", "/checkout"]);
    expect(content.rows.map((row) => row[3])).toEqual(["home", "catalog", "checkout"]);
    expect(JSON.parse(String(content.rows[2][5]))).toEqual(storePreset.pages[2].content);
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

describe("profileCells", () => {
  it("maps dashed wizard ids onto the template labels and keeps address ids", () => {
    const cells = profileCells({
      "web-type": "ecommerce",
      "web-name": "Tenun Lestari",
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
    });

    expect(cells.map((cell) => cell.label)).toEqual([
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
    ]);
    expect(cells[0].value).toBe("ecommerce");
    expect(cells[7].value).toBe("Jl. Veteran 17");
    expect(cells[8]).toEqual({ label: "Province", value: "DKI Jakarta", id: 11 });
    expect(cells[12].value).toBe("10110");
  });

  it("leaves absent answers empty rather than inventing them", () => {
    const cells = profileCells({});

    expect(cells.every((cell) => cell.value === "" && (cell.id === undefined || cell.id === ""))).toBe(true);
  });
});

describe("cmsRead", () => {
  it("addresses the table with sheetName, never sheet", () => {
    expect(cmsRead("site")).toEqual({ sheetName: "site", limit: 1 });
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
    const { site, content } = records(storePreset);

    const { preset, issues } = presetFromCms({ site, content: [...content].reverse() });

    expect(issues).toEqual([]);
    expect(preset?.id).toBe(storePreset.id);
    expect(preset?.engine).toEqual(storePreset.engine);
    expect(preset?.theme).toBe(storePreset.theme);
    expect(preset?.pages.map((page) => page.route)).toEqual(["/", "/produk", "/checkout"]);
    expect(preset?.pages[2].content).toEqual(storePreset.pages[2].content);
  });

  it("reports invalid Body JSON instead of throwing", () => {
    const { site, content } = records(storePreset);
    content[0].body = "{not json";

    const { preset, issues } = presetFromCms({ site, content });

    expect(preset).toBeUndefined();
    expect(issues[0].code).toBe("INVALID_SHAPE");
    expect(issues[0].detail).toContain("invalid JSON");
  });

  it("refuses an unknown model", () => {
    const { site, content } = records(storePreset);

    const { issues } = presetFromCms({ site: { ...site, model: "shop" as never }, content });

    expect(issues[0].code).toBe("UNKNOWN_MODEL");
  });
});
