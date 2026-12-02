// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";

import { FooterBuilder } from "../Footer";

/**
 * Footer shows a different content subset per appearance, matching four reference layouts:
 * simple (socials + nav + copyright), default (company + tagline + socials + bottom nav),
 * formal (logo + nav groups + contacts), details (everything). Anything absent from a
 * column is not rendered at all — no empty paragraph, no empty list.
 */

function build(payload: any, config: Record<string, any> = {}): HTMLElement {
  return new FooterBuilder(config).create({ content: payload }) as HTMLElement;
}

describe("footer", () => {
  it("renders one column per record with header, description and links", () => {
    const root = build({
      columns: [{ title: "Kontak", description: "Hubungi kami", contacts: [{ label: "Email", value: "halo@example.com" }] }],
    }, { appearance: "details" });

    expect(root.tagName).toBe("FOOTER");
    expect(root.querySelectorAll(".row .column")).toHaveLength(1);
    expect(root.querySelector(".column .header")?.textContent).toBe("Kontak");
    expect(root.querySelector(".column .desc")?.textContent).toBe("Hubungi kami");

    const item = root.querySelector("ul.unstyled-list li.item a") as HTMLAnchorElement;
    expect(item.href).toContain("mailto:halo@example.com");
    expect(item.textContent).toContain("Email");
  });

  it("infers mailto and tel instead of asking the author for a scheme", () => {
    const root = build({ contacts: [{ label: "Call", value: "+62 812-3456-789" }] }, { appearance: "formal" });
    const href = (root.querySelector("li.item a") as HTMLAnchorElement).getAttribute("href");

    expect(href).toBe("tel:+628123456789");
  });

  it("shows the label as the link text and keeps an unaddressable target inert", () => {
    const root = build({ contacts: [{ label: "Jl. Merdeka 1" }] }, { appearance: "formal" });
    const link = root.querySelector("li.item a") as HTMLAnchorElement;

    expect(link.getAttribute("href")).toBe("#");
    expect(link.textContent).toBe("Jl. Merdeka 1");
  });

  it("wraps the copyright with the current year and the company", () => {
    const root = build({ columns: [], company: "AIO" });
    const copy = root.querySelector(".row.bottom p")?.textContent ?? "";

    expect(copy).toContain(String(new Date().getFullYear()));
    expect(copy).toContain("AIO");
  });

  it("honours useInfo and useCopyright", () => {
    const root = build({ columns: [{ title: "X" }] }, { appearance: "details", useInfo: false, useCopyright: false });

    expect(root.querySelector(".column")).toBeNull();
    expect(root.querySelector(".row.bottom")).toBeNull();
  });

  it("stamps the appearance on the root and keeps the component class", () => {
    const root = build({ columns: [{ title: "X" }], className: "custom" }, { appearance: "formal" });

    expect(root.dataset.appearance).toBe("formal");
    expect(root.classList.contains("footer")).toBe(true);
    expect(root.classList.contains("custom")).toBe(true);
  });

  it("renders socials as labelled icon links", () => {
    const root = build({
      columns: [],
      socials: [{ icon: "instagram logo", label: "Instagram", href: "https://instagram.com" }],
    });
    const social = root.querySelector(".socials .item") as HTMLAnchorElement;

    expect(social.getAttribute("aria-label")).toBe("Instagram");
    expect(social.getAttribute("href")).toBe("https://instagram.com");
    expect(social.querySelector("i.icon")?.className).toContain("instagram");
  });

  it("turns navigation groups into titled link columns", () => {
    const root = build({
      navigations: { Jelajahi: [{ label: "Galeri", href: "#gallery" }] },
    }, { appearance: "details" });
    const headers = [...root.querySelectorAll(".column .header")].map((header) => header.textContent);

    expect(headers).toContain("Jelajahi");
    expect(root.querySelector(".column .unstyled-list a")?.getAttribute("href")).toBe("#gallery");
  });

  it("renders a logo above the brand title", () => {
    const root = build({ title: "AIO", logo: "logo.svg" }, { appearance: "details" });
    const logo = root.querySelector(".column img.logo") as HTMLImageElement;

    expect(logo.getAttribute("src")).toBe("logo.svg");
    expect(logo.getAttribute("alt")).toBe("AIO");
  });

  it("default shows company + tagline + socials and puts nav in the bottom bar", () => {
    const root = build({
      company: "Foolish Developer",
      description: "A blog about web design.",
      contacts: [{ label: "Call", value: "+628123456789" }],
      navigations: { Menu: [{ label: "Home", href: "#home" }, { label: "About", href: "#about" }] },
      socials: [{ icon: "github logo", label: "GitHub", href: "https://github.com" }],
    }, { appearance: "default" });

    expect(root.querySelector(".brand .header")?.textContent).toBe("Foolish Developer");
    expect(root.querySelector(".brand .desc")?.textContent).toBe("A blog about web design.");
    expect(root.querySelectorAll(".socials .item")).toHaveLength(1);
    expect(root.querySelector(".column")).toBeNull();
    expect(root.querySelector(".row.bottom .navigations .link")?.getAttribute("href")).toBe("#home");
    expect(root.querySelectorAll(".navigations .link")).toHaveLength(2);
  });

  it("simple shows only socials, nav labels and copyright", () => {
    const root = build({
      company: "AIO",
      description: "Tagline",
      contacts: [{ label: "Call", value: "+628123456789" }],
      navigations: { Menu: [{ label: "Services", href: "#services" }] },
      socials: [{ icon: "github logo", label: "GitHub", href: "https://github.com" }],
    }, { appearance: "simple" });
    const link = root.querySelector(".navigations .link") as HTMLAnchorElement;

    expect(root.querySelector(".brand")).toBeNull();
    expect(root.querySelector(".column")).toBeNull();
    expect(root.querySelectorAll(".socials .item")).toHaveLength(1);
    expect(link.textContent).toBe("Services");
    expect(root.querySelector(".row.bottom")).not.toBeNull();
  });

  it("formal shows logo, nav groups and contacts without the brand block", () => {
    const root = build({
      company: "AIO",
      title: "AIO",
      description: "Tagline",
      logo: "logo.svg",
      contacts: [{ label: "Call", value: "+628123456789" }],
      navigations: { Work: [{ label: "Agency", href: "#agency" }] },
      socials: [{ icon: "github logo", label: "GitHub", href: "https://github.com" }],
    }, { appearance: "formal" });

    expect(root.querySelector(".brand")).toBeNull();
    expect(root.querySelector(".column img.logo")).not.toBeNull();
    expect([...root.querySelectorAll(".column .header")].map((h) => h.textContent)).toEqual([
      "Work",
      "Contact",
    ]);
    expect(root.querySelector(".column .unstyled-list a")?.getAttribute("href")).toBe("#agency");
    expect(root.querySelectorAll(".socials .item")).toHaveLength(1);
  });
});
