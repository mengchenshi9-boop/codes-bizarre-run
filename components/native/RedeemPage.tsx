import Link from "next/link";
import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent, PageSection } from "@/lib/content";
import { InlineText } from "./InlineText";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { AnalyticsTags } from "../site/AnalyticsTags";

type RedeemPageProps = { route: Route; content: PageContent; config: SiteConfig };

function paragraphs(body: string | undefined): string[] {
  if (!body) return [];
  return body
    .split(/\n\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

// The prerequisites come before step 1 and render as one plain panel of
// ticked rows — not a card grid. The steps rail sits beside the lobby
// diagram, which is drawn from the interface labels the guides describe;
// the caption says plainly that it is not a screenshot.
function PrepSection({ section }: { section: PageSection }) {
  return (
    <section className="prep-panel" aria-labelledby={`s-${section.id}`}>
      <h2 id={`s-${section.id}`}>{section.title}</h2>
      {paragraphs(section.body).map((text, index) => (
        <p key={index}>
          <InlineText text={text} />
        </p>
      ))}
      <ul className="prep-list">
        {(section.items ?? []).map((item) => (
          <li key={item.title}>
            <svg className="prep-tick" viewBox="0 0 20 20" aria-hidden="true">
              <rect fill="none" stroke="currentColor" strokeWidth="2" x="2" y="2" width="16" height="16" rx="5" />
              <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M6 10.5l3 3 5.5-6.5" />
            </svg>
            <span className="prep-term">{item.title}</span>
            <span className="prep-def">
              <InlineText text={item.body} />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function LobbyDiagram() {
  return (
    <figure className="diagram-panel">
      <svg
        viewBox="0 0 380 236"
        role="img"
        aria-label="Diagram of the game lobby: the bottom rail with Shop, Codes and Settings buttons, and the Enter Code box that opens above the Codes button"
      >
        <rect
          x="46" y="14" width="288" height="80" rx="10"
          fill="var(--surface-2)" stroke="var(--edge)" strokeWidth="2"
        />
        <text x="66" y="38" fontSize="13" fill="var(--text)" fillOpacity="0.85">
          Enter Code
        </text>
        <rect
          x="66" y="50" width="176" height="30" rx="6"
          fill="var(--background)" stroke="var(--edge)" strokeWidth="1.5"
        />
        <text x="78" y="70" fontSize="12" fill="var(--text)" fillOpacity="0.55">
          paste a code here
        </text>
        <rect
          x="254" y="50" width="62" height="30" rx="6"
          fill="var(--surface-2)" stroke="var(--edge)" strokeWidth="1.5"
        />
        <text x="285" y="70" fontSize="12" textAnchor="middle" fill="var(--text)">
          Redeem
        </text>
        <path
          d="M193 148 L193 102"
          stroke="var(--edge)" strokeWidth="2" strokeDasharray="4 4" fill="none"
        />
        <path
          d="M187 110 L193 100 L199 110"
          stroke="var(--edge)" strokeWidth="2" fill="none"
        />
        <rect
          x="20" y="150" width="340" height="54" rx="12"
          fill="var(--surface)" stroke="var(--edge)" strokeWidth="2"
        />
        <rect
          x="70" y="161" width="70" height="32" rx="8"
          fill="var(--surface-2)" stroke="var(--edge)" strokeWidth="1.5"
        />
        <text x="105" y="182" fontSize="13" textAnchor="middle" fill="var(--text)">
          Shop
        </text>
        <rect x="155" y="161" width="76" height="32" rx="8" fill="var(--accent)" />
        <text
          x="193" y="182" fontSize="13" fontWeight="700"
          textAnchor="middle" fill="var(--accent-ink)"
        >
          Codes
        </text>
        <rect
          x="246" y="161" width="80" height="32" rx="8"
          fill="var(--surface-2)" stroke="var(--edge)" strokeWidth="1.5"
        />
        <text x="286" y="182" fontSize="13" textAnchor="middle" fill="var(--text)">
          Settings
        </text>
      </svg>
      <figcaption>
        The lobby rail and the entry box, drawn from the interface labels the
        guides describe — not a screenshot.
      </figcaption>
    </figure>
  );
}

function StepsSection({ section }: { section: PageSection }) {
  return (
    <section className="redeem-section" aria-labelledby={`s-${section.id}`}>
      <h2 id={`s-${section.id}`}>{section.title}</h2>
      <div className="redeem-grid">
        <ol className="steps">
          {(section.steps ?? []).map((step, index) => (
            <li key={step.title}>
              <span className="step-num" aria-hidden="true">
                {index + 1}
              </span>
              <div>
                <h3 className="term">{step.title}</h3>
                <p className="def-text">
                  <InlineText text={step.body} />
                </p>
              </div>
            </li>
          ))}
        </ol>
        <LobbyDiagram />
      </div>
    </section>
  );
}

export default function RedeemPage({ content, config }: RedeemPageProps) {
  const analyticsTags = (
    config as unknown as { analyticsTags?: { ga4?: string } | null }
  ).analyticsTags;
  const primaryCta = content.ctas.find((cta) => cta.primary);
  const quietCtas = content.ctas.filter((cta) => !cta.primary);
  const [prep, stepsSection, ...rest] = content.sections;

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

          {prep ? <PrepSection section={prep} /> : null}
          {stepsSection ? <StepsSection section={stepsSection} /> : null}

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
