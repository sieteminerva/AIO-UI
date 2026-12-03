/**
 * The three tab panels and the sidebar for the `#form` docs route.
 *
 * Same shape as `Kitchen/Kitchen.view.ts` — sidebar menu, Display / Usage / API — because a docs
 * route should not make a reader learn a second pattern. The difference is the input: a topic
 * (navigation only) instead of a manifest row. The assembly itself is `Base/View.ts`.
 *
 * **No documentation is written here.** Usage renders the README parts the topic claims; API
 * renders the sections the README marks as its contract, so the two tabs cover one document with
 * no line repeated. Display is the only authored panel, and what it authors is a schema to build.
 */
import { mountInto, node } from "../../dom";
import { CONTRACT_PARTS, FORM_GROUPS, FORM_TOPICS, topicHref } from "../../form/topics";
import type { iFormTopic } from "../../form/topics";
import { readmeFor } from "../../readme";

import { mountSidebar, renderMarkdown, type BuildFn } from "../Base/View";
import { FORM_BRAND, FORM_PANEL_LABELS } from "./Form.config";

/**
 * Display: the topic's schema, built for real, plus the events a form publishes.
 *
 * The log is the point. A schema shows the layout; `formSubmit`, `formValidation` and `search`
 * show the lifecycle, which is the reason the form owns a route of its own.
 */
export function formDisplayPanel(topic: iFormTopic, build: BuildFn): HTMLElement {
  const panel = node("div", "preview-panel");
  const block = node("article", "preview-variant");

  if (!topic.demo) {
    block.dataset.status = "planned";
    block.append(
      node("p", "eyebrow", FORM_PANEL_LABELS.noDemo),
      node("p", "stage-note", FORM_PANEL_LABELS.noDemoNote(topic.source)),
    );
    panel.append(block);
    return panel;
  }

  const frame = node("div", "preview-frame");
  block.append(node("p", "eyebrow", topic.demo.note), frame);

  let built: any;
  try {
    built = build("form", { builder: "form", content: topic.demo.schema, config: topic.demo.config });
    mountInto(frame, built);
    block.dataset.status = "ok";
  } catch (error) {
    block.dataset.status = "error";
    frame.append(node("p", "error", `✖ ${(error as Error).message}`));
    panel.append(block);
    return panel;
  }

  const form: HTMLElement | null = built instanceof HTMLElement ? built : (built?.element ?? null);
  const log = node("pre", "form-log", FORM_PANEL_LABELS.waiting);

  form?.addEventListener("formSubmit", (event: any) => {
    log.textContent = `formSubmit → ${JSON.stringify(event.detail?.data ?? {}, null, 2)}`;
  });

  form?.addEventListener("formValidation", (event: any) => {
    const { reason, message } = event.detail ?? {};
    if (reason !== "valid") log.textContent = `formValidation (${reason}) → ${message ?? ""}`;
  });

  // A group's `search` action is a read, not a submit: it bubbles up from the fieldset so the
  // page can answer without knowing anything about the controls layer.
  form?.addEventListener("search", (event: any) => {
    log.textContent = `search → ${JSON.stringify(event.detail?.query ?? {}, null, 2)}`;
  });

  block.append(log);
  panel.append(block);
  return panel;
}

/** Usage: the README's lead plus the parts this topic claims. Nothing else. */
export function formUsagePanel(topic: iFormTopic, build: BuildFn): HTMLElement {
  const panel = node("div", "usage-panel");
  const doc = readmeFor(topic.source);

  if (!doc) {
    panel.append(node("p", "error", `No README found for ${topic.source}.`));
    return panel;
  }

  renderMarkdown(panel, build, doc.text, ["@lead", ...topic.parts]);
  return panel;
}

/**
 * API: the contract sections the Usage tab did not claim.
 *
 * Splitting one README across the two tabs is what keeps a topic page from printing the same
 * table twice — and from restating it in a second, hand-maintained copy. A topic that claims
 * `#nodes` (Layout & tokens) simply gets the rest of the contract here.
 */
export function formApiPanel(topic: iFormTopic, build: BuildFn): HTMLElement {
  const panel = node("div", "api-panel");
  const doc = readmeFor(topic.source);
  if (!doc) return panel;

  const parts = CONTRACT_PARTS.filter((part) => !topic.parts.includes(part));
  renderMarkdown(panel, build, doc.text, parts);
  return panel;
}

/**
 * The sidebar data: one group per form group, one link per topic in it.
 *
 * `#form` is the brand, not a destination — the menu swallows its click.
 */
export function formSidebar(host: HTMLElement, build: BuildFn, activeId: string): void {
  const groups = FORM_GROUPS.flatMap((group) => {
    const rows = FORM_TOPICS.filter((topic) => topic.group === group);
    if (!rows.length) return [];

    return [
      {
        label: group,
        children: rows.map((topic) => ({
          label: topic.label,
          href: topicHref(topic),
          ...(topic.id === activeId ? { className: "is-active" } : {}),
        })),
      },
    ];
  });

  mountSidebar(host, build, {
    brand: FORM_BRAND,
    groups,
    // The brand has no page of its own to go back to; the menu passes a bare route.
    swallow: (href) => href === "form",
  });
}
