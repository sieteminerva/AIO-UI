/**
 * Literals shared by every docs route of the demo.
 *
 * A docs page has the same three tabs and the same sidebar shape everywhere; only the data
 * and the panel bodies differ. These constants are the parts a route would otherwise copy.
 */

/** The three tab labels, in order: Display · Usage · API. */
export const TAB_MENU = [{ label: "Display" }, { label: "Usage" }, { label: "API" }];

/**
 * Tab builder config shared by the docs shell.
 *
 * Only the layout key lives here: `appearance` is per route (the kitchen and icons tabs ask for
 * `folder`, the form tree keeps the builder default), so a route passes it through `config`.
 */
export const TAB_CONFIG = { menuPosition: "top" };

/**
 * Sidebar menu config: one menu, `position: "left sticky"`, submenus opened by click.
 *
 * `property: "children"` is the data key the groups use; `activation: "click"` (never
 * `always`) is what lets a resize down to a phone still close an open group.
 */
export const MENU_CONFIG = {
  position: "left sticky",
  multilevel: { activation: "click", property: "children", multicolumn: false },
};

/** Breakpoint where the aside is a real column, so its groups can open themselves. */
export const WIDE = "(min-width: 901px)";

/** Defaults for the live preview toolkit. */
export const PREVIEW_CONFIG = { debounce: 200 };
