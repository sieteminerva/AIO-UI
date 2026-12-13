import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * The API project's bootstrap runs inside Google Apps Script, so it cannot be imported.
 * This harness lifts the literal out of `Api.js` and runs it against a fake spreadsheet:
 * the migration it performs (add `Key`, point SETTINGS at it, rebuild HEADERS) is the
 * contract the live site depends on, and a silent typo there is invisible until a real
 * job fails with `Identifier column "Key" not found`.
 */
const SOURCE = readFileSync(fileURLToPath(new URL("../apps-script/Api.js", import.meta.url)), "utf8");

const OPEN = "const BOOTSTRAP_SOURCE = `";

function bootstrapSource(): string {
  const start = SOURCE.indexOf(OPEN);
  if (start < 0) throw new Error("BOOTSTRAP_SOURCE literal not found in apps-script/Api.js");
  const end = SOURCE.indexOf("\n`;", start);
  if (end < start) throw new Error("BOOTSTRAP_SOURCE literal is not closed");
  return SOURCE.slice(start + OPEN.length, end);
}

type Grid = string[][];

class FakeRange {
  private sheet: FakeSheet;
  private row: number;
  private col: number;
  private rows: number;
  private cols: number;

  constructor (sheet: FakeSheet, row: number, col: number, rows: number, cols: number) {
    this.sheet = sheet;
    this.row = row;
    this.col = col;
    this.rows = rows;
    this.cols = cols;
  }

  getValues(): string[][] {
    return Array.from({ length: this.rows }, (_, r) =>
      Array.from({ length: this.cols }, (_, c) => this.sheet.at(this.row + r, this.col + c)),
    );
  }

  getValue(): string {
    return this.sheet.at(this.row, this.col);
  }

  setValue(value: string): void {
    this.sheet.put(this.row, this.col, value);
  }

  setValues(values: string[][]): void {
    values.forEach((line, r) => line.forEach((value, c) => this.sheet.put(this.row + r, this.col + c, value)));
  }

  setNote(note: string): void {
    this.sheet.notes.set(`${this.row}:${this.col}`, note);
  }

  getNotes(): string[][] {
    return Array.from({ length: this.rows }, (_, r) =>
      Array.from({ length: this.cols }, (_, c) => this.sheet.notes.get(`${this.row + r}:${this.col + c}`) ?? ""),
    );
  }
}

class FakeSheet {
  grid: Grid = [];
  notes = new Map<string, string>();
  private name: string;

  constructor (name: string) {
    this.name = name;
  }

  getName(): string {
    return this.name;
  }

  at(row: number, col: number): string {
    return this.grid[row - 1]?.[col - 1] ?? "";
  }

  put(row: number, col: number, value: string): void {
    while (this.grid.length < row) this.grid.push([]);
    const line = this.grid[row - 1];
    while (line.length < col) line.push("");
    line[col - 1] = value;
  }

  getLastRow(): number {
    return this.grid.length;
  }

  getLastColumn(): number {
    return Math.max(0, ...this.grid.map((line) => line.length));
  }

  getRange(row: number, col: number, rows = 1, cols = 1): FakeRange {
    return new FakeRange(this, row, col, rows, cols);
  }
}

function sheet(name: string, grid: Grid): FakeSheet {
  const created = new FakeSheet(name);
  grid.forEach((line, r) => line.forEach((value, c) => created.put(r + 1, c + 1, value)));
  return created;
}

function runBootstrap(sheets: FakeSheet[], options: { headers?: Map<string, unknown>; } = {}) {
  const store = new Map<string, string>([["IS_CONFIGURED", "true"]]);
  const headers = options.headers ?? new Map<string, unknown>();
  const props = {
    getProperty: (key: string) => store.get(key) ?? null,
    setProperty: (key: string, value: string) => void store.set(key, value),
  };
  const book = {
    getSheets: () => sheets,
    getSheetByName: (name: string) => sheets.find((item) => item.getName() === name) ?? null,
  };
  const lib = {
    setupService: { execute: () => undefined },
    app: {
      getProperties: () => ({
        headers: () => ({
          get: () => headers.get("HEADERS"),
          set: (_key: string, value: unknown) => void headers.set("HEADERS", value),
          clear: () => void headers.delete("HEADERS"),
        }),
        set: (key: string, value: unknown) => void headers.set(key, value),
      }),
    },
    // The CMS scans the sheet it holds a snapshot of; the fake scans the live grid, which is
    // what a re-initialized AppLoader does after `ensureKey` wrote the column.
    dataService: {
      getHeaderAttributes: () =>
        Object.fromEntries(
          sheets.map((item) => [
            item.getName(),
            (item.grid[0] ?? []).map((title, index) => ({ title, config: { cell: String(index), sheet: item.getName() } })),
          ]),
        ),
    },
  };

  const logs: string[] = [];
  const source = bootstrapSource();
  const run = new Function("CRM", "SpreadsheetApp", "PropertiesService", "console", source);
  run(
    { CORE: { initialize: () => lib } },
    { openById: () => book },
    { getScriptProperties: () => props },
    { error: (message: string) => logs.push(message), log: () => undefined },
  );

  return { store, headers, logs };
}

describe("API bootstrap — Key migration", () => {
  it("carries no raw backtick: one there ends the literal and clasp push fails", () => {
    const stray = bootstrapSource()
      .split("\n")
      .filter((line) => line.includes("`") && !line.includes("\\`"));
    expect(stray).toEqual([]);
  });
  it("adds Key to every row table, leaves the kv profile alone, and points SETTINGS at Key", () => {
    // `profile` is kv: row 1 is the fixed Field/Value/Id header and the identity is a row.
    const profile = sheet("profile", [
      ["Field", "Value", "Id"],
      ["UUID", "", ""],
      ["Key", "uji-rajutan:profile", ""],
      ["Slug", "uji-rajutan", ""],
    ]);
    const content = sheet("content", [["UUID", "Order"], ["uji-rajutan:/", "1"]]);
    const hero = sheet("homepage_hero", [["UUID", "Title"], ["uji-rajutan:hero:1", "Halo"]]);
    const store = sheet("_schema", [["sheet", "layout"], ["profile", "kv"]]);

    const { headers, logs } = runBootstrap([profile, content, hero, store]);

    expect(logs).toEqual([]);

    // A kv tab has no column to add, and its labelled rows are untouched.
    expect(profile.getLastColumn()).toBe(3);
    expect(profile.at(1, 1)).toBe("Field");
    expect(profile.at(4, 2)).toBe("uji-rajutan");

    expect(content.at(1, content.getLastColumn())).toBe("Key");
    expect(content.at(2, content.getLastColumn())).toBe("uji-rajutan:/");

    expect(hero.at(1, hero.getLastColumn())).toBe("Key");
    expect(hero.at(2, hero.getLastColumn())).toBe("uji-rajutan:hero:1");

    expect(store.getLastColumn()).toBe(2);

    const settings = headers.get("SETTINGS") as Record<string, unknown>;
    // Identity is Key: the generator leaves UUID to the CMS, and every seeded row has a Key.
    expect(settings.propertyIdentifier).toBe("Key");
    expect(settings.apiKey).toBe("__API_KEY__");
  });

  it("is idempotent: a second run writes no second Key column", () => {
    const profile = sheet("profile", [
      ["Field", "Value", "Id"],
      ["UUID", "", ""],
      ["Key", "uji-rajutan:profile", ""],
      ["Slug", "uji-rajutan", ""],
    ]);
    const content = sheet("content", [["UUID", "Key"], ["uji-rajutan:/", "uji-rajutan:/"]]);

    runBootstrap([profile, content]);
    runBootstrap([profile, content]);

    expect(profile.getLastColumn()).toBe(3);
    expect(content.getLastColumn()).toBe(2);
    expect(content.at(1, 2)).toBe("Key");
  });

  it("skips a sheet whose profile has no Slug row, instead of writing a broken identity", () => {
    const profile = sheet("profile", [["Field", "Value", "Id"], ["UUID", "", ""]]);
    const content = sheet("content", [["UUID"], ["uji-rajutan:/"]]);

    const { logs } = runBootstrap([profile, content]);

    expect(logs).toEqual([]);
    expect(profile.getLastColumn()).toBe(3);
    expect(content.getLastColumn()).toBe(1);
  });

  it("rebuilds a HEADERS map whose row tables lost the identity column", () => {
    const profile = sheet("profile", [
      ["Field", "Value", "Id"],
      ["Key", "uji-rajutan:profile", ""],
      ["Slug", "uji-rajutan", ""],
    ]);
    const content = sheet("content", [["UUID", "Key"], ["uji-rajutan:/", "uji-rajutan:/"]]);

    const { headers } = runBootstrap([profile, content]);
    // Simulate the broken cache the live project had: marker matches, map has no Key entry.
    headers.set("HEADERS", { profile: [{ title: "Field" }], content: [{ title: "UUID" }] });

    runBootstrap([profile, content], { headers });

    const rebuilt = headers.get("HEADERS") as Record<string, Array<{ title: string; }>>;
    expect(rebuilt.profile.map((entry) => entry.title)).toContain("Field");
    expect(rebuilt.content.map((entry) => entry.title)).toContain("Key");
  });
});
