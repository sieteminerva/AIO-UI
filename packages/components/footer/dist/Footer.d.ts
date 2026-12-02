import type { iBuilderConfig, iBuilderRegistry, iContentContract, iElementProperty } from "@aio-ui/core";
import { Builder } from "@aio-ui/base";
export type FooterElementType = "@footer" | "@footer>brand" | "@footer>brand>header" | "@footer>brand>desc" | "@footer>row" | "@footer>row>column" | "@footer>row>column>logo" | "@footer>row>column>header" | "@footer>row>column>desc" | "@footer>row>column>list" | "@footer>row>column>list>item" | "@footer>socials" | "@footer>socials>item" | "@footer>nav" | "@footer>nav>item" | "@footer>copyright";
/**
 * Two rows, on purpose:
 *
 *   row 1 — `content.columns[]`, any number of columns (title / description / contacts)
 *   row 2 — copyright line
 *
 * A column is free-form: it may carry only a title, only contacts, or both. Optional
 * parts that are missing are simply not rendered, so `{ columns: [{ title }] }` is a
 * valid footer.
 */
export interface iFooterColumn {
    title?: string;
    description?: string;
    /** Brand mark rendered above the title. The title doubles as the image `alt`. */
    logo?: string;
    contacts?: iElementProperty[];
}
export interface iFooterContent {
    id?: string;
    className?: string;
    /** Used by the copyright line. */
    company?: string;
    logo?: string;
    /** Full override for the copyright line; `{year}` and `{company}` are substituted. */
    copyright?: string;
    columns?: iFooterColumn[];
    title?: string;
    description?: string;
    contacts?: iElementProperty[];
    /** Header for the flat `contacts[]` when it renders as its own column ('Contact', 'Kantor', …). */
    contactsTitle?: string;
    /** Round icon links rendered as one centred row above the copyright. */
    socials?: iElementProperty[];
    /** `{ "Group name": links[] }` — each group becomes one extra link column. */
    navigations?: Record<string, iElementProperty[]>;
}
export interface iFooterConfig extends iBuilderConfig<FooterElementType> {
    /** Render the top row of columns. */
    useInfo?: boolean;
    /** Render the copyright row. */
    useCopyright?: boolean;
    /**
     * Root-level look: `default` (columns), `simple` (one centred stack), `formal` (divided
     * columns + right-aligned socials), `details` (denser multi-group directory). Written as
     * `data-appearance` on the root, so the sheet owns every variant without extra classes.
     */
    appearance?: "default" | "simple" | "formal" | "details";
}
export declare class FooterBuilder extends Builder<FooterElementType, iFooterConfig> {
    readonly builderId: keyof iBuilderRegistry;
    readonly name: keyof iBuilderRegistry;
    readonly stylesheet: string;
    static readonly contract: iContentContract;
    config: Required<iFooterConfig>;
    /**
     * 🪶 LOADING MOCKUP — three column headers over their link lines, then the copyright row,
     * drawn with the mandatory `@aio-ui/skeleton` primitive. Widths stay under a third so the
     * columns read as columns before `Footer.css` arrives.
     */
    protected loading(): HTMLElement;
    constructor(config?: Partial<iFooterConfig>);
    prepare(data: any): HTMLElement;
    /**
     * 👑 THE SEPARATED HYDRATION VALVE (POS PENYIRAMAN DATA KEBAL XSS)
     * Mengunci pengisian nilai teks dan transformasi tag dinamis (Anchor) di RAM.
     */
    protected template(typeKey: FooterElementType, el: HTMLElement, payload?: any): void;
    initialize(): void;
}
//# sourceMappingURL=Footer.d.ts.map