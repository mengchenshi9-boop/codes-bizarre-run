import Link from "next/link";
import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent, PageSection } from "@/lib/content";
import { InlineText } from "./InlineText";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { AnalyticsTags } from "../site/AnalyticsTags";

type DiscordPageProps = { route: Route; content: PageContent; config: SiteConfig };

function paragraphs(body: string | undefined): string[] {
  if (!body) return [];
  return body
    .split(/\n\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

// Two invite cards, then the honesty note ("neither is confirmed official")
// as a callout — the note is not a third card.
function ServersSection({ section }: { section: PageSection }) {
  const items = section.items ?? [];
  const servers = items.slice(0, 2);
  const notes = items.slice(2);
  return (
    <section className="servers-section" aria-labelledby={`s-${section.id}`}>
      <h2 id={`s-${section.id}`}>{section.title}</h2>
      {paragraphs(section.body).map((text, index) => (
        <p key={index}>
          <InlineText text={text} />
        </p>
      ))}
      <div className="server-cards">
        {servers.map((item) => (
          <article key={item.title} className="server-card">
            <h3 className="term">{item.title}</h3>
            <p className="def-text">
              <InlineText text={item.body} />
            </p>
          </article>
        ))}
      </div>
      {notes.map((item) => (
        <aside key={item.title} className="callout">
          <h3 className="term">{item.title}</h3>
          <p className="def-text">
            <InlineText text={item.body} />
          </p>
        </aside>
      ))}
    </section>
  );
}

export default function DiscordPage({ content, config }: DiscordPageProps) {
  const analyticsTags = (
    config as unknown as { analyticsTags?: { ga4?: string } | null }
  ).analyticsTags;
  const primaryCta = content.ctas.find((cta) => cta.primary);
  const quietCtas = content.ctas.filter((cta) => !cta.primary);
  const [lead, servers, officials, usage] = content.sections;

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

          {lead ? (
            <div className="prose">
              <section aria-labelledby={`s-${lead.id}`}>
                <h2 id={`s-${lead.id}`}>{lead.title}</h2>
                {paragraphs(lead.body).map((text, index) => (
                  <p key={index}>
                    <InlineText text={text} />
                  </p>
                ))}
              </section>
            </div>
          ) : null}

          {servers ? <ServersSection section={servers} /> : null}

          {officials ? (
            <section className="officials-section" aria-labelledby={`s-${officials.id}`}>
              <h2 id={`s-${officials.id}`}>{officials.title}</h2>
              {paragraphs(officials.body).map((text, index) => (
                <p key={index}>
                  <InlineText text={text} />
                </p>
              ))}
              <div className="official-grid">
                {(officials.items ?? []).map((item) => (
                  <article key={item.title} className="official-card">
                    <h3 className="term">{item.title}</h3>
                    <p className="def-text">
                      <InlineText text={item.body} />
                    </p>
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          {usage ? (
            <div className="prose">
              <section aria-labelledby={`s-${usage.id}`}>
                <h2 id={`s-${usage.id}`}>{usage.title}</h2>
                {paragraphs(usage.body).map((text, index) => (
                  <p key={index}>
                    <InlineText text={text} />
                  </p>
                ))}
              </section>
            </div>
          ) : null}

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
