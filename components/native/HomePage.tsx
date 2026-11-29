import Link from "next/link";
import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent, PageSection } from "@/lib/content";
import { uiStringsFor } from "@/lib/ui-strings";
import { CodeBoard, type BoardTable } from "./CodeBoard";
import { InlineText } from "./InlineText";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { AnalyticsTags } from "../site/AnalyticsTags";

type HomePageProps = { route: Route; content: PageContent; config: SiteConfig };

const STRIP_IMAGES = [
  {
    src: "/images/a-bizarre-run-gallery-1.png",
    alt: "A jockey rides a racehorse out of the starting gate on a dirt track.",
  },
  {
    src: "/images/a-bizarre-run-gallery-2.png",
    alt: "A saddled brown horse stands beside a white fence.",
  },
  {
    src: "/images/a-bizarre-run-gallery-3.png",
    alt: "A person stands on a rock beside a dirt road as a dust cloud drifts across the mountains.",
  },
  {
    src: "/images/a-bizarre-run-gallery-5.png",
    alt: "Horse legs and hooves kick up dirt on the track.",
  },
  {
    src: "/images/a-bizarre-run-gallery-6.png",
    alt: "A flat desert landscape stretches to mountains under an orange sky at last light.",
  },
  {
    src: "/images/a-bizarre-run-track.png",
    alt: "Horses and jockeys race close to the rail on a dirt track, dust behind them.",
  },
];

function paragraphs(body: string | undefined): string[] {
  if (!body) return [];
  return body
    .split(/\n\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function definitionRows(section: PageSection) {
  const items = section.items ?? [];
  if (items.length === 0) return null;
  const toneFor = (title: string) => {
    const key = title.trim().toLowerCase();
    return key === "working" || key === "expired" || key === "unconfirmed"
      ? key
      : null;
  };
  return (
    <dl className="defs-list">
      {items.map((item) => {
        const tone = toneFor(item.title);
        return (
          <div className="def-row" key={item.title}>
            <dt>
              {tone ? (
                <span className={`checkpoint checkpoint--${tone}`} aria-hidden="true" />
              ) : null}
              {item.title}
            </dt>
            <dd>
              <InlineText text={item.body} />
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

export default function HomePage({ route, content, config }: HomePageProps) {
  const ui = uiStringsFor(config.language);
  const boardSection = content.sections.find((section) => section.table);
  const restSections = content.sections.filter(
    (section) => section.id !== boardSection?.id,
  );
  const analyticsTags = (
    config as unknown as { analyticsTags?: { ga4?: string } | null }
  ).analyticsTags;

  return (
    <>
      <SiteHeader config={config} />
      <main id="main">
        <section className="stage">
          <div className="container">
            <div className="stage-grid">
            <div className="stage-copy">
              <h1>{content.h1}</h1>
              <p className="lede">
                <InlineText text={content.heroText} />
              </p>
            </div>
            <figure className="stage-photo">
              <img
                src="/images/a-bizarre-run-gallery-4.png"
                alt="A hand holds a smartphone with a lit screen in a dark room."
                width={760}
                height={570}
              />
            </figure>
            </div>
          </div>
        </section>

        {boardSection?.table ? (
          <section className="board-zone container" id={boardSection?.id ?? "codes"}>
            <CodeBoard
              table={boardSection.table as unknown as BoardTable}
              ui={ui}
              contactHref="/contact/"
              whyHref="/why-codes-not-working/"
              updatesHref="/updates/"
              discordHref="/discord/"
            />
            {paragraphs(boardSection.body).map((text, index) => (
              <p className="board-after" key={index}>
                <InlineText text={text} />
              </p>
            ))}
            <div className="cta-row cta-row--quiet">
              <Link href="/redeem/">{ui.jumpRedeem}</Link>
              <Link href="/why-codes-not-working/">{ui.jumpWhy}</Link>
              <Link href="/updates/">{ui.jumpUpdates}</Link>
              {(content.ctas ?? [])
                .filter((cta) => !cta.primary)
                .map((cta) => (
                  <Link key={cta.href} href={cta.href}>
                    {cta.label}
                  </Link>
                ))}
            </div>
          </section>
        ) : null}

        <section className="band field-strip" aria-label="The race-world stills">
          <div className="strip-track">
            {STRIP_IMAGES.map((image) => (
              <figure className="strip-frame" key={image.src}>
                <img src={image.src} alt={image.alt} loading="lazy" width={1200} height={800} />
              </figure>
            ))}
          </div>
          <p className="strip-caption container">{ui.galleryCaption}</p>
        </section>

        {restSections.map((section) => {
          if (section.id === "how-we-decide") {
            return (
              <section
                className="container page-section how-decide"
                id={section.id}
                key={section.id}
              >
                <h2>{section.title}</h2>
                {paragraphs(section.body).map((text, index) => (
                  <p className="section-lead" key={index}>
                    <InlineText text={text} />
                  </p>
                ))}
                {definitionRows(section)}
              </section>
            );
          }
          if (section.id === "when-sources-disagree") {
            const items = section.items ?? [];
            return (
              <section
                className="page-section conflict"
                id={section.id}
                key={section.id}
              >
                <div className="container">
                  <h2>{section.title}</h2>
                  {paragraphs(section.body).map((text, index) => (
                    <p className="section-lead" key={index}>
                      <InlineText text={text} />
                    </p>
                  ))}
                  {items.length ? (
                    <figure className="conflict-figure">
                      <div className="ledger-stack">
                        {items.map((item) => (
                          <div className="ledger-row" key={item.title}>
                            <div className="ledger-who">{item.title}</div>
                            <p className="ledger-claim">
                              <InlineText text={item.body} />
                            </p>
                          </div>
                        ))}
                      </div>
                      <figcaption>{ui.conflictCaption}</figcaption>
                    </figure>
                  ) : null}
                </div>
              </section>
            );
          }
          if (section.id === "next-code-watch") {
            return (
              <section
                className="container page-section watch-section"
                id={section.id}
                key={section.id}
              >
                <div className="watch-grid">
                  <div className="watch-copy">
                    <h2>{section.title}</h2>
                    {paragraphs(section.body).map((text, index) => (
                      <p key={index}>
                        <InlineText text={text} />
                      </p>
                    ))}
                    <div className="jump-links">
                      <Link href="/updates/">{ui.watchUpdatesLink}</Link>
                      <Link href="/discord/">{ui.watchDiscordLink}</Link>
                    </div>
                  </div>
                  <figure className="watch-media">
                    <img
                      src="/images/a-bizarre-run-masthead.png"
                      alt="A phone screen glows with a chat interface in a dark room."
                      loading="lazy"
                      width={640}
                      height={420}
                    />
                    <figcaption>{ui.watchCaption}</figcaption>
                  </figure>
                </div>
              </section>
            );
          }
          if (section.id === "faq-section") {
          return (
            <section className="container page-section faq-section" id={section.id} key={section.id}>
              <h2>{section.title}</h2>
              <div className="faq-list">
                {(content.faq ?? []).map((entry) => (
                  <details key={entry.question}>
                    <summary>{entry.question}</summary>
                    <p>
                      <InlineText text={entry.answer} />
                    </p>
                  </details>
                ))}
              </div>
            </section>
          );
        }
          return (
            <section
              className="container page-section"
              id={section.id}
              key={section.id}
            >
              <h2>{section.title}</h2>
              {paragraphs(section.body).map((text, index) => (
                <p key={index}>
                  <InlineText text={text} />
                </p>
              ))}
              {definitionRows(section)}
            </section>
          );
        })}
      </main>
      <SiteFooter config={config} />
      <AnalyticsTags tags={analyticsTags} />
    </>
  );
}
