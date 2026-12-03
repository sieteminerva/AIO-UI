import type { iPageContent, iPageContext } from "@aio-ui/core";

import { topicForFragment } from "../../form/topics";
import type { iFormTopic } from "../../form/topics";
import { leadSentence, readmeFor } from "../../readme";
import { shellPage } from "../../shell";
import { Page } from "../Base/Page";
import { mountTabs, type BuildFn } from "../Base/View";
import { formSidebar, formApiPanel, formDisplayPanel, formUsagePanel } from "./Form.view";

/**
 * `#form` — the form family docs route.
 *
 *   aside   one menu, `position: "left sticky"`, grouped: Schema · Behaviour · Inputs · Wiring
 *   main    tab builder: Display · Usage · API for the selected topic
 *
 * The form is a *subsystem*, not a catalogue entry: a schema contract, five adapters and three
 * sibling packages. That is why it owns a route with its own topic tree (`form/topics.ts`)
 * instead of a row in the element manifest — and why it borrows the element route's layout
 * rather than its data source.
 *
 * The topic travels in the fragment (`#form/<topic>`), so refresh and deep links work without
 * a new API. Lifecycle (shell handle, `releaseBuilders`) is `Base/Page.ts`: every topic switch
 * re-creates the controller, and a form's adapters and address listeners must not outlive it.
 */
function formRouteContent(topic: iFormTopic): iPageContent {
  return shellPage({
    aside: {
      onCreated: (element: HTMLElement, _render: any, build: BuildFn) =>
        formSidebar(element, build, topic.id),
    },
    main: {
      onCreated: (element: HTMLElement, _render: any, build: BuildFn) =>
        mountTabs(element, build, {
          eyebrow: `Form · ${topic.group}`,
          title: topic.label,
          // The description is the README's own opening sentence, not a second copy.
          description: leadSentence(readmeFor(topic.source)),
          usage: formUsagePanel(topic, build),
          api: formApiPanel(topic, build),
          onDisplay: (panel, build) => panel.append(formDisplayPanel(topic, build)),
        }),
    },
  });
}

export class FormPage extends Page {
  async onPrepare({ fragment }: iPageContext): Promise<iPageContent> {
    return formRouteContent(topicForFragment(fragment));
  }
}
