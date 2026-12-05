// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import { useStylesheetAssets } from "@aio-ui/core";

import { MessageBuilder } from "../Message";
import { messageFormAdapter } from "../adapters/FormAdapter";

/**
 * The form's toast is built by an adapter, not by `MessageBuilder.create()` called from a
 * page. It must still ask the stylesheet seam for `Message.css` — a toast assembled
 * outside that door renders unstyled (no box, no icon size, a bare close glyph).
 */
function form(): HTMLFormElement {
  document.body.innerHTML = "";
  const el = document.createElement("form");
  el.id = "order";
  document.body.appendChild(el);
  return el;
}

afterEach(() => {
  document.body.innerHTML = "";
  useStylesheetAssets({});
});

describe("form message adapter", () => {
  it("requests the message stylesheet through the create() seam", async () => {
    let asked = 0;
    useStylesheetAssets({
      "@aio-ui/message/Message.css": async () => {
        asked += 1;
        return ".toast{color:red}";
      },
    });

    const adapter = messageFormAdapter.load({ config: { messages: {} } } as any) as any;
    adapter.notify({ message: "Saved." }, { form: form(), success: true });
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(asked).toBe(1);
    // The toast itself is still the builder's own markup.
    expect(document.querySelector(".toast.success.icon")).not.toBeNull();
    expect(document.querySelector(".toast i.icon.error, .toast i.checkmark.icon")).not.toBeNull();
  });

  it("keeps a plain message builder working without a host loader", () => {
    const toast = new MessageBuilder({ duration: 0 }).create({
      content: { message: "Hello" },
    }) as HTMLElement;

    expect(toast.classList.contains("toast")).toBe(true);
  });
});
