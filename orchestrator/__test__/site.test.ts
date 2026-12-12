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
      },
      {
        sheetName: "homepage_hero",
        headers: [{ title: "Title", type: "text" }],
        rows: [["Anyaman tangan"]],
      },
    ]);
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
}

/** Loads `Site.js` with the CMS stubbed, and exposes `seedSite` plus what it recorded. */
function loadSeed(): {
  seed: (spreadsheet: unknown, tables: unknown[]) => Array<{ sheetName: string; rows: number }>;
  calls: CreateTableCall[];
  upserts: Array<{ sheetName: string; record: Record<string, unknown> }>;
} {
  const calls: CreateTableCall[] = [];
  const upserts: Array<{ sheetName: string; record: Record<string, unknown> }> = [];
  const context: Record<string, unknown> = {
    AIO_CMS: {
      CORE: {
        initialize: () => ({}),
        createTable: (schema: CreateTableCall) => {
          calls.push(schema);
          return { created: true };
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
    seed: context.seedSite as (spreadsheet: unknown, tables: unknown[]) => Array<{ sheetName: string; rows: number }>,
    calls,
    upserts,
  };
}

/** The two sheet calls `typeHeaders` makes on a freshly created tab. */
function fakeSheet() {
  const notes: string[] = [];
  return {
    notes,
    sheet: {
      getRange: () => ({ setNotes: (value: string[][]) => notes.push(...value.flat()) }),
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
        },
      ],
    );

    expect(result).toEqual([{ sheetName: "profile", rows: 1 }]);
    expect(calls).toEqual([
      {
        sheetName: "profile",
        headers: ["Slug", "Stage"],
        body: [["ronarajutan-com", "live"]],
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
