import type { iBuilderConfig, iBuilderRegistry, iBuilderSelectorsConfig, iContentContract } from "@aio-ui/core";
import { Builder } from "@aio-ui/base";
import type { DiagramConfig, DiagramType } from "./Diagram.engine";
/** Every node this component can render. */
export declare const ELEMENT_KEYS: readonly ["@diagram", "@diagram>body", "@diagram>source", "@diagram>source>panel", "@diagram>source>code", "@diagram>source>actions", "@diagram>source>actions>copy", "@diagram>source>actions>save", "@diagram>caption"];
export type DiagramElementType = (typeof ELEMENT_KEYS)[number];
/** Default shape per key. The root is a `figure`, the caption a `figcaption`. */
export declare const DEFAULT_SELECTORS: iBuilderSelectorsConfig<DiagramElementType>;
/** Internal config: the public shape plus the builder's own resolved options. */
interface iDiagramBuilderConfig extends iBuilderConfig<DiagramElementType> {
    /** Default pointer; `undefined` means "detect from the source". */
    type?: DiagramType;
    copy: boolean;
    editable: boolean;
    readonly: boolean;
}
export declare class DiagramBuilder extends Builder<DiagramElementType, iDiagramBuilderConfig> {
    #private;
    readonly builderId: keyof iBuilderRegistry;
    readonly name: keyof iBuilderRegistry;
    readonly stylesheet: string;
    /** `{ source }`, `{ source, type?, caption? }`, or a bare string. */
    static readonly contract: iContentContract;
    constructor(config?: DiagramConfig);
    /** Parse the source, then render the AST for its type. */
    prepare(data: any): HTMLElement;
    /**
     * Hydration valve. Only the leaves are written here — the type tag, the source text and
     * the caption; structure is built in `prepare()`.
     */
    protected template(typeKey: DiagramElementType, el: HTMLElement, payload?: any): void;
    /** Wire the source panel: Copy always, Save only when the source is editable. */
    initialize(el?: HTMLElement): void;
    /** AST → node. An unknown or empty AST renders nothing, never an error. */
    private renderAst;
}
export {};
//# sourceMappingURL=Diagram.d.ts.map