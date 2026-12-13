import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";

/**
 * `Site.js` runs inside Google Apps Script, so it cannot be imported: the file is a set of
 * top-level function declarations with no modules. This harness evaluates it in a bare
 * context and calls one function — `normaliseTables()`, the gate every `site` action passes
 * through before a copy is made.
 *
 * The defect it guards is not hypothetical: the function used to read a bare `headers`
 * (and `rows`) instead of the table's own fields, so a live job failed with
 * `headers is not defined` **after** the copy and the seed had already run.
 */
const SOURCE = readFileSync(fileURLToPath(new URL("../apps-script/Site.js", import.meta.url)), "utf8");

type NormaliseTables = (input: unknown) => Array<{
  sheetName: string;
  headers: Array<{ title: string; type: string; }>;
  rows: unknown[];
  options?: { vertical?: boolean; nativeTable?: boolean; tableName?: string; };
}>;

function load(): NormaliseTables {
  const context: Record<string, unknown> = {};
  runInNewContext(SOURCE, context);
  const fn = context.normaliseTables;
  if (typeof fn !== "function") throw new Error("normaliseTables is not declared at the top of Site.js");
  return fn as NormaliseTables;
}

describe("Site.js normaliseTables", () => {
  it("maps each table's own headers and rows", () => {
    const tables = load()([
      {
        sheetName: "profile",
        headers: ["Slug", { title: "Stage", type: "select" }],
        rows: [["ronarajutan-com", "live"]],
      },
      { sheetName: "homepage_hero", headers: ["Title"], rows: [["Anyaman tangan"]] },
    ]);

    expect(tables).toEqual([
      {
        sheetName: "profile",
        headers: [
          { title: "Slug", type: "text" },
          { title: "Stage", type: "select" },
        ],
        rows: [["ronarajutan-com", "live"]],
        // A normal table defaults to a native Sheets table named `<sheet>_Table`.
        options: { nativeTable: true, tableName: "profile_Table" },
      },
      {
        sheetName: "homepage_hero",
        headers: [{ title: "Title", type: "text" }],
        rows: [["Anyaman tangan"]],
        options: { nativeTable: true, tableName: "homepage_hero_Table" },
      },
    ]);
  });

  it("keeps a kv table vertical-only, with no native Sheets table", () => {
    const [table] = load()([
      {
        sheetName: "profile",
        headers: ["Slug"],
        rows: [["ronarajutan-com"]],
        options: { vertical: true },
      },
    ]);

    expect(table.options).toEqual({ vertical: true });
  });

  it("accepts a table with no rows, which is legal before content exists", () => {
    const [table] = load()([{ sheetName: "profile", headers: ["Slug"], rows: [] }]);
    expect(table.rows).toEqual([]);
  });

  it("rejects a table without a sheet name", () => {
    expect(() => load()([{ headers: ["Slug"], rows: [] }])).toThrow(/sheetName is required/);
  });

  it("rejects a header cell that is neither a title nor { title, type }", () => {
    expect(() => load()([{ sheetName: "profile", headers: [""], rows: [] }])).toThrow(
      /headers\[0\] must be a title/,
    );
  });
});

/**
 * `seedSite()` is the only place the orchestrator calls the CMS library, and the shape it
 * hands over is load-bearing: `TableBuilderService._render()` does
 * `sheet.getRange(row, 1, body.length, body[0].length)`.
 *
 * Passing records (`[{ Title: "…" }]`) makes `body[0].length` undefined, and Apps Script
 * reports it as `Parameter (number,number,number,null) … getRange` — a message that names
 * nothing about the real mistake. These tests pin the positional shape instead.
 */
interface CreateTableCall {
  sheetName: string;
  headers: string[];
  body: Array<Array<string | number | boolean>>;
  options?: { vertical?: boolean; };
}

/** Loads `Site.js` with the CMS stubbed, and exposes `seedSite` plus what it recorded. */
function loadSeed(created = true): {
  seed: (spreadsheet: unknown, tables: unknown[]) => Array<{ sheetName: string; rows: number; }>;
  calls: CreateTableCall[];
  upserts: Array<{ sheetName: string; record: Record<string, unknown>; }>;
} {
  const calls: CreateTableCall[] = [];
  const upserts: Array<{ sheetName: string; record: Record<string, unknown>; }> = [];
  const context: Record<string, unknown> = {
    AIO_CMS: {
      CORE: {
        initialize: () => ({}),
        createTable: (schema: CreateTableCall) => {
          calls.push(schema);
          return { created };
        },
        submitFormRecord: (sheetName: string, record: Record<string, unknown>) => {
          upserts.push({ sheetName, record });
        },
      },
    },
    ScriptApp: { getOAuthToken: () => "token" },
    PROPS: {},
  };
  runInNewContext(SOURCE, context);

  return {
    seed: context.seedSite as (spreadsheet: unknown, tables: unknown[]) => Array<{ sheetName: string; rows: number; }>,
    calls,
    upserts,
  };
}

/** The sheet calls `typeHeaders`/`ensureKvLabels` make: row 1 notes, column A labels, appends. */
function fakeSheet(lastRow = 1, labels: string[] = []) {
  const notes: string[] = [];
  const rows: Array<Array<string>> = [];
  return {
    notes,
    rows,
    sheet: {
      getLastRow: () => lastRow,
      getRange: () => ({
        setNotes: (value: string[][]) => notes.push(...value.flat()),
        getValues: () => labels.map((label) => [label]),
        setValues: (value: string[][]) => rows.push(...value),
      }),
    },
  };
}

describe("Site.js seedSite", () => {
  it("hands createTable positional rows, not records", () => {
    const { seed, calls } = loadSeed();
    const { sheet } = fakeSheet();

    const result = seed(
      { getId: () => "sheet-id", getSheetByName: () => sheet },
      [
        {
          sheetName: "profile",
          headers: [
            { title: "Slug", type: "text" },
            { title: "Stage", type: "text" },
          ],
          rows: [["ronarajutan-com", "live"]],
          options: { nativeTable: true, tableName: "profile_Table" },
        },
      ],
    );

    expect(result).toEqual([{ sheetName: "profile", rows: 1 }]);
    expect(calls).toEqual([
      {
        sheetName: "profile",
        headers: ["Slug", "Stage"],
        body: [["ronarajutan-com", "live"]],
        options: { nativeTable: true, tableName: "profile_Table" },
      },
    ]);
  });

  it("keeps a short row aligned and fills the gaps with empty strings", () => {
    const { seed, calls } = loadSeed();
    const { sheet } = fakeSheet();

    seed(
      { getId: () => "sheet-id", getSheetByName: () => sheet },
      [
        {
          sheetName: "homepage_hero",
          headers: [
            { title: "Title", type: "text" },
            { title: "Image", type: "text" },
          ],
          rows: [["Anyaman tangan"]],
        },
      ],
    );

    expect(calls[0].body).toEqual([["Anyaman tangan", ""]]);
  });

  it("restores the authored header types after the tab is created", () => {
    const { seed } = loadSeed();
    const { sheet, notes } = fakeSheet();

    seed(
      { getId: () => "sheet-id", getSheetByName: () => sheet },
      [{ sheetName: "profile", headers: [{ title: "Stage", type: "select" }], rows: [] }],
    );

    expect(notes).toEqual(['{"title":"Stage","type":"select"}']);
  });
});

/**
 * A kv table (`options: { vertical: true }`) is the `profile` layout: `headers` are field
 * labels and each body row is `[value, id?]`. The CMS renders it with `_renderKV`, whose row 1
 * is the fixed `Field/Value/Id` header — so there is no authored note to restore — and its
 * re-seed path takes one record for the whole table, not one record per row.
 */
describe("Site.js seedSite kv tables", () => {
  const table = {
    sheetName: "profile",
    headers: [
      { title: "Website Category", type: "text" },
      { title: "Province", type: "text" },
      { title: "Postal Code", type: "text" },
    ],
    rows: [["ecommerce"], ["DKI Jakarta", 11], ["10110"]],
    options: { vertical: true },
  };

  it("passes the vertical layout through to createTable", () => {
    const { seed, calls } = loadSeed();
    const { sheet } = fakeSheet();

    seed({ getId: () => "sheet-id", getSheetByName: () => sheet }, [table]);

    expect(calls[0].options).toEqual({ vertical: true });
    // Rows are padded to the header count as for any table; `_renderKV` reads `[0]` and `[1]`.
    expect(calls[0].body).toEqual([
      ["ecommerce", "", ""],
      ["DKI Jakarta", 11, ""],
      ["10110", "", ""],
    ]);
  });

  it("leaves the fixed Field/Value/Id header alone", () => {
    const { seed } = loadSeed();
    const { sheet, notes } = fakeSheet();

    seed({ getId: () => "sheet-id", getSheetByName: () => sheet }, [table]);

    expect(notes).toEqual([]);
  });

  it("re-seeds an existing kv tab with one labelled record", () => {
    const { seed, calls, upserts } = loadSeed(false);
    const { sheet } = fakeSheet();

    seed({ getId: () => "sheet-id", getSheetByName: () => sheet }, [table]);

    expect(calls).toHaveLength(1);
    expect(upserts).toEqual([
      {
        sheetName: "profile",
        record: {
          websiteCategory: "ecommerce",
          // A level sends the id under the field name and the display name under `<key>Name`.
          province: 11,
          provinceName: "DKI Jakarta",
          postalCode: "10110",
        },
      },
    ]);
  });

  it("appends the label rows a manifest-shaped tab is missing, then upserts", () => {
    const { seed, upserts } = loadSeed(false);
    // The template's own tabs only carry the CMS manifest's labels and id-address ids.
    const { sheet, rows } = fakeSheet(3, ["Website Category", "Website Address"]);

    seed({ getId: () => "sheet-id", getSheetByName: () => sheet }, [table]);

    // `_upsertKv` only writes a label it finds, so the two unknown rows are added first.
    expect(rows).toEqual([
      ["Province", "", ""],
      ["Postal Code", "", ""],
    ]);
    expect(upserts).toHaveLength(1);
  });
});
