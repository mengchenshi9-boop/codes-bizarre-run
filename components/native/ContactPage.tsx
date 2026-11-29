import Link from "next/link";
import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent } from "@/lib/content";
import { uiStringsFor } from "@/lib/ui-strings";
import { InlineText } from "./InlineText";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { ContactForm } from "../site/ContactForm";
import { AnalyticsTags } from "../site/AnalyticsTags";

type ContactPageProps = { route: Route; content: PageContent; config: SiteConfig };

function paragraphs(body: string | undefined): string[] {
  if (!body) return [];
  return body
    .split(/\n\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

// The contact page's job: a report reaches the owner. The form is the page's
// key element and sits beside the guidance for writing a useful report, so the
// eye lands on both at once. What to write is the copy's first section; the
// remaining sections follow in the array's order below the grid.
export default function ContactPage({ route, content, config }: ContactPageProps) {
  const ui = uiStringsFor(config.language);
  const analyticsTags = (
    config as unknown as { analyticsTags?: { ga4?: string } | null }
  ).analyticsTags;
  const quietCtas = content.ctas.filter((cta) => !cta.primary);
  const [whatToWrite, ...rest] = content.sections;
  const figure = whatToWrite?.image;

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

          <div className="contact-grid">
            <div className="contact-side">
              {whatToWrite ? (
                <section aria-labelledby={`s-${whatToWrite.id}`}>
                  <h2 id={`s-${whatToWrite.id}`}>{whatToWrite.title}</h2>
                  {paragraphs(whatToWrite.body).map((text, index) => (
                    <p key={index}>
                      <InlineText text={text} />
                    </p>
                  ))}
                  {whatToWrite.items?.length ? (
                    <dl className="defs-list">
                      {whatToWrite.items.map((item) => (
                        <div key={item.title}>
                          <dt className="term">{item.title}</dt>
                          <dd className="def-text">
                            <InlineText text={item.body} />
                          </dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                  {figure ? (
                    <figure>
                      <img src={figure.src} alt={figure.alt} loading="lazy" />
                      {figure.caption ? <figcaption>{figure.caption}</figcaption> : null}
                    </figure>
                  ) : null}
                </section>
              ) : null}
            </div>
            <ContactForm ui={ui} path={route.path} />
          </div>

          {rest.map((section) => (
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
          ))}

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
      </main>
      <SiteFooter config={config} />
      <AnalyticsTags tags={analyticsTags} />
    </>
  );
}
