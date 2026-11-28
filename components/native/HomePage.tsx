import type { ReactNode } from "react";
import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent } from "@/lib/content";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import { CodeWorkbench, type CodeRow, type CodeSource } from "./CodeWorkbench";
import RichText from "./RichText";
import CtaRow, { type Cta } from "./CtaRow";

type Props = { route: Route; content: PageContent; config: SiteConfig };

type Img = { src: string; alt?: string; credit?: string; sourceUrl?: string; caption?: string };
type Item = { title: string; body?: string };
type Step = { title: string; body?: string };
type RawSource = { name?: string; url?: string; claim?: string; date?: string };
type RawRow = {
  code?: string;
  reward?: string;
  listed?: string;
  status?: string;
  tested?: boolean;
  observedAt?: string;
  sources?: RawSource[];
};

/**
 * The decided baseline the frozen plan stamped on this table: 7 working ·
 * 9 expired · 1 unconfirmed, one status per code. The shipped row objects
 * still carry the pre-freeze status words (content is frozen to this patch),
 * so the workbench aligns each row to its decided status here — in one place
 * — and the stamp, the toolbar count and "copy all" all derive from the rows.
 */
const DECIDED_STATUS: Record<string, "working" | "expired" | "unconfirmed"> = {
  "100KINTERESTED": "working",
  "350KLIKES": "working",
  "QOLUPD": "working",
  "10MINDELAY": "working",
  "SUPPLYPACKAGE": "working",
  "SHUTDOWNSORRY2": "working",
  "STAGE3FIX": "working",
  "300KLIKES": "expired",
  "250KLIKES": "expired",
  "SHUTDOWNSORRY": "expired",
  "SCARYMONSTERS": "expired",
  "WIRED": "expired",
  "200KLIKES": "expired",
  "150KLIKES": "expired",
  "D4C": "expired",
  "RELEASE": "expired",
  "100KLIKES": "unconfirmed",
};
type Table = { columns?: unknown; rows?: RawRow[]; lastCheckedAt?: string };
type Section = {
  id: string;
  title?: string;
  body?: string;
  items?: Item[];
  steps?: Step[];
  image?: Img;
  table?: Table;
};
type HomeContent = {
  h1?: string;
  heroText?: string;
  hero?: Img;
  ctas?: Cta[];
  sections?: Section[];
  faq?: { question: string; answer: string }[];
};

const weatherBand = "/images/derived/a-bizarre-run-dust-band.w1440.webp";

const fallbackHero: Img = {
  src: "/images/derived/a-bizarre-run-masthead.w960.webp",
  alt: "A player's phone lit up in the dark — the moment a code is looked up and typed into the game.",
  credit: "Photo via Pexels",
};

/** "2026-11-27" → "27 Nov 2026", pinned to UTC so the server and the page agree. */
function formatDate(iso?: string): string {
  if (!iso) return "";
  const date = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

function SectionHeading({ id, title }: { id: string; title?: string }) {
  if (!title) return null;
  return (
    <h2 className="h2" id={`${id}-title`}>
      {title}
    </h2>
  );
}

function SectionNote({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <p className="section-note">
      <RichText text={text} />
    </p>
  );
}

/** QA (8): the long source paragraph and the cause cards scan as short labeled
    blocks — one of the approved copy's own sentences per row, never rewritten. */
function claimRows(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+(?=(?:[A-Z]|\[))/)
    .map((row) => row.trim())
    .filter(Boolean);
}

function ClaimRows({ text }: { text?: string }) {
  if (!text) return null;
  const rows = claimRows(text);
  if (rows.length <= 1) {
    return (
      <p>
        <RichText text={text} />
      </p>
    );
  }
  return (
    <>
      {rows.map((row, i) => (
        <p className="claim-row" key={i}>
          <RichText text={row} />
        </p>
      ))}
    </>
  );
}

/** WebP primary with the original PNG as the fallback, for the pictures the
    build cuts in both formats (public/images/derived/, scripts/optimize-images.mjs). */
const IMAGE_WEBP_FALLBACKS: Record<string, { webp: string; png: string }> = {
  "/images/a-bizarre-run-thumbnail-1.png": {
    webp: "/images/derived/a-bizarre-run-thumbnail-1.w960.webp",
    png: "/images/a-bizarre-run-thumbnail-1.png",
  },
  "/images/derived/a-bizarre-run-thumbnail-1.w960.webp": {
    webp: "/images/derived/a-bizarre-run-thumbnail-1.w960.webp",
    png: "/images/a-bizarre-run-thumbnail-1.png",
  },
  "/images/derived/a-bizarre-run-thumbnail-2.w960.webp": {
    webp: "/images/derived/a-bizarre-run-thumbnail-2.w960.webp",
    png: "/images/a-bizarre-run-thumbnail-2.png",
  },
};

/** A photo from the approved copy with its caption and its credit link.
    `priority` marks the first-screen thumbnail: eager, fetchPriority high. */
function CreditedFigure({ image, photoClass, priority }: { image?: Img; photoClass?: string; priority?: boolean }) {
  if (!image?.src) return null;
  const pair = IMAGE_WEBP_FALLBACKS[image.src];
  const img = (
    <img
      className={photoClass}
      src={pair ? pair.png : image.src}
      alt={image.alt ?? ""}
      width={960}
      height={640}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
    />
  );
  return (
    <figure className={priority ? "figure hero-figure" : "figure"}>
      {pair ? (
        <picture>
          <source type="image/webp" srcSet={pair.webp} />
          {img}
        </picture>
      ) : (
        img
      )}
      {image.caption ? (
        <figcaption>
          {image.caption}
          {image.sourceUrl ? (
            <>
              {" — "}
              <a href={image.sourceUrl} target="_blank" rel="noopener noreferrer">
                {image.credit || "Source"}
              </a>
            </>
          ) : null}
        </figcaption>
      ) : null}
    </figure>
  );
}

/**
 * The desert stage map the design draws in code: a dashed gold track from the
 * start gate past the three race stages to the Codes gate, dune contours
 * behind it.
 */
function StageMap() {
  return (
    <figure className="figure media stage-map">
      <svg
        viewBox="0 0 480 360"
        role="img"
        aria-label="A drawn map of the game's desert stage: a dashed track runs from the start gate past three race stages to the Codes gate."
      >
        <rect width="480" height="360" rx="14" fill="var(--surface-2)" />
        <g fill="none" stroke="var(--edge)" strokeWidth="1.5" opacity="0.55">
          <path d="M18 296 C 90 266, 150 316, 232 292 S 382 256, 462 282" />
          <path d="M6 340 C 86 314, 176 354, 266 330 S 404 300, 474 324" />
          <path d="M34 66 C 108 44, 178 84, 268 64 S 398 32, 470 56" />
          <path d="M64 110 C 134 94, 204 124, 294 106" />
        </g>
        <path
          d="M58 312 C 58 252, 126 254, 156 214 S 148 138, 216 128 S 326 156, 346 116 S 330 70, 392 62"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray="11 9"
        />
        <g fontFamily="var(--font-mono)" fontWeight="700">
          <circle cx="58" cy="312" r="15" fill="var(--surface-2)" stroke="var(--accent)" strokeWidth="2.5" />
          <text x="58" y="317" textAnchor="middle" fontSize="14" fill="var(--accent)">
            S
          </text>
          <text x="24" y="347" fontSize="13" fill="var(--muted)">
            START
          </text>
          <circle cx="156" cy="214" r="12" fill="var(--surface-2)" stroke="var(--edge)" strokeWidth="2" />
          <text x="156" y="219" textAnchor="middle" fontSize="13" fill="var(--text)">
            1
          </text>
          <circle cx="216" cy="128" r="12" fill="var(--surface-2)" stroke="var(--edge)" strokeWidth="2" />
          <text x="216" y="133" textAnchor="middle" fontSize="13" fill="var(--text)">
            2
          </text>
          <circle cx="346" cy="116" r="12" fill="var(--surface-2)" stroke="var(--edge)" strokeWidth="2" />
          <text x="346" y="121" textAnchor="middle" fontSize="13" fill="var(--text)">
            3
          </text>
          <rect x="366" y="34" width="92" height="32" rx="7" fill="var(--accent)" />
          <text
            x="412"
            y="55"
            textAnchor="middle"
            fontSize="14"
            fill="var(--accent-ink)"
            style={{ color: "var(--accent-ink)" }}
          >
            CODES
          </text>
        </g>
      </svg>
      <figcaption>
        The desert stage map, drawn from the game's own description: the tutorial, three races to
        stage two, then the Codes button — the gates the steps above clear one by one.
      </figcaption>
    </figure>
  );
}

export default function HomePage({ content, config }: Props) {
  const c = content as unknown as HomeContent;
  const ui = uiStringsFor(undefined);

  const sections = c.sections ?? [];
  const tableSection = sections.find((section) => section.table?.rows?.length);
  const rawRows = tableSection?.table?.rows ?? [];
  const lastCheckedAt = tableSection?.table?.lastCheckedAt ?? "2026-11-27";
  const rows: CodeRow[] = rawRows.map((row) => {
    const code = row.code ?? "";
    const checkedIso = row.observedAt ?? lastCheckedAt;
    const checked = formatDate(checkedIso);
    const status =
      DECIDED_STATUS[code] ??
      (row.status === "working" || row.status === "expired" ? row.status : "unconfirmed");
    const sources: CodeSource[] = (row.sources ?? []).map((source) => ({
      name: source.name ?? "",
      url: source.url ?? "",
      claim: source.claim ?? "",
      date: formatDate(source.date),
      dateIso: source.date,
    }));
    const conclusion = row.tested
      ? `${ui.testedLabel} · ${checked}`
      : `${
          status === "working"
            ? ui.statusWorking
            : status === "expired"
              ? ui.statusExpired
              : ui.statusUnconfirmed
        } · ${checked}`;
    return {
      code,
      reward: row.reward ?? "",
      listed: row.listed ?? "",
      checked,
      checkedIso,
      sources,
      conclusion,
      status,
      tested: row.tested === true,
    };
  });
  const working = rows.filter((row) => row.status === "working").length;
  const expired = rows.filter((row) => row.status === "expired").length;
  const unconfirmed = rows.length - working - expired;
  const stampDate = formatDate(lastCheckedAt);

  const heroImage: Img = c.hero ?? fallbackHero;

  const blocks: ReactNode[] = [];
  let index = 0;
  while (index < sections.length) {
    const section = sections[index];
    if (!section) {
      index += 1;
      continue;
    }
    if (section.id === "code-table") {
      index += 1;
      continue;
    }
    if (section.id === "redeem") {
      // The design puts the redeem steps and the not-working cause cards in one row.
      const nw = sections[index + 1]?.id === "not-working" ? sections[index + 1] : undefined;
      index += nw ? 2 : 1;
      blocks.push(
        <section id={section.id} className="section" key={section.id} aria-labelledby={`${section.id}-title`}>
          <div className="container split">
            <div>
              <SectionHeading id={section.id} title={section.title} />
              <SectionNote text={section.body} />
              {section.steps?.length ? (
                <ol className="steps">
                  {section.steps.map((step) => (
                    <li className="step" key={step.title}>
                      <h3>{step.title}</h3>
                      {step.body ? (
                        <p>
                          <RichText text={step.body} />
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ol>
              ) : null}
            </div>
            <aside id="not-working" className="side-cards" aria-labelledby="not-working-title">
              <h2 className="h3" id="not-working-title">
                {nw?.title}
              </h2>
              <SectionNote text={nw?.body} />
              {nw?.items?.length ? (
                <ul className="cause-list">
                  {nw.items.map((item) => (
                    <li className="cause" key={item.title}>
                      <h3>{item.title}</h3>
                      <ClaimRows text={item.body} />
                    </li>
                  ))}
                </ul>
              ) : null}
              <CreditedFigure image={section.image} photoClass="gates-cut" />
            </aside>
          </div>
        </section>,
      );
      continue;
    }
    if (section.id === "conflicts") {
      // The disputed rows sit as one full-width group of cards, the two claims inside each card.
      blocks.push(
        <section id={section.id} className="section" key={section.id} aria-labelledby={`${section.id}-title`}>
          <div className="container">
            <div className="conflict-head">
              <SectionHeading id={section.id} title={section.title} />
              <SectionNote text={section.body} />
            </div>
            {section.items?.length ? (
              <ul className="conflict-grid">
                {section.items.map((item) => (
                  <li className="cause" key={item.title}>
                    <h3>{item.title}</h3>
                    <ClaimRows text={item.body} />
                  </li>
                ))}
              </ul>
            ) : null}
            <CreditedFigure image={section.image} photoClass="track-cut conflict-band" />
          </div>
        </section>,
      );
      index += 1;
      continue;
    }
    if (section.id === "game-facts") {
      // The ledger beside the stage map the design draws in code.
      blocks.push(
        <section id={section.id} className="section" key={section.id} aria-labelledby={`${section.id}-title`}>
          <div className="container split">
            <div>
              <SectionHeading id={section.id} title={section.title} />
              <SectionNote text={section.body} />
              {section.items?.length ? (
                <ul className="facts-list">
                  {section.items.map((item) => (
                    <li key={item.title}>
                      <h3>{item.title}</h3>
                      <p>
                        <RichText text={item.body} />
                      </p>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            <div className="side-cards">
              <StageMap />
              <CreditedFigure image={section.image} photoClass="facts-cut" />
            </div>
          </div>
        </section>,
      );
      index += 1;
      continue;
    }

    const fallbackId = section.id || `section-${index}`;
    blocks.push(
      <section id={fallbackId} className="section" key={fallbackId} aria-labelledby={`${fallbackId}-title`}>
        <div className="container prose">
          <SectionHeading id={fallbackId} title={section.title} />
          <SectionNote text={section.body} />
          {section.items?.length ? (
            <ul className="cause-list">
              {section.items.map((item) => (
                <li className="cause" key={item.title}>
                  <h3>{item.title}</h3>
                  <ClaimRows text={item.body} />
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </section>,
    );
    index += 1;
  }

  return (
    <>
      <a className="skip-link" href="#main">
        {ui.skipToContent}
      </a>
      <SiteHeader config={config} />
      <main id="main">
        <section className="masthead masthead-first">
          <img className="masthead-weather" src={weatherBand} alt="" aria-hidden="true" />
          <div className="container masthead-intro">
            <h1 className="display">{c.h1 ?? "A Bizarre Run codes"}</h1>
            <ul className="summary-lines">
              <li>{rows.length} codes in the table</li>
              <li>Last full check {stampDate}</li>
              <li>
                A row is working when a check finds it paying out, expired when a page that
                checked it later says so, and unconfirmed while its sources disagree.
              </li>
            </ul>
            <p className="redeem-jump">
              <a href="/redeem/">{ui.headerAction}</a>
            </p>
          </div>
        </section>
        <section className="section-tight" id={tableSection?.id ?? "codes"} aria-labelledby="code-table-title">
          <div className="container">
            {/* The table's own heading sits on the shared container edge, above the card. */}
            <div className="wb-heading">
              <SectionHeading id="code-table" title={tableSection?.title} />
            </div>
            <CodeWorkbench rows={rows} ui={ui} lastCheckedAt={lastCheckedAt} checkedCount={rows.length} />
          </div>
        </section>
        {/* D07/AC-01: the explanation follows the table on phone and desktop —
            the intro paragraph, the hero photo, the dated stamp box and the
            table's own note all sit below the workbench (说明在后). */}
        <section className="section table-notes">
          <div className="container">
            <p className="lead">
              <RichText text={c.heroText} />
            </p>
            <CreditedFigure image={heroImage} priority />
            <div className="check-stamp">
              <p className="check-stamp-line">
                <strong>
                  {rows.length} codes checked {stampDate}
                </strong>
              </p>
              <span className="check-stamp-counts">
                {working} working · {expired} expired · {unconfirmed} unconfirmed
              </span>
            </div>
            <SectionNote text={tableSection?.body} />
            {tableSection?.items?.length ? (
              <ul className="note-grid">
                {tableSection.items.map((item) => (
                  <li key={item.title}>
                    <h3>{item.title}</h3>
                    {item.body ? (
                      <p>
                        <RichText text={item.body} />
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </section>
        <div className="container">
          <CtaRow ctas={c.ctas} />
        </div>
        {blocks}
        <section className="section faq-narrow" id="faq" aria-labelledby="faq-title">
          <h2 className="h2" id="faq-title">
            {ui.faqTitle}
          </h2>
          <div className="faq">
            {(c.faq ?? []).map((item) => (
              <div className="faq-item" key={item.question}>
                <h3 className="faq-q">{item.question}</h3>
                <p className="faq-a">
                  <RichText text={item.answer} />
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
