import type { iBasicNode, iBuilderConfig, iBuilderRegistry, iContentContract, iElementAnimation } from "@aio-ui/core";
import { Builder } from "@aio-ui/base";
export type TabElementType = "@container" | "@tab" | "@tab>menu" | "@tab>menu>item" | "@tab>menu>item>label" | "@tab>body" | "@tab>panel" | "@tab>panel>content" | "@tab>panel>content>eyebrow" | "@tab>panel>content>title" | "@tab>panel>content>desc" | "@tab>footer" | "@tab>spinner";
export interface iTabConfig extends iBuilderConfig<TabElementType> {
    container?: string | HTMLElement | null;
    menuPosition: "top" | "left" | "bottom" | "right";
    /**
     * Look of the strip. `default` is the gradient pill; `folder` lifts the active tab onto
     * the panel along the rule on whichever edge `menuPosition` names; `underline` keeps the
     * labels and grows a rule on the panel-facing edge; `segmented` sits the strip on an inset
     * rail with a lifted active segment.
     */
    appearance: "folder" | "underline" | "segmented" | "default";
    lazyload: boolean;
    name: string;
    minHeight: string;
    /** 💣 Saat `true`, isi panel tab sebelumnya dihancurkan (diganti kosong) begitu pengguna
     *  berpindah ke tab lain — memaksa konten dimuat ulang segar saat kembali ke tab itu. */
    destroyPrevious: boolean;
    /** Tab yang aktif saat render: indeks, id tombol, atau label/judulnya. */
    active: string | number;
    /** `false` mematikan gerak panel, `true` memakai fade bawaan, objek membawa nama
     *  `@keyframes` (lewat `data-animation` dan dua custom property yang dibaca sheet). */
    animation: boolean | iElementAnimation;
    useFooter: boolean;
}
export type iTabMenuProperty = {
    label: string;
    title: string;
    link?: string;
    id?: string;
    className?: string;
} | iBasicNode;
export type iTabItemContent = {
    title?: string;
    eyebrow?: string;
    description?: string;
} | iBasicNode;
export type iTabItemProperty = {
    id?: string;
    className?: string;
    panel: iTabItemContent;
} | HTMLElement;
export type iTabFooterProperty = {
    id?: string;
    className?: string;
    text: string;
};
export interface iTabContent {
    menu?: HTMLElement[] | iTabMenuProperty[] | null;
    body: iTabItemProperty[] | HTMLElement[];
    footer?: HTMLElement | iTabFooterProperty | null;
}
export declare class TabBuilder extends Builder<TabElementType, iTabConfig> {
    #private;
    builderId: keyof iBuilderRegistry;
    readonly name: keyof iBuilderRegistry;
    readonly stylesheet: string;
    static readonly contract: iContentContract;
    private currentTabIndex;
    /**
     * One id stem per instance.
     *
     * Nested tabs used to share the literal `gen`, so `aria-controls`/`tabpanel-*` ids
     * collided and a nested panel answered to the outer menu. The stem comes from
     * `config.name` (random per instance) and never from the document.
     */
    private readonly uid;
    private _listenersTabChanged;
    private _listenersContentLoaded;
    private _boundKeyDownHandler?;
    /**
     * 🪶 LOADING MOCKUP — the tab bar over an empty panel, drawn with the mandatory
     * `@aio-ui/skeleton` primitive. Tab count stays at three: the panel is what reserves the
     * vertical space, and it is geometry, not data.
     */
    protected loading(): HTMLElement;
    constructor(config?: Partial<iTabConfig>);
    private set items(value);
    /** Local DOM lookup for the tab root. The root's own `id` is stamped by `@tab`; ids that
     *  must not collide with a nested tab come from `uid`, never from the document. */
    prepare(data: any, _config?: Partial<iTabConfig>): HTMLElement;
    protected template(typeKey: TabElementType, el: HTMLElement, payload?: any): void;
    initialize(): void;
    /**
     * Mengisi dan merender konten item ke dalam tab panel fisik
     */
    private _renderPanelContent;
    navigateTo(target: number | string): void;
    private _handleChange;
    /** `animation: false` disables panel motion, `true` keeps the default fade, and an object
     *  carries `@keyframes` names the sheet reads through two custom properties. */
    private applyAnimation;
    /** The id one menu item carries: its own when the record names one, else the instance
     *  stem plus its index. A panel points its `aria-labelledby` at exactly this. */
    private buttonIdOf;
    /** The id one panel carries, and the value its button's `aria-controls` names. */
    private panelIdOf;
    /**
     * This instance's menu items — direct children of its own menu, never descendants.
     *
     * A nested tab renders its menu inside this tab's panel; a descendant query would put
     * the child's buttons into the parent's list and clicking a child tab would move the
     * parent.
     */
    private buttons;
    /**
     * This instance's panels — direct children of its own body, never descendants.
     *
     * Same trap as `buttons()`: `querySelectorAll(".panel")` also collects every panel of
     * a tab nested in a panel, so index 1 of a two-tab parent pointed at the child's first
     * panel and the parent's own second panel never opened.
     */
    private panels;
    /** A number is an index; a string is matched against the button id, the panel it controls,
     *  then its label and title — so `active` accepts whichever the caller already has. */
    private resolve;
    /** Hide the panel we just left. With `destroyPrevious` its content is wiped — but only
     *  after the `out` animation ends, so the wipe never reads as a jump. */
    private leave;
    private _handleKeyDown;
    onTabChanged(callback: (detail: {
        index: number;
        label: string;
        title: string;
    }) => void): void;
    onContentLoaded(callback: (detail: {
        index: number;
        element: HTMLElement;
    }) => void): void;
    unmount(): void;
}
//# sourceMappingURL=Tab.d.ts.map