import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, describe, expect, it, vi } from "vitest";

import { emitSite } from "../src/emit.ts";
import type { AssetResolver } from "../src/emit.ts";
import { HOMEPAGE_RUNTIME, emitRuntime, pageRequires } from "../src/runtime.ts";
import { plan } from "../src/plan.ts";
import type { HomepageBlueprint, HomepageContentIntent, iWebPreset } from "../src/types.ts";
import { galleryPreset } from "./fixtures.ts";

const GOLDEN = join(dirname(fileURLToPath(import.meta.url)), "golden", "warna");

function readJson(name: string): unknown {
  return JSON.parse(readFileSync(join(GOLDEN, name), "utf8"));
}

const blueprint = readJson("layout-blueprint.json") as HomepageBlueprint;
const content = readJson("ai-output.json") as HomepageContentIntent;

/** The WARNA slice on top of the small gallery fixture (its page answers `/`). */
const homepagePreset: iWebPreset = {
  ...galleryPreset,
  homepage: { blueprint, content },
};

const fake: AssetResolver = {
  module: (specifier) => `https://cdn.test/mods/${specifier.replace(/[@/]/g, "_")}`,
  style: (specifier) => `https://cdn.test/styles/${specifier.replace(/[@/]/g, "_")}`,
};

function emit(preset: iWebPreset) {
  const planned = plan(preset);
  return { planned, files: emitRuntime({ preset, plan: planned, site: emitSite(preset, fake) }) };
}

/**
 * The transformer as the browser receives it: the same string `app.js` embeds.
 * Running the template — not a re-implementation — is what makes the test a proof.
 */
const runtime = new Function(
  `${HOMEPAGE_RUNTIME}\nreturn { compileHomepage, homepageHydrate, homepageSelect };`,
)() as {
  compileHomepage: (homepage: unknown) => { page: Record<string, any>; sections: Array<{ section: any }> };
  homepageHydrate: (compiled: unknown, source: unknown) => Promise<void>;
  homepageSelect: (section: unknown, rows: Record<string, unknown>[]) => Record<string, unknown>[];
};

function cmsAnswer(rows: Record<string, unknown>[]) {
  return { json: async () => ({ success: true, data: rows, fields: {}, meta: {} }) };
}

const source = { endpoint: "https://script.test/exec", params: { apiKey: "read-key" } };

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("compileHomepage", () => {
  it("builds the page from the seed copy, one node per section", () => {
    const compiled = runtime.compileHomepage(homepagePreset.homepage);

    expect(Object.keys(compiled.page)).toEqual(["section#hero", "div#faq"]);

    const hero = compiled.page["section#hero"].content;
    expect(hero["p.eyebrow"].content).toBe("Private Trip Keluarga");
    expect(hero["h1.title"].content).toBe("Liburan laut yang tenang dan privat.");
    expect(hero["img.media"].attrs.src).toBe("https://example.test/hero-warna.jpg");
    expect(hero["div.actions"].content["a.action"]).toEqual({
      attrs: { href: "#contact" },
      content: "Pesan Sekarang",
    });

    const faq = compiled.page["div#faq"];
    expect(faq.builder).toBe("accordion");
    // Without `isRoot` the renderer keeps an empty host element for a builder node.
    expect(faq.isRoot).toBe(true);
    expect(faq.content).toHaveLength(2);
    expect(faq.content[0]).toEqual({
      title: "Apakah jadwal bisa diubah?",
      description: "Ya, selama operasional belum dibatalkan karena cuaca atau kondisi laut.",
    });
  });

  it("compiles a plain collection into repeated item nodes", () => {
    const plain = {
      ...homepagePreset.homepage!,
      blueprint: {
        ...blueprint,
        sections: [
          {
            id: "benefits",
            variant: "collection.grid",
            source: { table: "homepage:benefits", sheetName: "homepage_benefits" },
            slots: { title: "Title", description: "Description" },
          },
        ],
      },
      content: {
        benefits: [
          { Title: "Kapal sendiri", Description: "Tidak berbagi dengan tamu lain." },
          { Title: "Pemandu lokal", Description: "Kenal setiap pulau di rute." },
        ],
      },
    };

    const compiled = runtime.compileHomepage(plain);
    const items = compiled.page["div#benefits"].content;

    expect(items).toHaveLength(2);
    expect(items[0]["article.item"].content["h3.title"].content).toBe("Kapal sendiri");
    expect(items[1]["article.item"].content["p.description"].content).toBe("Kenal setiap pulau di rute.");
  });
});

describe("homepageHydrate", () => {
  it("replaces a CMS title and appends a new collection row", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string) => {
      if (url.includes("sheetName=homepage_hero")) {
        return cmsAnswer([
          {
            uuid: "warna-hero-001",
            title: "Liburan laut yang tenang, privat, dan terjangkau.",
            eyebrow: "Private Trip Keluarga",
            description: "Rute ringan bersama pemandu lokal.",
            image: "https://example.test/hero-baru.jpg",
            ctaLabel: "Pesan Sekarang",
            ctaUrl: "#contact",
          },
        ]);
      }
      return cmsAnswer([
        { uuid: "warna-faq-001", order: 2, published: true, title: "Bisa reschedule?", description: "Bisa." },
        { uuid: "warna-faq-002", order: 1, published: true, title: "Kapasitas?", description: "Dua belas orang." },
        { uuid: "warna-faq-003", order: 3, published: true, title: "Termasuk makan?", description: "Tiga kali sehari." },
      ]);
    }));

    const compiled = runtime.compileHomepage(homepagePreset.homepage);
    await runtime.homepageHydrate(compiled, source);

    const hero = compiled.page["section#hero"].content;
    expect(hero["h1.title"].content).toBe("Liburan laut yang tenang, privat, dan terjangkau.");
    expect(hero["img.media"].attrs.src).toBe("https://example.test/hero-baru.jpg");
    // A cell the owner did not touch keeps the seed value only when the row omits
    // it; the bound column wins otherwise.
    expect(hero["div.actions"].content["a.action"].content).toBe("Pesan Sekarang");

    const faq = compiled.page["div#faq"].content;
    expect(faq).toHaveLength(3);
    // Ordered by `Order`, not by the sheet's row order.
    expect(faq.map((item: { title: string }) => item.title)).toEqual([
      "Kapasitas?",
      "Bisa reschedule?",
      "Termasuk makan?",
    ]);
    expect(faq[0]).toEqual({ title: "Kapasitas?", description: "Dua belas orang." });
  });

  it("drops an unpublished row", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string) => {
      if (url.includes("sheetName=homepage_hero")) return cmsAnswer([]);
      return cmsAnswer([
        { order: 1, published: true, title: "Tampil", description: "Ya." },
        { order: 2, published: "FALSE", title: "Disembunyikan", description: "Tidak." },
      ]);
    }));

    const compiled = runtime.compileHomepage(homepagePreset.homepage);
    await runtime.homepageHydrate(compiled, source);

    expect(compiled.page["div#faq"].content.map((item: { title: string }) => item.title)).toEqual(["Tampil"]);
  });

  it("keeps the seed copy when a source is empty", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => cmsAnswer([])));

    const compiled = runtime.compileHomepage(homepagePreset.homepage);
    await runtime.homepageHydrate(compiled, source);

    expect(compiled.page["section#hero"].content["h1.title"].content).toBe(
      "Liburan laut yang tenang dan privat.",
    );
    expect(compiled.page["div#faq"].content).toHaveLength(2);
  });

  it("ignores the header row the CMS answers as data", async () => {
    const heroFields = [
      { title: "UUID" },
      { title: "Eyebrow" },
      { title: "Title" },
      { title: "Description" },
      { title: "Image" },
      { title: "CTA Label" },
      { title: "CTA URL" },
    ];
    const faqFields = [
      { title: "UUID" },
      { title: "Order" },
      { title: "Published" },
      { title: "Title" },
      { title: "Description" },
    ];
    const answer = (rows: Record<string, unknown>[], fields: unknown[]) => ({
      json: async () => ({ success: true, data: rows, fields, meta: {} }),
    });

    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        // Measured live 2026-12-09: the singleton table echoed its labels as `data[0]`
        // while the collection table did not.
        if (url.includes("sheetName=homepage_hero")) {
          return answer([{ uuid: "UUID", eyebrow: "Eyebrow", title: "Title" } as Record<string, unknown>,
            {
              uuid: "warna-hero-001",
              eyebrow: "Private Trip Keluarga",
              title: "Judul dari CMS",
              description: "Deskripsi dari CMS.",
              image: "https://example.test/hero-cms.jpg",
              ctaLabel: "Pesan Sekarang",
              ctaUrl: "#contact",
            }], heroFields);
        }
        return answer([{ uuid: "UUID", order: "Order", published: "Published", title: "Title", description: "Description" },
          { uuid: "warna-faq-001", order: 1, published: true, title: "Hanya satu", description: "Satu." }], faqFields);
      }),
    );

    const compiled = runtime.compileHomepage(homepagePreset.homepage);
    await runtime.homepageHydrate(compiled, source);

    const hero = compiled.page["section#hero"].content;
    expect(hero["h1.title"].content).toBe("Judul dari CMS");
    expect(hero["p.eyebrow"].content).toBe("Private Trip Keluarga");
    expect(compiled.page["div#faq"].content).toEqual([{ title: "Hanya satu", description: "Satu." }]);
  });

  it("keeps the seed copy when the source answers nothing but its labels", async () => {
    const fields = [{ title: "UUID" }, { title: "Title" }, { title: "Description" }];
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        json: async () => ({
          success: true,
          data: [{ uuid: "UUID", title: "Title", description: "Description" }],
          fields,
          meta: {},
        }),
      })),
    );

    const compiled = runtime.compileHomepage(homepagePreset.homepage);
    await runtime.homepageHydrate(compiled, source);

    expect(compiled.page["section#hero"].content["h1.title"].content).toBe(
      "Liburan laut yang tenang dan privat.",
    );
  });

  it("keeps the seed copy when a source fails", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    vi.stubGlobal("fetch", vi.fn(async () => {
      throw new Error("offline");
    }));

    const compiled = runtime.compileHomepage(homepagePreset.homepage);
    await expect(runtime.homepageHydrate(compiled, source)).resolves.toBeUndefined();

    expect(compiled.page["section#hero"].content["h1.title"].content).toBe(
      "Liburan laut yang tenang dan privat.",
    );
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it("sends the read key and asks for the section table by sheetName", async () => {
    const fetchMock = vi.fn(async (_url: string) => cmsAnswer([]));
    vi.stubGlobal("fetch", fetchMock);

    const compiled = runtime.compileHomepage(homepagePreset.homepage);
    await runtime.homepageHydrate(compiled, source);

    const urls = fetchMock.mock.calls.map((call) => String(call[0]));
    expect(urls.some((url) => url.includes("sheetName=homepage_hero") && url.includes("apiKey=read-key"))).toBe(true);
    expect(urls.some((url) => url.includes("sheetName=homepage_faq"))).toBe(true);
  });
});

describe("emitted app with a homepage slice", () => {
  it("embeds the transformer and compiles the blueprint page at the blueprint route", () => {
    const { files } = emit(homepagePreset);
    const app = files["app.js"];

    expect(app).toContain("function compileHomepage(homepage)");
    expect(app).toContain("const homepageReady = homepageHydrate(homepage, (PRESET.data || [])[0]);");
    expect(app).toContain("await homepageReady;");
    expect(app.indexOf("await homepageReady;")).toBeLessThan(app.indexOf("await app.render();"));
    // Browser-ready: no type annotations, no import type.
    expect(app).not.toMatch(/^import type /m);
    expect(app).not.toMatch(/pageDefinitions:\s/);
  });

  it("keeps the transformer out of a static preset", () => {
    const { files } = emit(galleryPreset);
    expect(files["app.js"]).not.toContain("function compileHomepage(homepage)");
    expect(files["app.js"]).toContain("const homepageReady = Promise.resolve();");
  });

  it("registers and preloads the variant builder the blueprint names", () => {
    const { planned, files } = emit(homepagePreset);

    expect(planned.bindings.map((binding) => binding.word)).toContain("accordion");
    expect(files["app.js"]).toContain('registry.register("accordion"');

    const definitions = pageRequires(homepagePreset);
    const home = definitions.find((definition) => definition.route === "home");
    expect(home?.requires).toContain("accordion");
    expect(home?.requires).toEqual([...home!.requires].sort());
  });

  it("refuses a homepage route no page answers", () => {
    const stray = {
      ...homepagePreset,
      homepage: {
        ...homepagePreset.homepage!,
        blueprint: { ...blueprint, route: "/tidak-ada" },
      },
    };

    const { planned } = emit(stray);
    expect(planned.issues.map((issue) => issue.code)).toEqual(["HOMEPAGE_ROUTE"]);
  });
});
