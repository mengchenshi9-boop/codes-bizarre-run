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
  return (
    <section className="section" id={section.id}>
      <div className="container">
        <div className="how-grid">
          <div>
            <h2>{section.title}</h2>
            <LinkedText text={section.body} />
            <table className="status-table">
              <thead>
                <tr>
                  <th scope="col">Status</th>
                  <th scope="col">What the row shows</th>
                </tr>
              </thead>
              <tbody>
                {section.items?.map((item) => (
                  <tr key={item.title}>
                    <th scope="row">{item.title}</th>
                    <td>
                      <InlineText text={item.body} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <figure className="band">
            <img
              src="/images/a-bizarre-run-game-icon.png"
              alt="The A Bizarre Run game icon as published on Roblox"
              loading="lazy" width={imgDims["/images/a-bizarre-run-game-icon.png"]?.[0]} height={imgDims["/images/a-bizarre-run-game-icon.png"]?.[1]} />
            <figcaption>
              The A Bizarre Run game icon as published on Roblox, retrieved
              November 29, 2026.
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

function DisagreementBlock({ section }: { section: PageSection }) {
  return (
    <section className="section" id={section.id}>
      <div className="container">
        <h2>{section.title}</h2>
        <p>
          <LinkedText text={section.body} />
        </p>
        <table className="status-table">
          <thead>
            <tr>
              <th scope="col">Dated source</th>
              <th scope="col">What it claims</th>
            </tr>
          </thead>
          <tbody>
            {section.items?.map((item) => (
              <tr key={item.title}>
                <th scope="row">{item.title}</th>
                <td>
                  <InlineText text={item.body} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function WatchBlock({ section }: { section: PageSection }) {
  const item = section.items?.[0];
  const image = section.image;
  return (
    <section className="section" id={section.id}>
      <div className="container">
        <div className="watch-grid">
          <div>
            <h2>{section.title}</h2>
            <InlineText text={section.body} />
            {item ? (
              <div className="watch-item">
                <img
                  className="entity-icon"
                  src="/images/a-bizarre-run-gallery-4.png"
                  alt="A hand holding a smartphone with a lit screen in a dark room"
                  loading="lazy"
                />
                <p>
                  <strong>{item.title}</strong> <LinkedText text={item.body} />
                </p>
              </div>
            ) : null}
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
        <dl className="faq">
          {faq.map((qa) => (
            <div className="faq-item" key={qa.question}>
              <dt>{qa.question}</dt>
              <dd>
                <LinkedText text={qa.answer} />
              </dd>
            </div>
          ))}
        </dl>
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
                <div className="board-note">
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
            return <WatchBlock key={section.id} section={section} />;
          }
          return (
            <FaqBlock key={section.id} section={section} faq={content.faq ?? []} />
          );
        })}
        <section className="section" id="back-to-board">
          <div className="container">
            <div className="closing-inner">
              <div className="closing-copy">
                <p>{ui.closingLine}</p>
                <a className="btn-primary" href="#tool">
                  {ui.closingCta}
                </a>
              </div>
              <figure className="closing-photo band">
                <img
                  src="/images/a-bizarre-run-gallery-6.png"
                  alt="A flat desert landscape in A Bizarre Run stretching to distant mountains under an orange evening sky"
                  loading="lazy"
                  width={imgDims["/images/a-bizarre-run-gallery-6.png"]?.[0]}
                  height={imgDims["/images/a-bizarre-run-gallery-6.png"]?.[1]}
                />
                <figcaption>
                  A Bizarre Run world scene as published on Roblox, retrieved
                  November 29, 2026.
                </figcaption>
              </figure>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
