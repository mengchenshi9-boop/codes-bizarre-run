import Link from "next/link";
import { Fragment } from "react";
import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent, PageSection } from "@/lib/content";
import { InlineText } from "./InlineText";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { AnalyticsTags } from "../site/AnalyticsTags";

type AboutPageProps = { route: Route; content: PageContent; config: SiteConfig };

function paragraphs(body: string | undefined): string[] {
  if (!body) return [];
  return body
    .split(/\n\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

// The checking method, drawn as four steps. The labels restate the facts the
// section's own copy states — nothing here that the copy does not say.
const CHECK_FLOW = [
  "Watch three dated sources",
  "Cross-check every claim",
  "Re-check about every three days",
  "Publish status, reward, date and source",
];

function MethodSection({ section }: { section: PageSection }) {
  return (
    <section className="method-section" aria-labelledby={`s-${section.id}`}>
      <h2 id={`s-${section.id}`}>{section.title}</h2>
      {paragraphs(section.body).map((text, index) => (
        <p key={index}>
          <InlineText text={text} />
        </p>
      ))}
      <div className="flow-map">
        {CHECK_FLOW.map((label, index) => (
          <Fragment key={label}>
            {index > 0 ? (
              <svg className="flow-arrow" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 12h14M13 6l6 6-6 6" />
              </svg>
            ) : null}
            <span className="flow-node">{label}</span>
          </Fragment>
        ))}
      </div>
    </section>
  );
}

export default function AboutPage({ content, config }: AboutPageProps) {
  const analyticsTags = (
    config as unknown as { analyticsTags?: { ga4?: string } | null }
  ).analyticsTags;
  const primaryCta = content.ctas.find((cta) => cta.primary);
  const quietCtas = content.ctas.filter((cta) => !cta.primary);
  const [what, method, policy, report] = content.sections;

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

          {what ? (
            <div className="prose">
              <section aria-labelledby={`s-${what.id}`}>
                <h2 id={`s-${what.id}`}>{what.title}</h2>
                {paragraphs(what.body).map((text, index) => (
                  <p key={index}>
                    <InlineText text={text} />
                  </p>
                ))}
              </section>
            </div>
          ) : null}

          {method ? <MethodSection section={method} /> : null}

          {policy ? (
            <aside className="callout policy-callout" aria-labelledby={`s-${policy.id}`}>
              <h2 id={`s-${policy.id}`}>{policy.title}</h2>
              {paragraphs(policy.body).map((text, index) => (
                <p key={index}>
                  <InlineText text={text} />
                </p>
              ))}
            </aside>
          ) : null}

          {report ? (
            <div className="prose">
              <section aria-labelledby={`s-${report.id}`}>
                <h2 id={`s-${report.id}`}>{report.title}</h2>
                {paragraphs(report.body).map((text, index) => (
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
