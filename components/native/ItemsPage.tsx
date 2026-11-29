import Link from "next/link";
import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent, PageSection } from "@/lib/content";
import { InlineText } from "./InlineText";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { AnalyticsTags } from "../site/AnalyticsTags";

type ItemsPageProps = { route: Route; content: PageContent; config: SiteConfig };

function paragraphs(body: string | undefined): string[] {
  if (!body) return [];
  return body
    .split(/\n\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

// Small line drawings, one per reward type. Cash — the reward most codes
// carry — leads the grid as a full-width row so the section is not five
// identical cards.
function ItemIcon({ title }: { title: string }) {
  const t = title.toLowerCase();
  if (t.includes("cash")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3.5" y="8.5" width="17" height="10" rx="2" />
        <circle cx="12" cy="13.5" r="2.6" />
        <path d="M6.5 8.5V7a1.6 1.6 0 0 1 1.6-1.6h7.8A1.6 1.6 0 0 1 17.5 7v1.5" />
        <path d="M6.5 13.5h.01M17.5 13.5h.01" />
      </svg>
    );
  }
  if (t.includes("shiny")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 19L15.5 8.5" />
        <path d="M15.5 8.5l-.6 3.6M15.5 8.5l-3.6.6" />
        <path d="M4 16.2l-1.4 1.4M7.8 20l-1.4 1.4" transform="translate(1,-1)" />
        <path d="M18.5 3.5v3M17 5h3" />
      </svg>
    );
  }
  if (t.includes("arrow")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 19L17.5 6.5" />
        <path d="M17.5 6.5l-5.2.7M17.5 6.5l-.7 5.2" />
        <path d="M5 19l-1.6-1.6M5 19l1.6 1.6" />
      </svg>
    );
  }
  if (t.includes("rokakaka")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="14.5" r="6" />
        <path d="M12 8.5c0-2 1.4-3.2 3-3.5" />
        <path d="M15 5c2.2-.4 3.4-1.8 3.6-3.4-2 .2-3.2 1.4-3.6 3.4z" />
        <path d="M9.6 12.6a2.8 2.8 0 0 1 1.8-1.9" />
      </svg>
    );
  }
  if (t.includes("spin") || t.includes("ticket")) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="7.5" width="18" height="10" rx="2" />
        <path d="M15.5 7.5v10" strokeDasharray="2.2 2.4" />
        <path d="M6.5 11h5M6.5 14h3.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 8h10l3.5 5L12 20.5 3.5 13z" />
      <path d="M7 8l5 5 5-5M12 13v7.5" />
    </svg>
  );
}

function ItemsSection({ section }: { section: PageSection }) {
  return (
    <section className="items-section" aria-labelledby={`s-${section.id}`}>
      <h2 id={`s-${section.id}`}>{section.title}</h2>
      {paragraphs(section.body).map((text, index) => (
        <p key={index}>
          <InlineText text={text} />
        </p>
      ))}
      <div className="item-grid">
        {(section.items ?? []).map((item, index) => (
          <article
            key={item.title}
            className={`item-card${index === 0 ? " item-card--lead" : ""}`}
          >
            <span className="item-icon">
              <ItemIcon title={item.title} />
            </span>
            <div>
              <h3 className="term">{item.title}</h3>
              <p className="def-text">
                <InlineText text={item.body} />
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default function ItemsPage({ content, config }: ItemsPageProps) {
  const analyticsTags = (
    config as unknown as { analyticsTags?: { ga4?: string } | null }
  ).analyticsTags;
  const primaryCta = content.ctas.find((cta) => cta.primary);
  const quietCtas = content.ctas.filter((cta) => !cta.primary);
  const [itemsSection, ...rest] = content.sections;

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

          {itemsSection ? <ItemsSection section={itemsSection} /> : null}

          {rest.map((section) =>
            section.items?.length ? (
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
            ) : (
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
            )
          )}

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
