import Link from "next/link";
import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent } from "@/lib/content";
import { InlineText } from "./InlineText";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { AnalyticsTags } from "../site/AnalyticsTags";

type TermsPageProps = { route: Route; content: PageContent; config: SiteConfig };

function paragraphs(body: string | undefined): string[] {
  if (!body) return [];
  return body
    .split(/\n\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

// The terms page: the same legal measure as the privacy page but its own
// skeleton — a left rail table of contents beside the running text on
// desktop, collapsing above the text on a phone. Sections render in the
// copy's order.
export default function TermsPage({ content, config }: TermsPageProps) {
  const analyticsTags = (
    config as unknown as { analyticsTags?: { ga4?: string } | null }
  ).analyticsTags;
  const quietCtas = content.ctas.filter((cta) => !cta.primary);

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
            <p className="page-updated">
              Last updated <time dateTime="2026-11-29">November 29, 2026</time>
            </p>
          </header>

          <div className="legal-grid">
            <nav className="legal-toc" aria-label="On this page">
              {content.sections.map((section) => (
                <a key={section.id} href={`#${section.id}`}>
                  {section.title}
                </a>
              ))}
            </nav>
            <div className="prose legal-prose">
              {content.sections.map((section) => (
                <section key={section.id} aria-labelledby={section.id}>
                  <h2 id={section.id}>{section.title}</h2>
                  {paragraphs(section.body).map((text, index) => (
                    <p key={index}>
                      <InlineText text={text} />
                    </p>
                  ))}
                </section>
              ))}
            </div>
          </div>

          {quietCtas.length ? (
            <div className="cta-row cta-row--quiet">
              {quietCtas.map((cta) => (
                <Link key={cta.href} href={cta.href}>
                  {cta.label}
                </Link>
              ))}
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
