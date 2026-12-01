import {
  EntryList,
  Figure,
  InlineText,
  PageOpen,
  PageShell,
  type PageProps,
} from "@/components/native/page-parts";
import { ContactForm } from "@/components/native/ContactForm";
import { uiStringsFor } from "@/lib/ui-strings";

/** Contact: the working form is the page's lead; the aside carries what to
 *  include, how long messages are kept, and the response expectations. */
export function ContactPage({ route, content, config }: PageProps) {
  const ui = uiStringsFor(config.language);
  return (
    <PageShell route={route} config={config}>
      <PageOpen content={content} />
      <div className="container">
        <div className="contact-grid">
          <section className="form-panel" aria-labelledby="form-heading">
            <h2 id="form-heading">{ui.formTitle}</h2>
            <p>{ui.formIntro}</p>
            <ContactForm ui={ui} />
          </section>
          <div className="contact-aside">
            {content.sections.map((s) => (
              <section
                key={s.id}
                id={s.id}
                className="reading-block reading-block--flush"
              >
                <h2>{s.title}</h2>
                <InlineText text={s.body} />
                {s.items?.length ? <EntryList items={s.items} /> : null}
                {s.image ? <Figure image={s.image} /> : null}
              </section>
            ))}
          </div>
        </div>
      </div>
    </PageShell>
  );
}
