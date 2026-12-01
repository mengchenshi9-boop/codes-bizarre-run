import {
  InlineText,
  PageOpen,
  PageShell,
  type PageProps,
} from "@/components/native/page-parts";
import { Cards } from "@/components/native/page-parts";

/** Update log: the dated entries as the timeline they are (newest first),
 *  the watch note and the sources after it. */
export function UpdatesPage({ route, content, config }: PageProps) {
  return (
    <PageShell route={route} config={config}>
      <PageOpen content={content} />
      <div className="container">
        {content.sections.map((s) =>
          s.items && s.items.length >= 4 ? (
            <section
              key={s.id}
              id={s.id}
              className="reading-block reading-block--wide"
            >
              <h2>{s.title}</h2>
              <InlineText text={s.body} />
              <div className="log">
                {s.items.map((it) => (
                  <article key={it.title} className="log-entry">
                    <h3>{it.title}</h3>
                    <InlineText text={it.body} />
                  </article>
                ))}
              </div>
            </section>
          ) : s.items?.length ? (
            <section
              key={s.id}
              id={s.id}
              className="reading-block reading-block--wide"
            >
              <h2>{s.title}</h2>
              <InlineText text={s.body} />
              <Cards items={s.items} />
            </section>
          ) : (
            <section key={s.id} id={s.id} className="reading-block">
              <h2>{s.title}</h2>
              <InlineText text={s.body} />
            </section>
          ),
        )}
      </div>
    </PageShell>
  );
}
