import { describe, expect, it } from "vitest";
import {
  aiResponseSchema,
  assemblePreset,
  assertAiContent,
  parseAiContent,
} from "../src/ai.ts";
import type { iAiSiteContent, PresetAssembly } from "../src/ai.ts";
import { assertPreset, parsePreset } from "../src/parse.ts";
import { plan } from "../src/plan.ts";

const base: PresetAssembly = {
  id: "kriya",
  engine: { range: "^0.1.0", resolved: "0.1.3" },
  model: "gallery",
  theme: "default",
  site: { name: "Kriya Nusantara", locale: "id" },
  answers: { webType: "gallery" },
  generatedAt: "2026-11-10T00:00:00.000Z",
};

const minimal: iAiSiteContent = {
  contentSchema: 1,
  pages: [
    { id: "home", route: "/", content: { "section#hero": { content: "Halo" } } },
  ],
};

describe("parseAiContent", () => {
  it("accepts the minimal envelope", () => {
    const result = parseAiContent(minimal);
    expect(result.issues).toEqual([]);
    expect(result.pages).toHaveLength(1);
    expect(result.notes).toEqual([]);
  });

  it("rejects a wrong contentSchema", () => {
    const result = parseAiContent({ ...minimal, contentSchema: 2 });
    expect(result.issues[0].code).toBe("INVALID_SHAPE");
  });

  it("rejects a non-object response", () => {
    expect(parseAiContent("halo").issues[0].code).toBe("INVALID_SHAPE");
  });

  it("applies the same page rules as the preset parser", () => {
    const duplicate = parseAiContent({
      contentSchema: 1,
      pages: [
        { id: "a", route: "/x", content: "x" },
        { id: "b", route: "/x", content: "y" },
      ],
    });
    expect(duplicate.issues.map((issue) => issue.code)).toContain("DUPLICATE_ROUTE");

    const unknownBuilder = parseAiContent({
      contentSchema: 1,
      pages: [{ id: "home", route: "/", content: { x: { builder: "chart-3d", content: [] } } }],
    });
    expect(unknownBuilder.issues[0].code).toBe("UNKNOWN_BUILDER");
  });

  it("keeps only string notes", () => {
    const result = parseAiContent({ ...minimal, notes: ["asumsi", 42, "", null] });
    expect(result.notes).toEqual(["asumsi"]);
  });

  it("sanitises SEO fields", () => {
    const result = parseAiContent({
      ...minimal,
      site: {
        tagline: "Tenun tangan",
        seo: { title: "Tenun Lestari", description: "", keywords: ["tenun", 7] },
      },
    });

    expect(result.site).toEqual({ tagline: "Tenun tangan", seo: { title: "Tenun Lestari", keywords: ["tenun"] } });
  });
});

describe("assemblePreset", () => {
  it("produces a document the preset parser accepts", () => {
    const ai = assertAiContent(minimal);
    const preset = assemblePreset(ai, base);

    expect(parsePreset(preset).issues).toEqual([]);
    expect(assertPreset(preset).id).toBe("kriya");
  });

  it("keeps the orchestrator's model and theme even if the AI disagrees", () => {
    const ai = assertAiContent({ ...minimal, model: "store", theme: "cyberpunk" });
    const preset = assemblePreset(ai, base);

    expect(preset.model).toBe("gallery");
    expect(preset.theme).toBe("default");
  });

  it("carries data sources the orchestrator created", () => {
    const ai = assertAiContent(minimal);
    const preset = assemblePreset(ai, {
      ...base,
      model: "store",
      data: [{ id: "products", sheet: "products", endpoint: "https://script/exec" }],
    });

    expect(plan(preset).capabilities).toContain("http-service");
  });

  it("is deterministic for the same inputs", () => {
    const ai = assertAiContent(minimal);
    expect(assemblePreset(ai, base)).toEqual(assemblePreset(ai, base));
  });

  it("throws from assertAiContent on bad output", () => {
    expect(() => assertAiContent({ ...minimal, contentSchema: 3 })).toThrow(/Invalid AI content/);
  });
});

describe("parseAiContent homepage slice", () => {
  const blueprint = {
    id: "home",
    route: "/",
    sections: [
      {
        id: "hero",
        variant: "hero.split",
        source: { table: "homepage:hero", sheetName: "homepage_hero" },
        slots: {
          title: "Title",
          media: "Image",
          actions: { label: "CTA Label", url: "CTA URL" },
        },
      },
      {
        id: "faq",
        variant: "collection.accordion",
        source: { table: "homepage:faq", sheetName: "homepage_faq" },
        slots: { title: "Title", description: "Description" },
      },
    ],
  };
  const content = {
    hero: { Title: "Liburan tenang.", Image: "https://example.test/hero.jpg", "CTA Label": "Pesan", "CTA URL": "#contact" },
    faq: [{ Title: "Bisa reschedule?" }],
  };

  it("normalises the blueprint and keeps the copy", () => {
    const result = parseAiContent({ ...minimal, homepage: { blueprint, content } });

    expect(result.issues).toEqual([]);
    expect(result.homepage?.blueprint.sections[1].source.filter).toEqual({ Published: true });
    expect(result.homepage?.content).toEqual(content);
  });

  it("rejects an unknown variant and drops the slice", () => {
    const result = parseAiContent({
      ...minimal,
      homepage: { blueprint: { ...blueprint, sections: [{ ...blueprint.sections[0], variant: "hero.mosaic" }] }, content },
    });

    expect(result.homepage).toBeUndefined();
    expect(result.issues.map((issue) => issue.code)).toContain("UNKNOWN_VARIANT");
  });

  it("rejects a column the section table does not author", () => {
    const result = parseAiContent({
      ...minimal,
      homepage: { blueprint, content: { ...content, hero: { ...content.hero, Subtitle: "tidak ada" } } },
    });

    expect(result.homepage).toBeUndefined();
    expect(result.issues.map((issue) => issue.code)).toEqual(["UNKNOWN_COLUMN"]);
  });
});

describe("assemblePreset homepage", () => {
  it("carries the validated slice into the preset", () => {
    const ai = assertAiContent({
      ...minimal,
      homepage: {
        blueprint: {
          id: "home",
          route: "/",
          sections: [
            {
              id: "hero",
              variant: "hero.split",
              source: { table: "homepage:hero", sheetName: "homepage_hero" },
              slots: { title: "Title", media: "Image", actions: { label: "CTA Label", url: "CTA URL" } },
            },
          ],
        },
        content: { hero: { Title: "Halo", Image: "https://example.test/a.jpg" } },
      },
    });

    const preset = assemblePreset(ai, base);

    expect(parsePreset(preset).issues).toEqual([]);
    expect(preset.homepage?.blueprint.sections[0].variant).toBe("hero.split");
  });
});

describe("aiResponseSchema", () => {
  it("requires the schema version and pages", () => {
    const schema = aiResponseSchema() as { required: string[] };
    expect(schema.required).toEqual(expect.arrayContaining(["contentSchema", "pages"]));
  });
});
