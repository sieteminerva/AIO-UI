// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { InputControlsBuilder } from "../InputControls/InputControls";
import { inputControlsInputModule, normaliseActions } from "../InputControls/InputControls";
import { mountControls } from "../InputRegistry";

/**
 * A control set is scoped, not per-control: the same builder drives a single `.field` and
 * a whole `<fieldset>` group, so the rules are stated once for both.
 *
 * Three behaviours are pinned here because each one was either missing or wrong:
 *
 * - `edit` present → the scope starts locked, Edit opens it, Save locks it again;
 * - `edit` absent → the scope is explicitly opened, because a set with no Edit button
 *   would otherwise leave read-only controls that nothing can unlock;
 * - `search` is a read: it collects the scope's values, dispatches `search`, and reports
 *   the query as `context.result`.
 */

/** Builds a controls set for a scope, the way the input module does. */
function controls(scope: HTMLElement, actions: Array<Record<string, any>>) {
  const node = new InputControlsBuilder({} as any).create({
    content: { scope, parentElement: scope, position: "right", actions, input: null },
  });
  scope.appendChild(node);
  return node;
}

/** A group of two inputs: one text, one select. */
function group(markup = `<fieldset class="form-group" id="rec-1">
  <input id="rec-name" name="rec-name" type="text" />
  <select id="rec-tier" name="rec-tier"><option value="a">A</option></select>
</fieldset>`): { fieldset: HTMLElement; name: HTMLInputElement; tier: HTMLSelectElement } {
  const holder = document.createElement("div");
  holder.innerHTML = markup;
  document.body.appendChild(holder);
  const fieldset = holder.querySelector("fieldset") as HTMLElement;
  return {
    fieldset,
    name: fieldset.querySelector("#rec-name") as HTMLInputElement,
    tier: fieldset.querySelector("#rec-tier") as HTMLSelectElement,
  };
}

const editSave = () => [
  { type: "edit", label: "Edit", onClick: () => undefined },
  { type: "save", label: "Simpan", onClick: () => undefined },
];

// Every test builds its own scopes; the document is the shared state that would leak.
beforeEach(() => { document.body.replaceChildren(); });

describe("controls on a group", () => {
  it("locks every control of the group when an edit action exists", () => {
    const { fieldset, name, tier } = group();
    controls(fieldset, editSave());

    expect(name.readOnly).toBe(true);
    // A select has no readOnly: disabled is the only lock the platform offers.
    expect(tier.disabled).toBe(true);
    expect(fieldset.getAttribute("data-locked")).toBe("true");
  });

  it("opens the group with Edit and locks it again on Save", () => {
    const { fieldset, name, tier } = group();
    controls(fieldset, editSave());

    (fieldset.querySelector("button.edit") as HTMLButtonElement).click();
    expect(name.readOnly).toBe(false);
    expect(tier.disabled).toBe(false);
    expect(fieldset.hasAttribute("data-locked")).toBe(false);
    expect(fieldset.querySelector("button.save")).not.toBeNull();

    name.value = "Budi";
    (fieldset.querySelector("button.save") as HTMLButtonElement).click();

    expect(name.readOnly).toBe(true);
    expect(tier.disabled).toBe(true);
    expect(fieldset.getAttribute("data-locked")).toBe("true");
    expect(fieldset.querySelector("button.edit")).not.toBeNull();
  });

  it("swaps edit and save on its own when the set declares only edit", () => {
    const { fieldset, name } = group();
    const set = controls(fieldset, [{ type: "edit", label: "Edit", onClick: () => undefined }]);

    // The pair toggle needs both buttons; a lone `edit` must not fall through it and stop.
    (set.querySelector("button.edit") as HTMLButtonElement).click();
    expect(set.querySelector("button.save")).not.toBeNull();
    expect(name.readOnly).toBe(false);

    (set.querySelector("button.save") as HTMLButtonElement).click();
    expect(set.querySelector("button.edit")).not.toBeNull();
    expect(name.readOnly).toBe(true);

    // …and it must keep working: the second cycle used to be dead.
    (set.querySelector("button.edit") as HTMLButtonElement).click();
    expect(set.querySelector("button.save")).not.toBeNull();
    expect(name.readOnly).toBe(false);
  });

  it("opens a scope this set locked earlier, when the new set has no edit action", () => {
    const { fieldset, name, tier } = group();
    controls(fieldset, editSave());
    expect(name.readOnly).toBe(true);

    // Re-rendering the same group with a set that cannot unlock must not leave it stuck.
    fieldset.querySelector(".controls")?.remove();
    controls(fieldset, [{ type: "copy", label: "Copy", onClick: () => undefined }]);

    expect(name.readOnly).toBe(false);
    expect(tier.disabled).toBe(false);
    expect(fieldset.hasAttribute("data-locked")).toBe(false);
  });

  it("leaves alone a lock the schema asked for, when nothing was locked by the set", () => {
    const { fieldset } = group(`<fieldset class="form-group" id="rec-2">
      <input id="locked-by-schema" name="locked-by-schema" type="text" readonly />
      <input id="plain" name="plain" type="text" />
    </fieldset>`);
    const locked = fieldset.querySelector("#locked-by-schema") as HTMLInputElement;

    controls(fieldset, [{ type: "copy", label: "Copy", onClick: () => undefined }]);

    // The schema's own attribute is the author's decision, not a state to undo.
    expect(locked.readOnly).toBe(true);
    expect((fieldset.querySelector("#plain") as HTMLInputElement).readOnly).toBe(false);
  });

  it("keeps a field declared editable unlocked, even with an edit action", () => {
    // `editable: true` becomes `data-editable` on the field wrapper (see InputBuilder).
    const { fieldset } = group(`<fieldset class="form-group" id="rec-3">
      <div class="field" data-editable="true"><input id="note" name="note" type="text" /></div>
      <div class="field"><input id="total" name="total" type="text" /></div>
      <div class="field"><select id="tier" name="tier"><option value="a">A</option></select></div>
    </fieldset>`);
    const note = fieldset.querySelector("#note") as HTMLInputElement;
    const total = fieldset.querySelector("#total") as HTMLInputElement;
    const tier = fieldset.querySelector("#tier") as HTMLSelectElement;

    controls(fieldset, editSave());

    expect(note.readOnly).toBe(false);
    expect(total.readOnly).toBe(true);
    expect(tier.disabled).toBe(true);

    // Saving locks the set again but still leaves the editable field alone.
    (fieldset.querySelector("button.edit") as HTMLButtonElement).click();
    (fieldset.querySelector("button.save") as HTMLButtonElement).click();

    expect(note.readOnly).toBe(false);
    expect(total.readOnly).toBe(true);
  });
});

describe("controls search", () => {
  it("collects the group's values and reports them", () => {
    const { fieldset, name, tier } = group();
    const onClick = vi.fn();
    const searched = vi.fn();
    fieldset.addEventListener("search", (event: any) => searched(event.detail));

    name.value = "INV-01";
    tier.value = "a";
    controls(fieldset, [{ type: "search", label: "Cari", onClick }]);

    (fieldset.querySelector("button.search") as HTMLButtonElement).click();

    expect(searched).toHaveBeenCalledTimes(1);
    expect(searched.mock.calls[0][0].query).toEqual({ "rec-name": "INV-01", "rec-tier": "a" });
    expect(onClick).toHaveBeenCalledWith(
      fieldset,
      expect.objectContaining({ action: "search", result: { "rec-name": "INV-01", "rec-tier": "a" } })
    );
  });

  it("marks the scope busy while an async search is pending", async () => {
    const { fieldset } = group();
    let resolve: () => void = () => undefined;
    const pending = new Promise<void>((r) => { resolve = r; });

    controls(fieldset, [{ type: "search", label: "Cari", onClick: () => pending }]);
    (fieldset.querySelector("button.search") as HTMLButtonElement).click();

    expect(fieldset.classList.contains("searching")).toBe(true);
    expect(fieldset.getAttribute("aria-busy")).toBe("true");

    resolve();
    await pending;
    await Promise.resolve();

    expect(fieldset.classList.contains("searching")).toBe(false);
    expect(fieldset.hasAttribute("aria-busy")).toBe(false);
  });

  it("runs the search on Enter inside a text control", () => {
    const { fieldset, name } = group();
    const onClick = vi.fn();
    controls(fieldset, [{ type: "search", label: "Cari", onClick }]);

    name.value = "INV-02";
    name.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("controls on a field and on a group", () => {
  it("copies the group as a payload, not one value", async () => {
    const { fieldset, name, tier } = group();
    const writeText = vi.fn(async () => undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });

    name.value = "Budi";
    tier.value = "a";
    controls(fieldset, [{ type: "copy", label: "Copy", onClick: () => undefined }]);

    (fieldset.querySelector("button.copy") as HTMLButtonElement).click();
    await Promise.resolve();

    expect(writeText).toHaveBeenCalledWith(JSON.stringify({ "rec-name": "Budi", "rec-tier": "a" }));
  });

  it("copies a one-control scope as its value, not as a payload", async () => {
    const holder = document.createElement("div");
    holder.innerHTML = `<div class="field" id="f-name"><input id="name" name="name" type="text" /></div>`;
    document.body.appendChild(holder);
    const field = holder.querySelector(".field") as HTMLElement;
    const input = field.querySelector("input") as HTMLInputElement;
    const writeText = vi.fn(async () => undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });

    input.value = "Budi";
    controls(field, [{ type: "copy", label: "Copy", onClick: () => undefined }]);

    (field.querySelector("button.copy") as HTMLButtonElement).click();
    await Promise.resolve();

    // A one-control scope copies what the visitor sees. The payload (`{"name":"Budi"}`)
    // belongs to a wider scope, and that is what the group case above pins.
    expect(writeText).toHaveBeenCalledWith("Budi");
  });

  it("flashes a checkmark on copy, then restores the declared icon", async () => {
    vi.useFakeTimers();
    const holder = document.createElement("div");
    holder.innerHTML = `<div class="field" id="f-flash"><input id="flash" name="flash" type="text" /></div>`;
    document.body.appendChild(holder);
    const field = holder.querySelector(".field") as HTMLElement;
    const writeText = vi.fn(async () => undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });

    controls(field, [{ type: "copy", label: "Copy", onClick: () => undefined }]);
    const button = field.querySelector("button.copy") as HTMLButtonElement;
    const glyph = button.querySelector("i") as HTMLElement;
    expect(glyph.className).toBe("icon copy file");

    button.click();
    await Promise.resolve();
    await Promise.resolve();
    expect(glyph.className).toBe("icon checkmark");
    expect(button.textContent?.trim()).toBe("Copied");

    vi.advanceTimersByTime(1200);
    expect(glyph.className).toBe("icon copy file");
    expect(button.textContent?.trim()).toBe("Copy");
    vi.useRealTimers();
  });

  it("duplicates the whole group with fresh ids, and the clone acts on itself", () => {
    const { fieldset, name } = group();
    controls(fieldset, [{ type: "add", label: "Tambah", onClick: () => undefined }]);

    name.value = "Budi";
    (fieldset.querySelector("button.add") as HTMLButtonElement).click();

    const clones = document.querySelectorAll("fieldset.form-group");
    expect(clones).toHaveLength(2);
    const clone = clones[1] as HTMLElement;

    expect(clone.id).toBe("rec-1-1");
    expect((clone.querySelector("#rec-name-1") as HTMLInputElement).name).toBe("rec-name-1");
    // The clone starts empty: duplicating a record must not copy its data.
    expect((clone.querySelector("#rec-name-1") as HTMLInputElement).value).toBe("");

    // Its own edit button edits the clone, not the original.
    (clone.querySelector("button.add") as HTMLButtonElement).click();
    expect(document.querySelectorAll("fieldset.form-group")).toHaveLength(3);
  });

  it("deletes the group it belongs to", () => {
    const { fieldset } = group();
    controls(fieldset, [{ type: "delete", label: "Hapus", onClick: () => undefined }]);

    (fieldset.querySelector("button.delete") as HTMLButtonElement).click();

    expect(document.querySelector("fieldset.form-group")).toBeNull();
  });

  it("still works on a single field, unchanged", () => {
    const field = document.createElement("div");
    field.className = "field";
    field.innerHTML = `<input id="solo" name="solo" type="text" />`;
    document.body.appendChild(field);

    controls(field, editSave());

    const solo = field.querySelector("#solo") as HTMLInputElement;
    expect(solo.readOnly).toBe(true);

    (field.querySelector("button.edit") as HTMLButtonElement).click();
    expect(solo.readOnly).toBe(false);
  });
});

describe("mountControls", () => {
  it("returns null when the preset has no controls module", () => {
    const { fieldset } = group();

    expect(mountControls(fieldset, editSave(), "right", [])).toBeNull();
  });

  it("builds the set through the module registry", () => {
    const { fieldset, name } = group();

    const node = mountControls(fieldset, editSave(), "right", [inputControlsInputModule]);

    // Only the `edit` half is in the row: `save` is built when Edit is pressed.
    expect(node?.querySelectorAll("button")).toHaveLength(1);
    expect(name.readOnly).toBe(true);
  });

  it("keeps buttons out of the form's submit path", () => {
    const { fieldset } = group();
    const node = mountControls(fieldset, editSave(), "right", [inputControlsInputModule]);

    const types = [...(node?.querySelectorAll("button") ?? [])].map((button) => (button as HTMLButtonElement).type);
    expect(types).toEqual(["button"]);
  });
});

describe("action presets", () => {
  it("expands a pair from one name, and mixes with literal objects", () => {
    const actions = normaliseActions(["editor", "repeater", { type: "copy", label: "Copy", onClick: () => undefined }]);

    expect(actions.map((action) => action.type)).toEqual(["edit", "save", "add", "delete", "copy"]);
    expect(actions[4].label).toBe("Copy");
  });

  it("gives a shorthand button a label and a no-op callback — the behaviour is built in", () => {
    const [edit] = normaliseActions(["edit"]);

    expect(edit.label).toBe("Edit");
    expect(typeof edit.onClick).toBe("function");
  });

  it("renders and locks through the shorthand alone", () => {
    const { fieldset, name, tier } = group();
    const node = mountControls(fieldset, ["editor"], "right", [inputControlsInputModule]);

    expect([...(node?.querySelectorAll("button") ?? [])].map((b) => b.textContent?.trim())).toEqual(["Edit"]);
    expect(name.readOnly).toBe(true);
    expect(tier.disabled).toBe(true);

    (node?.querySelector("button.edit") as HTMLButtonElement).click();
    expect(name.readOnly).toBe(false);
  });

  it("keeps only the half of the pair the scope is offering in the DOM", () => {
    const { fieldset } = group();
    const node = mountControls(fieldset, ["editor"], "right", [inputControlsInputModule])!;

    // Locked scope: Edit is the only button in the row.
    expect(node.querySelector("button.edit")).not.toBeNull();
    expect(node.querySelector("button.save")).toBeNull();

    (node.querySelector("button.edit") as HTMLButtonElement).click();
    expect(node.querySelector("button.edit")).toBeNull();
    expect(node.querySelector("button.save")).not.toBeNull();

    (node.querySelector("button.save") as HTMLButtonElement).click();
    expect(node.querySelector("button.edit")).not.toBeNull();
    expect(node.querySelector("button.save")).toBeNull();
  });
});

describe("dropdown inside a control set", () => {
  /** The dropdown's real shape: a visible box, a hidden value, and a menu. */
  const dropdownGroup = () => group(`<fieldset class="form-group" id="rec-4">
    <div class="field dropdown">
      <input class="dropdown" type="text" />
      <input type="hidden" name="tier" value="gold" />
      <div class="menu"><div class="item">Gold</div></div>
    </div>
  </fieldset>`);

  it("locks both inputs and the menu, and unlocks them together", () => {
    const { fieldset } = dropdownGroup();
    const box = fieldset.querySelector("input.dropdown") as HTMLInputElement;
    const value = fieldset.querySelector("input[type='hidden']") as HTMLInputElement;
    const root = fieldset.querySelector(".dropdown") as HTMLElement;

    controls(fieldset, editSave());

    // A readOnly box still opens the popover and the hidden value still submits.
    expect(box.disabled).toBe(true);
    expect(value.disabled).toBe(true);
    expect(root.getAttribute("data-locked")).toBe("true");

    (fieldset.querySelector("button.edit") as HTMLButtonElement).click();

    expect(box.disabled).toBe(false);
    expect(value.disabled).toBe(false);
    expect(root.hasAttribute("data-locked")).toBe(false);
  });
});

describe("repeated scope", () => {
  it("does not inherit the locked state as the clone's baseline", () => {
    const { fieldset, name } = group();
    controls(fieldset, [...editSave(), { type: "add", label: "Add", onClick: () => undefined }]);
    expect(name.readOnly).toBe(true);

    (fieldset.querySelector("button.add") as HTMLButtonElement)?.click?.();

    const clone = document.querySelectorAll("fieldset.form-group")[1] as HTMLElement;
    const cloneName = clone.querySelector("#rec-name-1") as HTMLInputElement;

    // Edit on the clone must open the clone — the bug was that the clone's snapshot
    // recorded "locked" as its starting state, so nothing could unlock it.
    (clone.querySelector("button.edit") as HTMLButtonElement).click();

    expect(cloneName.readOnly).toBe(false);
    expect(name.readOnly).toBe(true);
  });

  it("keeps an editable field editable in the clone", () => {
    const { fieldset } = group(`<fieldset class="form-group" id="rec-5">
      <div class="field" data-editable="true"><input id="note" name="note" type="text" /></div>
      <div class="field"><input id="total" name="total" type="text" /></div>
    </fieldset>`);
    controls(fieldset, [...editSave(), { type: "add", label: "Add", onClick: () => undefined }]);

    (fieldset.querySelector("button.add") as HTMLButtonElement).click();
    const clone = document.querySelectorAll("fieldset.form-group")[1] as HTMLElement;

    expect((clone.querySelector("#note-1") as HTMLInputElement).readOnly).toBe(false);
    expect((clone.querySelector("#total-1") as HTMLInputElement).readOnly).toBe(true);
  });
});

describe("repeater source", () => {
  const repeater = (deleteAction: Record<string, any> = { type: "delete", label: "Hapus", onClick: () => undefined }) => [
    { type: "add", label: "Tambah", onClick: () => undefined },
    deleteAction,
  ];

  it("lets the source go by default, and a clone too", () => {
    const { fieldset } = group();
    const node = controls(fieldset, repeater());
    const add = node.querySelector("button.add") as HTMLButtonElement;
    const sourceDelete = node.querySelector("button.delete") as HTMLButtonElement;

    expect(sourceDelete.disabled).toBe(false);

    add.click();
    const clone = document.querySelectorAll("fieldset.form-group")[1] as HTMLElement;
    const cloneDelete = clone.querySelector("button.delete") as HTMLButtonElement;
    expect(cloneDelete.disabled).toBe(false);

    cloneDelete.click();
    expect(document.querySelectorAll("fieldset.form-group")).toHaveLength(1);
  });

  it("hides the source button when the action says hideOnSource", () => {
    const { fieldset } = group();
    const node = controls(fieldset, repeater({ type: "delete", label: "Hapus", hideOnSource: true, onClick: () => undefined }));
    const sourceDelete = node.querySelector("button.delete") as HTMLButtonElement;

    expect(sourceDelete.hidden).toBe(true);
    // Hiding is a look, not a rule: the row is still removable until it says otherwise.
    expect(sourceDelete.disabled).toBe(false);
  });

  it("locks the source with removable: false and leaves the clones free", () => {
    const { fieldset } = group();
    const node = controls(fieldset, repeater({ type: "delete", label: "Hapus", removable: false, onClick: () => undefined }));
    const sourceDelete = node.querySelector("button.delete") as HTMLButtonElement;

    expect(sourceDelete.disabled).toBe(true);

    (node.querySelector("button.add") as HTMLButtonElement).click();
    const clone = document.querySelectorAll("fieldset.form-group")[1] as HTMLElement;
    const cloneDelete = clone.querySelector("button.delete") as HTMLButtonElement;
    expect(cloneDelete.disabled).toBe(false);

    cloneDelete.click();
    expect(document.querySelectorAll("fieldset.form-group")).toHaveLength(1);
  });

  it("titles explain why the source is locked", () => {
    const { fieldset } = group();
    const node = controls(fieldset, repeater({ type: "delete", label: "Hapus", removable: false, onClick: () => undefined }));
    const sourceDelete = node.querySelector("button.delete") as HTMLButtonElement;

    expect(sourceDelete.title).toBe("The source row is locked (removable: false)");
  });

  it("leaves a lone delete alone: there is no family", () => {
    const { fieldset } = group();
    controls(fieldset, [{ type: "delete", label: "Hapus", onClick: () => undefined }]);

    (fieldset.querySelector("button.delete") as HTMLButtonElement).click();

    expect(document.querySelector("fieldset.form-group")).toBeNull();
  });
});

/**
 * A field with a set beside it is one control: the seam is square, the far side keeps the
 * component radius.
 *
 * A blanket `border-radius: 0 !important` used to close these position rules. It matched
 * every `.controls[position]` — and the attribute is always written — so it flattened all
 * four corners of the input: an input with right-hand actions lost its left radius instead
 * of keeping `--input-border-radius`. happy-dom runs no cascade, so the split is pinned as
 * text; the rendered box is measured in the browser probe.
 */
describe("the action seam is the only square edge", () => {
  const sheet = readFileSync(resolve(process.cwd(), "packages/components/input/InputControls/InputControls.css"), "utf8");
  const field = sheet.slice(sheet.indexOf(".field:is(.actions) {"), sheet.indexOf("/* 2. The set itself."));

  it("no longer flattens all four corners of the control", () => {
    // Anchor at the declaration: the rule's own name appears in the comment above it.
    expect(field).not.toMatch(/^\s*border-radius:\s*0\s*!important;/m);
  });

  it("squares the right side for a right-hand set and leaves the left rounded", () => {
    const right = /\/\* Right[\s\S]*?\n  \}/.exec(field);

    expect(right).not.toBeNull();
    expect(right![0]).toMatch(/border-top-right-radius: 0;/);
    expect(right![0]).toMatch(/border-bottom-right-radius: 0;/);
    expect(right![0]).not.toMatch(/border-(top|bottom)-left-radius/);
  });

  it("squares the left side for a left-hand set and leaves the right rounded", () => {
    const left = /&:has\(\.controls\[position="left"\]\),[\s\S]*?\n  \}/.exec(field);

    expect(left).not.toBeNull();
    expect(left![0]).toMatch(/border-top-left-radius: 0;/);
    expect(left![0]).toMatch(/border-bottom-left-radius: 0;/);
    expect(left![0]).not.toMatch(/border-(top|bottom)-right-radius/);
  });

  it("treats a set written without a position as right-hand", () => {
    expect(field).toMatch(/> \.controls:not\(button\):not\(\[position="left"\]\):not\(\[data-position="left"\]\)/);
  });

  it("draws one hairline at the seam, not two", () => {
    const right = /&:has\(> \.controls:not\(button\)[\s\S]*?\n  \}/.exec(field);
    const left = /\/\* Left[\s\S]*?\n  \}/.exec(field);

    expect(right).not.toBeNull();
    expect(left).not.toBeNull();
    // The control gives the border up by COLOUR: `border-right: none` would take the width
    // with it and shift the text box by a pixel.
    expect(right![0]).toMatch(/border-right-color: transparent;/);
    expect(right![0]).not.toMatch(/border-right:\s*none/);
    expect(left![0]).toMatch(/border-left-color: transparent;/);
    expect(left![0]).not.toMatch(/border-left:\s*none/);
    // `Input.css` repaints all four sides on hover/active at a lower specificity, so the
    // seam has to be re-asserted or the second line comes back while interacting.
    expect(right![0]).toMatch(/:is\(:hover, :active, :focus, :focus-visible\) \{\s*border-right-color: transparent;/);
    expect(left![0]).toMatch(/:is\(:hover, :active, :focus, :focus-visible\) \{\s*border-left-color: transparent;/);
  });

  it("gives a set written without a position the same outer radius as a right one", () => {
    const set = sheet.slice(sheet.indexOf("/* 2. The set itself. */"));

    // The input treats an unpositioned set as right-hand; the button has to agree, or the
    // outer corner of the composite stays square while the input beside it is rounded.
    expect(set).toMatch(/&\[position="right"\],\s*&\[data-position="right"\],\s*&:not\(\[position\]\):not\(\[data-position\]\) \{/);
  });

  it("does not write `position=\"undefined\"` when none was asked for", () => {
    const scope = document.createElement("div");
    const node = new InputControlsBuilder({} as any).create({
      content: { scope, parentElement: scope, actions: [{ type: "edit", label: "Edit", onClick: () => undefined }], input: null },
    });

    // No attribute means "the default side"; the string "undefined" matches no rule.
    expect(node.hasAttribute("position")).toBe(false);
    expect(controls(scope, editSave()).getAttribute("position")).toBe("right");
  });
});

/**
 * A field with a set beside it is still a field. §1 repaints the control's box at the same
 * weight as `Input.css`'s STATE block, and the two sheets are injected lazily — so the tint
 * lost whenever `Input.css` landed last. §5 restates the states one notch above §1 and, for
 * a select-style control, on the `.dropdown` FRAME (the box lives there, not on the input).
 * happy-dom runs no cascade, so the weight and reach are pinned as text; the rendered box
 * is measured in the browser probe.
 */
describe("a composite field keeps its states", () => {
  const sheet = readFileSync(resolve(process.cwd(), "packages/components/input/InputControls/InputControls.css"), "utf8");
  const block = sheet.slice(sheet.indexOf("5. Field states inside a composite field."));

  it("covers disabled and read-only, not just the error tint", () => {
    expect(block).toMatch(/:disabled\b/);
    expect(block).toMatch(/var\(--input-disabled-background-color\)/); // disabled fill
    // Read-only dims and tints from the shared readonly tokens, so the state is legible
    // whatever the field surface is.
    const readonly = /\[readonly\][\s\S]*?\n  \}/.exec(block);
    expect(readonly).not.toBeNull();
    expect(readonly![0]).toMatch(/opacity:\s*0\.55/);
    expect(readonly![0]).toMatch(/var\(--input-readonly-background-color\)/);
  });

  it("reaches the `.dropdown` frame, where a select-style control draws its box", () => {
    expect(block).toMatch(/&:has\(\.dropdown\[data-style\]:has\(> input:disabled\)\)/);
    expect(block).toMatch(/&\[data-error\] \.dropdown\[data-style\]/);
  });

  it("splits the error tint (data-error/.error) from native invalid", () => {
    expect(block).toMatch(/&\[data-error\] :is\(/);
    expect(block).toMatch(/\):invalid/);
    expect(block).toMatch(/&:has\(\.error\) :is\(/);
    // `data-error` / `.error` keep the hard error red; native `:invalid` reads amber.
    expect(block).toMatch(/var\(--input-error-color\)/);
    expect(block).toMatch(/var\(--input-error-background-color\)/);
    expect(block).toMatch(/var\(--input-invalid-color\)/);
    expect(block).toMatch(/var\(--input-invalid-background-color\)/);
  });
});
