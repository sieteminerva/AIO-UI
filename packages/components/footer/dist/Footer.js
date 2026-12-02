import { Builder } from "@aio-ui/base";
import { Skeleton } from "@aio-ui/skeleton";
/**
 * Turn a data value into a usable link target.
 *
 * The source data stores contact details as plain values (`halo@seributrip.id`,
 * `+628123456789`, a street address), so the scheme is inferred instead of asking the
 * content author to write `mailto:` themselves. A value that is not addressable at all
 * (a street address) becomes an inert `#` — and the visible text still shows it.
 */
function resolveHref(value) {
    const raw = (value ?? "").trim();
    if (!raw)
        return "#";
    if (/^(https?:|mailto:|tel:|#|\/|\.\/|\.\.\/)/i.test(raw))
        return raw;
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw))
        return `mailto:${raw}`;
    if (/^[+]?[\d][\d\s\-()]{6,}$/.test(raw))
        return `tel:${raw.replace(/[\s\-()]/g, "")}`;
    return "#";
}
export class FooterBuilder extends Builder {
    builderId = "footer";
    name = "footer";
    stylesheet = "./Footer.css";
    static contract = {
        schema: {
            t: "record",
            open: true,
            of: {
                columns: { t: "list", of: { t: "any" } },
                copyright: { t: "string" },
            },
        },
        example: {
            columns: [
                { title: "Product", description: "Built for teams", contacts: [{ label: "Docs", href: "#docs" }] },
            ],
            socials: [{ icon: "instagram logo", label: "Instagram", href: "https://instagram.com" }],
            copyright: "© 2026 AIO",
        },
    };
    config;
    /**
     * 🪶 LOADING MOCKUP — three column headers over their link lines, then the copyright row,
     * drawn with the mandatory `@aio-ui/skeleton` primitive. Widths stay under a third so the
     * columns read as columns before `Footer.css` arrives.
     */
    loading() {
        return Skeleton.create({
            shape: "stack",
            children: [
                { shape: "row", gap: "1rem", children: [{ shape: "bone", width: "28%", height: "1rem", count: 3 }] },
                { shape: "row", gap: "1rem", children: [{ shape: "line", width: "28%", count: 3 }] },
                { shape: "row", gap: "1rem", children: [{ shape: "line", width: "28%", count: 3 }] },
                { shape: "line", width: "35%" },
            ],
        });
    }
    constructor(config = {}) {
        super();
        const defaultSelectors = {
            "@footer": { tagName: "footer", className: "footer" },
            "@footer>brand": { tagName: "div", className: "brand" },
            "@footer>brand>header": { tagName: "h2", className: "header" },
            "@footer>brand>desc": { tagName: "p", className: "desc" },
            "@footer>row": { tagName: "div", className: "row" },
            "@footer>row>column": { tagName: "div", className: "column" },
            "@footer>row>column>logo": { tagName: "img", className: "logo" },
            "@footer>row>column>header": { tagName: "h2", className: "header" },
            "@footer>row>column>desc": { tagName: "p", className: "desc" },
            "@footer>row>column>list": { tagName: "ul", className: "unstyled-list" },
            "@footer>row>column>list>item": { tagName: "li", className: "item" },
            "@footer>socials": { tagName: "div", className: "socials" },
            "@footer>socials>item": { tagName: "a", className: "item" },
            "@footer>nav": { tagName: "nav", className: "navigations" },
            "@footer>nav>item": { tagName: "a", className: "link" },
            "@footer>copyright": { tagName: "div", className: "row bottom" }
        };
        const defaultConfig = {
            themeId: "default",
            useInfo: true,
            useCopyright: true,
            selectors: defaultSelectors,
            namespace: null,
            appearance: "default",
            emit: () => { }
        };
        this.config = this.resolveConfig(defaultConfig, config);
    }
    prepare(data) {
        // The payload is the footer content directly; there is no `{ content }` wrapper.
        const content = data ?? {};
        const appearance = this.config.appearance ?? "default";
        const footer = this.render("@footer", content);
        const contacts = Array.isArray(content.contacts) ? content.contacts : [];
        const groups = Object.entries(content.navigations ?? {}).filter((entry) => Array.isArray(entry[1]) && entry[1].length > 0);
        /** One column: any of logo / header / description / list may be absent and is skipped. */
        const buildColumn = (col) => {
            const column = this.render("@footer>row>column", col);
            if (!column)
                return null;
            if (col.logo) {
                const logo = this.render("@footer>row>column>logo", col);
                if (logo)
                    column.appendChild(logo);
            }
            if (col.title) {
                const header = this.render("@footer>row>column>header", col);
                if (header)
                    column.appendChild(header);
            }
            if (col.description) {
                const desc = this.render("@footer>row>column>desc", col);
                if (desc)
                    column.appendChild(desc);
            }
            const items = Array.isArray(col.contacts) ? col.contacts : [];
            if (items.length) {
                const list = this.render("@footer>row>column>list", col);
                if (list) {
                    for (const item of items) {
                        const li = this.render("@footer>row>column>list>item", item);
                        if (li)
                            list.appendChild(li);
                    }
                    column.appendChild(list);
                }
            }
            return column;
        };
        const appendRow = (columns) => {
            if (!columns.length)
                return;
            const row = this.render("@footer>row", content);
            if (!row)
                return;
            for (const col of columns) {
                const column = buildColumn(col);
                if (column)
                    row.appendChild(column);
            }
            footer?.appendChild(row);
        };
        // Navigations are a directory; each group is one link column.
        const navColumns = groups.map(([title, links]) => ({ title, contacts: links }));
        // 🪐 INFO — which blocks exist depends on the appearance, so each design shows only what
        // its reference format shows instead of every payload field at once.
        if (this.config.useInfo) {
            if (appearance === "formal") {
                // formal: logo, navigation groups, contacts — no company/tagline column.
                const columns = [];
                if (content.logo)
                    columns.push({ logo: content.logo });
                columns.push(...navColumns);
                if (contacts.length)
                    columns.push({ title: content.contactsTitle ?? "Contact", contacts });
                appendRow(columns);
            }
            else if (appearance === "details") {
                // details: the full footer — brand block, free columns, navigation groups.
                const columns = [];
                if (content.logo || content.title || content.description || contacts.length) {
                    columns.push({ logo: content.logo, title: content.title, description: content.description, contacts });
                }
                if (Array.isArray(content.columns))
                    columns.push(...content.columns);
                columns.push(...navColumns);
                appendRow(columns);
            }
            else if (appearance === "default") {
                // default: centred company + tagline, socials, then copyright + nav in the bottom bar.
                const company = (content.company ?? content.title ?? "").trim();
                if (company || content.description) {
                    const brand = this.render("@footer>brand", content);
                    if (brand) {
                        if (company) {
                            const header = this.render("@footer>brand>header", { ...content, title: company });
                            if (header)
                                brand.appendChild(header);
                        }
                        if (content.description) {
                            const desc = this.render("@footer>brand>desc", content);
                            if (desc)
                                brand.appendChild(desc);
                        }
                        footer?.appendChild(brand);
                    }
                }
            }
            // simple has no brand/columns: only socials + nav + copyright.
        }
        // 🪐 SOCIALS — one icon-link row. `formal` folds it into the bottom bar (right of the
        // copyright); every other appearance keeps it as its own row.
        const socials = Array.isArray(content.socials) ? content.socials : [];
        let socialRow;
        if (this.config.useInfo && socials.length) {
            socialRow = this.render("@footer>socials", content);
            if (socialRow) {
                for (const social of socials) {
                    const item = this.render("@footer>socials>item", social);
                    if (item)
                        socialRow.appendChild(item);
                }
                if (appearance === "details" && groups.length) {
                    // details: socials live inside the navigation column, under its links.
                    const row = this.load("@footer>row");
                    row?.lastElementChild?.appendChild(socialRow);
                }
                else if (appearance !== "formal") {
                    footer?.appendChild(socialRow);
                }
            }
        }
        // 🪐 HORIZONTAL NAV — `simple` shows it under the socials; `default` puts it in the
        // bottom bar, right of the copyright. Groups are flattened to one line of labels.
        let nav;
        if (this.config.useInfo && (appearance === "default" || appearance === "simple") && groups.length) {
            nav = this.render("@footer>nav", content);
            if (nav) {
                for (const [, links] of groups) {
                    for (const link of links) {
                        const item = this.render("@footer>nav>item", link);
                        if (item)
                            nav.appendChild(item);
                    }
                }
                if (appearance === "simple")
                    footer?.appendChild(nav);
            }
        }
        // 🪐 COPYRIGHT
        if (this.config.useCopyright) {
            const row = this.render("@footer>copyright", content);
            if (row) {
                if (socialRow && appearance === "formal")
                    row.appendChild(socialRow);
                if (nav && appearance === "default")
                    row.appendChild(nav);
                footer?.appendChild(row);
            }
        }
        else if (socialRow && appearance === "formal") {
            footer?.appendChild(socialRow);
        }
        else if (nav && appearance === "default") {
            footer?.appendChild(nav);
        }
        return this.load("@footer");
    }
    /**
     * 👑 THE SEPARATED HYDRATION VALVE (POS PENYIRAMAN DATA KEBAL XSS)
     * Mengunci pengisian nilai teks dan transformasi tag dinamis (Anchor) di RAM.
     */
    template(typeKey, el, payload) {
        if (!payload)
            return;
        switch (typeKey) {
            case "@footer":
                if (payload.id)
                    el.id = payload.id;
                // `classList.add` on purpose: assigning `className` would drop the builder's own
                // `footer` class that the sheet targets.
                if (payload.className)
                    el.classList.add(...String(payload.className).split(/\s+/).filter(Boolean));
                el.dataset.appearance = this.config.appearance ?? "default";
                break;
            case "@footer>brand>header":
                el.textContent = payload.title || payload.header || "";
                break;
            case "@footer>brand>desc":
                el.textContent = payload.description || "";
                break;
            case "@footer>nav>item": {
                const a = el;
                a.href = resolveHref(payload.href ?? payload.value);
                // A nav link reads as its label only — the href stays in `href`, not as visible text.
                a.textContent = String(payload.label ?? payload.value ?? payload.href ?? "");
                break;
            }
            case "@footer>row>column>logo": {
                const logo = el;
                logo.src = String(payload.logo ?? "");
                logo.alt = String(payload.title ?? "");
                logo.loading = "lazy";
                logo.decoding = "async";
                break;
            }
            case "@footer>socials>item": {
                const a = el;
                a.href = resolveHref(payload.href ?? payload.value);
                const label = String(payload.label ?? payload.title ?? payload.value ?? "");
                if (label)
                    a.setAttribute("aria-label", label);
                if (payload.title)
                    a.title = String(payload.title);
                if (payload.icon) {
                    const icon = document.createElement("i");
                    icon.className = `${payload.icon} icon`;
                    icon.setAttribute("aria-hidden", "true");
                    a.appendChild(icon);
                }
                else if (label) {
                    a.textContent = label;
                }
                break;
            }
            case "@footer>row>column>header":
                el.textContent = payload.title || payload.header || "";
                break;
            case "@footer>row>column>desc":
                el.textContent = payload.description || "";
                break;
            case "@footer>row>column>list>item": {
                // Melahirkan tag jangkar <a> secara otonom di dalam rahim <li> list item
                const a = document.createElement("a");
                if (payload.id)
                    a.id = payload.id;
                if (payload.className)
                    a.className = payload.className;
                a.href = resolveHref(payload.href ?? payload.value);
                // The visible text is the `label` (`contacts[i].label`); `value`/`href` only choose
                // the target. A payload without a label falls back to showing its value.
                const label = payload.label ?? payload.value ?? payload.href ?? "";
                a.textContent = String(label);
                if (label)
                    a.title = String(label);
                if (payload.icon) {
                    const icon = document.createElement("i");
                    icon.className = `${payload.icon} icon`;
                    icon.setAttribute("aria-hidden", "true");
                    a.prepend(icon);
                }
                el.appendChild(a);
                break;
            }
            case "@footer>copyright": {
                const pCopy = document.createElement("p");
                // 🔮 JIT TIMESTAMP INJECTION: Hitung tahun secara real-time saat mendarat di RAM browser
                const year = String(new Date().getFullYear());
                const company = (payload.company ?? payload.title ?? "").trim();
                pCopy.textContent = payload.copyright
                    ? String(payload.copyright).replace(/\{year\}/g, year).replace(/\{company\}/g, company)
                    : `© ${year}${company ? ` ${company}` : ""}. All rights reserved.`;
                el.appendChild(pCopy);
                break;
            }
        }
    }
    initialize() {
        // console.log(`[Footer Lifecycle] Core structure connected successfully.`);
    }
}
//# sourceMappingURL=Footer.js.map