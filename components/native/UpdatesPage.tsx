import Link from "next/link";
import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent, PageSection } from "@/lib/content";
import { InlineText } from "./InlineText";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { AnalyticsTags } from "../site/AnalyticsTags";

type UpdatesPageProps = { route: Route; content: PageContent; config: SiteConfig };

function paragraphs(body: string | undefined): string[] {
  if (!body) return [];
  return body
    .split(/\n\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

const MONTHS: Record<string, string> = {
  january: "01",
  february: "02",
  march: "03",
  april: "04",
  may: "05",
  june: "06",
  july: "07",
  august: "08",
  september: "09",
  october: "10",
  november: "11",
  december: "12",
};

function isoDate(label: string): string | undefined {
  const match = label.match(/([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})/);
  if (!match) return undefined;
  const month = MONTHS[match[1].toLowerCase()];
  if (!month) return undefined;
  return `${match[3]}-${month}-${match[2].padStart(2, "0")}`;
}

// The check ledger: one dated entry per check, the date set in the mono
// face beside the entry. Entries come in content order — newest first.
function LogSection({ section }: { section: PageSection }) {
  return (
    <section className="log-section" aria-labelledby={section.id}>
      <h2 id={section.id}>{section.title}</h2>
      {paragraphs(section.body).map((text, index) => (
        <p key={index}>
          <InlineText text={text} />
        </p>
      ))}
      <ol className="log-list">
        {(section.items ?? []).map((item) => {
          const parts = item.title.split(" — ");
          const date = parts.length > 1 ? parts[0] : item.title;
          const label = parts.length > 1 ? parts.slice(1).join(" — ") : "";
          return (
            <li key={item.title}>
              <time className="log-date" dateTime={isoDate(date)}>
                {date}
              </time>
              <div>
                {label ? <h3 className="term">{label}</h3> : null}
                <p className="def-text">
                  <InlineText text={item.body} />
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export default function UpdatesPage({ content, config }: UpdatesPageProps) {
  const analyticsTags = (
    config as unknown as { analyticsTags?: { ga4?: string } | null }
  ).analyticsTags;
  const primaryCta = content.ctas.find((cta) => cta.primary);
  const quietCtas = content.ctas.filter((cta) => !cta.primary);
  const [log, ...rest] = content.sections;

  return (
    <>
      <SiteHeader config={config} />
      <main id="main" className="page">
        <div className="container">
          <article className="page-article">
          <header className="page-hero">
            <h1>{content.h1}</h1>
            <p className="lede">
              <InlineText text={content.heroText} />
            </p>
          </header>

          {log ? <LogSection section={log} /> : null}

          {rest.map((section) =>
            section.items?.length ? (
              <section
                key={section.id}
                className="sources-section"
                aria-labelledby={section.id}>
                <h2 id={section.id}>{section.title}</h2>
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
                <section aria-labelledby={section.id}>
                  <h2 id={section.id}>{section.title}</h2>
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
          </article>
        </div>
      </main>
      <SiteFooter config={config} />
      <AnalyticsTags tags={analyticsTags} />
    </>
  );
}
