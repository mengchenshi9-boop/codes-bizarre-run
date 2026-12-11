import {
  ContentSections,
  InlineText,
  PageOpen,
  PageShell,
  type PageProps,
} from "@/components/native/page-parts";

/** Troubleshooting: the four causes as a scannable 2x2, what the statuses
 *  mean, what to do next, how a disagreement between sources is read, then
 *  the copy's FAQ in the same details style the home page answers with. */
export function WhyPage({ route, content, config }: PageProps) {
  return (
    <PageShell route={route} config={config}>
      <PageOpen content={content} />
      <ContentSections sections={content.sections} />
      {content.faq?.length ? (
        <section id="code-faq" className="reading-block reading-block--wide">
          <h2>Questions people ask</h2>
          <div className="faq-list">
            {content.faq.map((qa) => (
              <details key={qa.question}>
                <summary>{qa.question}</summary>
                <p>
                  <InlineText text={qa.answer} />
                </p>
              </details>
            ))}
          </div>
        </section>
      ) : null}
    </PageShell>
  );
}
