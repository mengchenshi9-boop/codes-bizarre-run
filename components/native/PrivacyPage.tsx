import Link from "next/link";
import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent } from "@/lib/content";
import { InlineText } from "./InlineText";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { AnalyticsTags } from "../site/AnalyticsTags";

type PrivacyPageProps = { route: Route; content: PageContent; config: SiteConfig };

function paragraphs(body: string | undefined): string[] {
  if (!body) return [];
  return body
    .split(/\n\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

// The privacy page: a legal document read top to bottom on one measure. A
// wrapped chip-row table of contents sits under the hero; the sections follow
// in the copy's order, each on the same 72ch reading column.
export default function PrivacyPage({ content, config }: PrivacyPageProps) {
  const analyticsTags = (
    config as unknown as { analyticsTags?: { ga4?: string } | null }
  ).analyticsTags;
  const quietCtas = content.ctas.filter((cta) => !cta.primary);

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
            <p className="page-updated">
              Last updated <time dateTime="2026-11-29">November 29, 2026</time>
            </p>
          </header>

          <nav className="toc-list" aria-label="On this page">
            {content.sections.map((section) => (
              <a key={section.id} href={`#${section.id}`}>
                {section.title}
              </a>
            ))}
          </nav>

          <div className="prose">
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
