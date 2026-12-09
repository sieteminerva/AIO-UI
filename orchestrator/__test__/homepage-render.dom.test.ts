// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, describe, expect, it, vi } from "vitest";

import { AccordionBuilder } from "../../packages/components/accordion/Accordion.ts";
import { DOMRenderer } from "../../packages/core/src/DOMRenderer/index.ts";
import { HOMEPAGE_RUNTIME } from "../src/runtime.ts";

const GOLDEN = join(dirname(fileURLToPath(import.meta.url)), "golden", "warna");

function readJson(name: string): any {
  return JSON.parse(readFileSync(join(GOLDEN, name), "utf8"));
}

const homepage = {
  blueprint: readJson("layout-blueprint.json"),
  content: readJson("ai-output.json"),
};

const runtime = new Function(
  `${HOMEPAGE_RUNTIME}\nreturn { compileHomepage, homepageHydrate };`,
)() as {
  compileHomepage: (homepage: unknown) => { page: Record<string, any> };
  homepageHydrate: (compiled: unknown, source: unknown) => Promise<void>;
};

/** The registry's own call for `accordion`: `create({ content })`, nothing else. */
function build(name: string, data: any): HTMLElement | null {
  if (name !== "accordion") return null;
  return new AccordionBuilder().create({ content: data.content }) as HTMLElement;
}

function render(page: Record<string, unknown>): HTMLElement {
  return new DOMRenderer().render(page as any, undefined, build as any);
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("homepage render — proof of render", () => {
  it("renders the compiled seed page through the real DOMRenderer", () => {
    const compiled = runtime.compileHomepage(homepage);
    const root = render(compiled.page);

    expect(root.querySelector("#hero h1.title")?.textContent).toBe(
      "Liburan laut yang tenang dan privat.",
    );
    // The builder node owns its element, so the accordion root replaces the `div#faq`.
    const details = root.querySelectorAll("#faq details");
    expect(details).toHaveLength(2);
    expect(details[0].querySelector("summary")?.textContent).toBe("Apakah jadwal bisa diubah?");
  });

  it("shows a CMS title edit and a new collection row after hydration", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string) => ({
      json: async () =>
        url.includes("sheetName=homepage_hero")
          ? {
            success: true,
            data: [
              {
                uuid: "warna-hero-001",
                eyebrow: "Private Trip Keluarga",
                title: "Liburan laut yang tenang, privat, dan terjangkau.",
                description: "Rute ringan bersama pemandu lokal.",
                image: "https://example.test/hero.jpg",
                ctaLabel: "Pesan Sekarang",
                ctaUrl: "#contact",
              },
            ],
          }
          : {
            success: true,
            data: [
              { order: 1, published: true, title: "Kapasitas?", description: "Dua belas orang." },
              { order: 2, published: true, title: "Bisa reschedule?", description: "Bisa." },
              { order: 3, published: true, title: "Termasuk makan?", description: "Tiga kali sehari." },
            ],
          },
    })));

    const compiled = runtime.compileHomepage(homepage);
    await runtime.homepageHydrate(compiled, {
      endpoint: "https://script.test/exec",
      params: { apiKey: "key" },
    });

    const root = render(compiled.page);

    expect(root.querySelector("#hero h1.title")?.textContent).toBe(
      "Liburan laut yang tenang, privat, dan terjangkau.",
    );
    const summaries = [...root.querySelectorAll("#faq details summary")].map((node) => node.textContent);
    expect(summaries).toEqual(["Kapasitas?", "Bisa reschedule?", "Termasuk makan?"]);
  });

  it("keeps the seed page when the CMS is offline", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    vi.stubGlobal("fetch", vi.fn(async () => {
      throw new Error("offline");
    }));

    const compiled = runtime.compileHomepage(homepage);
    await runtime.homepageHydrate(compiled, { endpoint: "https://script.test/exec" });

    const root = render(compiled.page);
    expect(root.querySelector("#hero h1.title")?.textContent).toBe(
      "Liburan laut yang tenang dan privat.",
    );
    expect(root.querySelectorAll("#faq details")).toHaveLength(2);
    warn.mockRestore();
  });
});
