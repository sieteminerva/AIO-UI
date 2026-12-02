/**
 * 🧩 INPUT ADAPTER — dropdown rendering for `InputBuilder`.
 *
 * Owned by the input layer, not by `FormBuilder`. Two surfaces, chosen by the field's
 * `view` word:
 * - `view: "select"` (default) renders a popover menu (`.menu[popover]`) anchored to the control.
 * - `view: "datalist"` renders a native `<datalist>`.
 */
import type { iBuilderConfig, iBuilderRegistry } from "@aio-ui/core";
import { Builder } from "@aio-ui/base";
import type { iModuleDefinition } from "@aio-ui/module-loader";
import { type iInputAdapter, type iInputModuleContext } from "../InputModuleTypes";
export type DropdownElementType = "@dropdown" | "@dropdown>icon" | "@dropdown>label" | "@dropdown>input" | "@dropdown>hidden" | "@dropdown>list" | "@dropdown>list>option" | "@dropdown>menu" | "@dropdown>menu>item" | "@dropdown>menu>empty" | "@dropdown>tags" | "@dropdown>tags>item";
export interface iDropdownOption {
    id: string | number;
    label: string;
    /**
     * Icon class list for the menu item (e.g. `"css file icon"`).
     *
     * Rendered as `<i class="icon …"></i>` before the label, so one option can show a glyph
     * the label cannot say. `icon` is appended when the string does not already carry it,
     * which keeps both `"trash"` and `"file pdf icon"` working. Absent → label only.
     */
    icon?: string;
}
export interface iDropdownConfig extends iBuilderConfig<DropdownElementType> {
    attributes?: Array<{
        name: string;
        value: string;
    }>;
    apiUrl?: string | null;
    debounceDelay?: number;
    style?: string;
    onSelect?: (value: string, id: string | null) => void;
    min?: number;
    max?: number;
    onMultiChange?: (items: iDropdownOption[]) => void;
}
export interface iDropdownContent {
    id?: string;
    name?: string;
    title?: string;
    placeholder?: string;
    /** Several picks at once. Content, not config: one field, one schema object. */
    multiple?: boolean;
    value?: string | number | null;
    options?: iDropdownOption[];
    attributes?: Array<{
        name: string;
        value: string;
    }>;
}
export interface iDropdownState {
    options: iDropdownOption[];
    selectedMultiItems: iDropdownOption[];
    keyword: string;
    isLoading: boolean;
    value: string;
}
export declare class DropdownBuilder extends Builder<DropdownElementType, iDropdownConfig> {
    #private;
    readonly builderId: keyof iBuilderRegistry;
    readonly name: keyof iBuilderRegistry;
    readonly stylesheet: string;
    private listId;
    private debounceTimeout;
    private abortController;
    /** Set from `content.multiple` on every prepare: one field, one schema object. */
    private multiple;
    constructor(config: Partial<iDropdownConfig>);
    /** One glyph class list: `icon` is appended unless the string already carries it. */
    private static glyphClass;
    /** `<i class="… icon" aria-hidden="true">` — the one way this builder draws a glyph. */
    private static glyph;
    protected template(typeKey: DropdownElementType, el: HTMLElement, payload?: any): void;
    prepare(content: any, _config?: Required<iDropdownConfig> | undefined): HTMLElement;
    initialize(el?: HTMLElement, _payload?: any, _context?: any): void;
    private initDatalistMode;
    private initSelectMode;
    private handleSelectSearch;
    private filterMenu;
    private handleSearch;
    renderOptions(listEl: HTMLElement): void;
    private renderLocalOptions;
    renderTags(tagsContainerEl: HTMLDivElement): void;
    /**
     * Mirrors the picked option's glyph into the closed control.
     *
     * `@dropdown>icon` is one `<i>` rendered first inside `.dropdown`; this swaps its class
     * set and hides it again when the option carries no glyph. Multi mode never calls it —
     * each badge owns its own icon — so the control stays clean there.
     */
    private setControlIcon;
    private renderInputState;
    /**
     * 🔔 Event `change` BAWAAN (default) — meniru semantik <select>/<input> native:
     * 1. Ditembak pada input tersembunyi (pembawa atribut `name`), BUKAN input teks:
     *    - BuilderProxy.bind() menempelkan listener `change` LANGSUNG di elemen [name].
     *    - Delegasi form (Cascade.attach) menangkap event yang menggelembung dari sana.
     * 2. Hanya ditembak jika `#state.value` benar-benar berbeda dari `prevValue`
     *    (klik item yang sama / hapus tag yang tidak ada TIDAK memicu change — persis native).
     * 3. `bubbles: true` mengikuti konvensi codebase (InputControls/Cascade/FileUploader).
     */
    private emitChange;
    private removeTag;
    /**
     * Lifecycle: batalkan semua listener (via AbortController), bersihkan debounce,
     * lalu serahkan pembersihan DOM/registry ke induk Builder.
     */
    destroy(typeKey?: DropdownElementType): void;
    private applyAttributes;
}
/**
 * Dropdown module definition.
 *
 * @example
 * // registered by INPUT_MODULE_DEFINITIONS; omit it from a custom preset to drop the builder
 */
export declare const dropdownInputModule: iModuleDefinition<iInputModuleContext, iInputAdapter>;
//# sourceMappingURL=Dropdown.d.ts.map