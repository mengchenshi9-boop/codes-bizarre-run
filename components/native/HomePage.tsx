import Link from "next/link";
import { imgDims } from "@/lib/image-dims";
import { CodeBoard } from "@/components/native/CodeBoard";
import { InlineText } from "@/components/native/InlineText";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import type { PageSection } from "@/lib/content";
import type { PageProps } from "@/components/native/page-parts";

const LINK_HINTS: [RegExp, string][] = [
  [/rewards page/, "/items/"],
  [/contact form/, "/contact/"],
  [/why-codes-not-working page/, "/why-codes-not-working/"],
  [/Discord page/, "/discord/"],
  [/update log/i, "/updates/"],
  [/redeem steps page/, "/redeem/"],
  [/about page/, "/about/"],
];

/** The approved copy carries plain sentences; the design draws the links
 *  these phrases name, so the build realizes them here. */
function LinkedText({ text }: { text: string }) {
  if (text.includes("](")) return <InlineText text={text} />;
  for (const [pattern, href] of LINK_HINTS) {
    const match = pattern.exec(text);
    if (match) {
      const at = text.indexOf(match[0]);
      return (
        <>
          {text.slice(0, at)}
          <Link href={href}>{match[0]}</Link>
          {text.slice(at + match[0].length)}
        </>
      );
    }
  }
  return <>{text}</>;
}

function HowBlock({ section }: { section: PageSection }) {
  const dot = (title: string) => {
    const t = title.toLowerCase();
    if (t.includes("expired")) return "expired";
    if (t.includes("unconfirmed")) return "unconfirmed";
    return "working";
  };
  return (
    <section className="section" id={section.id}>
      <div className="container">
        <div className="how-grid">
          <div>
            <h2>{section.title}</h2>
            <p>
              <LinkedText text={section.body} />
            </p>
            <dl className="defs-list">
              {section.items?.map((item) => (
                <div className="def-row" key={item.title}>
                  <dt>
                    <span
                      className={`checkpoint checkpoint--${dot(item.title)}`}
                      aria-hidden="true"
                    />
                    {item.title}
                  </dt>
                  <dd>
                    <InlineText text={item.body} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <figure className="band">
            <img
              src="/images/a-bizarre-run-game-icon.png"
              alt="The A Bizarre Run game icon as published on Roblox"
              loading="lazy" width={imgDims["/images/a-bizarre-run-game-icon.png"]?.[0]} height={imgDims["/images/a-bizarre-run-game-icon.png"]?.[1]} />
            <figcaption>
              The A Bizarre Run game icon —{" "}
              <a href="https://www.roblox.com/games/108055619068945/A-Bizarre-Run">
                Roblox
              </a>
              , retrieved November 29, 2026.
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

function DisagreementBlock({ section }: { section: PageSection }) {
  return (
    <section className="section conflict" id={section.id}>
      <div className="container">
        <h2>{section.title}</h2>
        <p>
          <LinkedText text={section.body} />
        </p>
        <div className="conflict-grid">
          <div className="ledger-stack">
            {section.items?.map((item) => (
              <div className="ledger-row" key={item.title}>
                <p className="ledger-who">{item.title}</p>
                {item.body.includes("Pocket Tactics retired") ? (
                  <p className="ledger-claim">
                    <InlineText text={item.body} />
                  </p>
                ) : (
                  <p className="ledger-claim-alt">
                    <InlineText text={item.body} />
                  </p>
                )}
              </div>
            ))}
          </div>
          <figure className="conflict-figure band">
            <img
              src="/images/a-bizarre-run-thumbnail-2.png"
              alt="High-angle view of a tiled A Bizarre Run stage maze with green, red and blue floor patterns"
              loading="lazy"
              width={imgDims["/images/a-bizarre-run-thumbnail-2.png"]?.[0]}
              height={imgDims["/images/a-bizarre-run-thumbnail-2.png"]?.[1]}
            />
          </figure>
        </div>
      </div>
    </section>
  );
}

function WatchBlock({
  section,
  ui,
}: {
  section: PageSection;
  ui: ReturnType<typeof uiStringsFor>;
}) {
  const item = section.items?.[0];
  const image = section.image;
  return (
    <section className="section" id={section.id}>
      <div className="container">
        <div className="watch-grid">
          <div className="watch-copy">
            <h2>{section.title}</h2>
            <p>
              <InlineText text={section.body} />
            </p>
            {item ? (
              <div className="watch-item">
                <img
                  className="entity-icon"
                  src="/images/a-bizarre-run-gallery-4.png"
                  alt="A hand holding a smartphone with a lit screen in a dark room"
                  loading="lazy"
                  width={imgDims["/images/a-bizarre-run-gallery-4.png"]?.[0]}
                  height={imgDims["/images/a-bizarre-run-gallery-4.png"]?.[1]}
                />
                <p>
                  <strong>{item.title}</strong> <LinkedText text={item.body} />
                </p>
              </div>
            ) : null}
            <div className="jump-links">
              <Link href="/updates/">{ui.watchUpdatesLink}</Link>
              <Link href="/discord/">{ui.watchDiscordLink}</Link>
            </div>
          </div>
          <figure className="band">
            {image ? (
              <>
                <img src={image.src} alt={image.alt ?? ""} loading="lazy" />
                {image.credit ? (
                  <figcaption>
                    {image.sourceUrl ? (
                      <a href={image.sourceUrl}>{image.credit}</a>
                    ) : (
                      image.credit
                    )}
                  </figcaption>
                ) : null}
              </>
            ) : (
              <img
                src="/images/a-bizarre-run-gallery-5.png"
                alt="Horse legs and hooves kicking up dirt on a race track"
                loading="lazy"
                width={imgDims["/images/a-bizarre-run-gallery-5.png"]?.[0]}
                height={imgDims["/images/a-bizarre-run-gallery-5.png"]?.[1]}
              />
            )}
          </figure>
        </div>
      </div>
    </section>
  );
}

function FaqBlock({
  section,
  faq,
}: {
  section: PageSection;
  faq: { question: string; answer: string }[];
}) {
  return (
    <section className="section" id={section.id}>
      <div className="container">
        <h2>{section.title}</h2>
        <div className="faq-list">
          {faq.map((qa) => (
            <details key={qa.question}>
              <summary>{qa.question}</summary>
              <p>
                <LinkedText text={qa.answer} />
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Home: the codes table is the first screen — title and one lede above the
 *  board, the photo in the stage band's right half (hidden under 900px), and
 *  the status/method/faq sections below in the copy's order. */
export function HomePage({ route, content, config }: PageProps) {
  const ui = uiStringsFor(config.language);
  const boardSection = content.sections.find((section) => section.table);
  const below = content.sections.filter((section) => !section.table);
  const quietCtas = (content.ctas ?? []).slice(1);
  const boardRows = boardSection?.table?.rows ?? [];
  const counts = {
    working: boardRows.filter((row) => row.status === "working").length,
    expired: boardRows.filter((row) => row.status === "expired").length,
    unconfirmed: boardRows.filter(
      (row) => row.status !== "working" && row.status !== "expired",
    ).length,
  };
  return (
    <>
      <a className="skip-link" href="#main">{ui.skipLabel}</a>
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main">
        <section className="stage" id="working-codes">
          <div className="container">
            <div className="stage-grid">
              <div>
                <h1>{content.h1}</h1>
                <p className="lede"><InlineText text={content.heroText} /></p>
              </div>
              <figure className="stage-photo">
                <img
                  src="/images/a-bizarre-run-masthead.png"
                  alt="Hands holding a smartphone in a dark room, its glowing screen lighting them"
                  width={imgDims["/images/a-bizarre-run-masthead.png"]?.[0]}
                  height={imgDims["/images/a-bizarre-run-masthead.png"]?.[1]}
                />
              </figure>
            </div>
            {boardSection?.table ? (
              <>
                <CodeBoard
                  table={{
                    caption: boardSection.table.caption ?? "",
                    columns: boardSection.table.columns ?? [],
                    lastCheckedAt: boardSection.table.lastCheckedAt ?? "",
                    rows: boardSection.table.rows.map((row) => ({
                      cells: row.cells,
                      status: row.status ?? "unconfirmed",
                      recordKey: row.recordKey ?? "",
                      observedAt: row.observedAt ?? "",
                      sourceUrl: row.sourceUrl ?? "",
                      evidenceRefs: row.evidenceRefs ?? [],
                    })),
                  }}
                  ui={ui}
                  contactHref="/contact/"
                  whyHref="/why-codes-not-working/"
                  updatesHref="/updates/"
                  discordHref="/discord/"
                />
                <aside className="redeem-conditions" aria-labelledby="redeem-conditions-h">
                  <h2 id="redeem-conditions-h">Before you redeem a code</h2>
                  <ul>
                    <li>Finish the tutorial first — the steps below assume the main lobby.</li>
                    <li>Race three matches to unlock stage 2, which Stand Arrow codes need.</li>
                    <li>Scroll down in the lobby: the Codes button sits below the fold.</li>
                  </ul>
                  <Link href="/redeem/">Full redeem steps</Link>
                </aside>
                <div className="board-note">
                  <div className="board-note-copy">
                    <h2>{boardSection.title}</h2>
                    <p>
                      <LinkedText text={boardSection.body} />
                    </p>
                    {quietCtas.length > 0 ? (
                      <div className="cta-row">
                        {quietCtas.map((cta) => (
                          <Link key={cta.href} href={cta.href}>
                            {cta.label}
                          </Link>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  <figure className="band board-note-figure">
                    <img
                      src="/images/a-bizarre-run-gallery-6.png"
                      alt="A flat desert landscape in A Bizarre Run stretching to distant mountains under an orange evening sky"
                      loading="lazy"
                      width={imgDims["/images/a-bizarre-run-gallery-6.png"]?.[0]}
                      height={imgDims["/images/a-bizarre-run-gallery-6.png"]?.[1]}
                    />
                  </figure>
                </div>
              </>
            ) : null}
          </div>
        </section>
        {below.map((section) => {
          if (section.id === "how-we-decide") {
            return <HowBlock key={section.id} section={section} />;
          }
          if (section.id === "when-sources-disagree") {
            return <DisagreementBlock key={section.id} section={section} />;
          }
          if (section.id === "next-code-watch") {
            return (
              <WatchBlock key={section.id} section={section} ui={ui} />
            );
          }
          return (
            <FaqBlock key={section.id} section={section} faq={content.faq ?? []} />
          );
        })}
        <section className="section" id="back-to-board">
          <div className="container">
            <div className="closing-copy">
              <p>{ui.closingLine}</p>
              <a className="btn-primary" href="#working-codes">
                {ui.closingCta}
              </a>
            </div>
            {boardSection?.table ? (
              <figure className="board-legend">
                <ul>
                  <li>
                    <span className="checkpoint checkpoint--working" aria-hidden="true" />
                    <strong>{counts.working}</strong> {ui.statusWorking.toLowerCase()}
                  </li>
                  <li>
                    <span className="checkpoint checkpoint--expired" aria-hidden="true" />
                    <strong>{counts.expired}</strong> {ui.statusExpired.toLowerCase()}
                  </li>
                  <li>
                    <span className="checkpoint checkpoint--unconfirmed" aria-hidden="true" />
                    <strong>{counts.unconfirmed}</strong> {ui.statusUnconfirmed.toLowerCase()}
                  </li>
                </ul>
                <figcaption>{ui.boardLegendCaption}</figcaption>
              </figure>
            ) : null}
          </div>
        </section>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
