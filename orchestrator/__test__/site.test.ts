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
