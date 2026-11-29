import Link from "next/link";
import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent, PageSection } from "@/lib/content";
import { uiStringsFor } from "@/lib/ui-strings";
import { InlineText } from "./InlineText";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { AnalyticsTags } from "../site/AnalyticsTags";

type WhyCodesPageProps = { route: Route; content: PageContent; config: SiteConfig };

function paragraphs(body: string | undefined): string[] {
  if (!body) return [];
  return body
    .split(/\n\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

// The refusal troubleshooter. The four causes read as stacked bands inside
// one panel (numbered plainly, no card grid); the status legend reuses the
// board's own chips; the sources-disagreement note is a single callout.
function CausesSection({ section }: { section: PageSection }) {
  return (
    <section className="cause-panel" aria-labelledby={`s-${section.id}`}>
      <h2 id={`s-${section.id}`}>{section.title}</h2>
      {paragraphs(section.body).map((text, index) => (
        <p key={index}>
          <InlineText text={text} />
        </p>
      ))}
      <ol className="cause-list">
        {(section.items ?? []).map((item, index) => (
          <li key={item.title}>
            <span className="cause-num" aria-hidden="true">
              {index + 1}
            </span>
            <div>
              <h3 className="term">{item.title}</h3>
              <p className="def-text">
                <InlineText text={item.body} />
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function WhyCodesPage({ content, config }: WhyCodesPageProps) {
  const ui = uiStringsFor(config.language);
  const analyticsTags = (
    config as unknown as { analyticsTags?: { ga4?: string } | null }
  ).analyticsTags;
  const primaryCta = content.ctas.find((cta) => cta.primary);
  const quietCtas = content.ctas.filter((cta) => !cta.primary);
  const [causes, ...rest] = content.sections;

  return (
    <>
      <SiteHeader config={config} />
      <main id="main" className="page">
        <div className="container">
          <header className="page-hero">
            <h1>{content.h1}</h1>
            <p className="lede">
              <InlineText text={content.heroText} />
            </p>
          </header>

          {causes ? <CausesSection section={causes} /> : null}

          {rest.map((section) => {
            if (section.id === "what-the-statuses-mean") {
              return (
                <div className="prose" key={section.id}>
                  <section aria-labelledby={`s-${section.id}`}>
                    <h2 id={`s-${section.id}`}>{section.title}</h2>
                    {paragraphs(section.body).map((text, index) => (
                      <p key={index}>
                        <InlineText text={text} />
                      </p>
                    ))}
                    <p className="chip-row">
                      <span className="checkpoint checkpoint--working">
                        {ui.statusWorking}
                      </span>
                      <span className="checkpoint checkpoint--expired">
                        {ui.statusExpired}
                      </span>
                      <span className="checkpoint checkpoint--unconfirmed">
                        {ui.statusUnconfirmed}
                      </span>
                    </p>
                  </section>
                </div>
              );
            }
            if (section.id === "when-two-sources-disagree") {
              return (
                <section
                  key={section.id}
                  className="callout"
                  aria-labelledby={`s-${section.id}`}
                >
                  <h2 id={`s-${section.id}`}>{section.title}</h2>
                  {paragraphs(section.body).map((text, index) => (
                    <p key={index}>
                      <InlineText text={text} />
                    </p>
                  ))}
                </section>
              );
            }
            if (section.items?.length) {
              return (
                <section
                  key={section.id}
                  className="sources-section"
                  aria-labelledby={`s-${section.id}`}
                >
                  <h2 id={`s-${section.id}`}>{section.title}</h2>
                  <ol className="source-list">
                    {section.items.map((item) => (
                      <li key={item.title}>
                        <span className="term">{item.title}</span>
                        <span className="def-text">
                          <InlineText text={item.body} />
                        </span>
                      </li>
                    ))}
                  </ol>
                </section>
              );
            }
            return (
              <div className="prose" key={section.id}>
                <section aria-labelledby={`s-${section.id}`}>
                  <h2 id={`s-${section.id}`}>{section.title}</h2>
                  {paragraphs(section.body).map((text, index) => (
                    <p key={index}>
                      <InlineText text={text} />
                    </p>
                  ))}
                </section>
              </div>
            );
          })}

          {primaryCta || quietCtas.length ? (
            <div className="cta-row">
              {primaryCta ? (
                <Link className="btn-primary" href={primaryCta.href}>
                  {primaryCta.label}
                </Link>
              ) : null}
              {quietCtas.length ? (
                <div className="cta-row cta-row--quiet">
                  {quietCtas.map((cta) => (
                    <Link key={cta.href} href={cta.href}>
                      {cta.label}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </main>
      <SiteFooter config={config} />
      <AnalyticsTags tags={analyticsTags} />
    </>
  );
}
