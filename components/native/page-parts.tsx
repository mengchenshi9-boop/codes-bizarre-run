import Link from "next/link";
import { imgDims } from "@/lib/image-dims";
import { Fragment, type ReactNode } from "react";
import type {
  PageContent,
  PageImage,
  PageSection,
  Route,
  SiteConfig,
} from "@/lib/content";
import { uiStringsFor, type UiStrings } from "@/lib/ui-strings";
import { InlineText } from "@/components/native/InlineText";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";

export { InlineText };

export type PageProps = {
  route: Route;
  content: PageContent;
  config: SiteConfig;
};

/** Skip link, header, main landmark and footer — the shell every page uses. */
export function PageShell({
  route,
  config,
  children,
}: {
  route: Route;
  config: SiteConfig;
  children: ReactNode;
}) {
  const ui = uiStringsFor(config.language);
  return (
    <>
      <a className="skip-link" href="#main">
        {ui.skipLabel}
      </a>
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main" className="page">
        <article>{children}</article>
      </main>
      <SiteFooter config={config} />
    </>
  );
}

/** The page opening: h1, one lede sentence, then the page's contract CTAs —
 *  the first as the filled primary action, the rest as quiet buttons. */
export function PageOpen({ content }: { content: PageContent }) {
  const ctas = content.ctas ?? [];
  const [primary, ...rest] = ctas;
  const iso =
    typeof content.schema?.dateModified === "string"
      ? (content.schema.dateModified.match(/\d{4}-\d{2}-\d{2}/) ?? [])[0]
      : undefined;
  const lastUpdated = iso
    ? {
        iso,
        label: new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
          timeZone: "UTC",
        }),
      }
    : null;
  return (
    <div className="container">
      <div className="page-hero">
        <h1>{content.h1}</h1>
        {content.heroText ? (
          <div className="lede">
            <InlineText text={content.heroText} />
          </div>
        ) : null}
        {lastUpdated ? (
          <p className="updated-stamp">
            Last updated <time dateTime={lastUpdated.iso}>{lastUpdated.label}</time>
          </p>
        ) : null}
        {primary ? (
          <div className="cta-row">
            <Link className="btn-primary" href={primary.href}>
              {primary.label}
            </Link>
            {rest.map((c) => (
              <Link key={c.href} className="btn-quiet" href={c.href}>
                {c.label}
              </Link>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** One content section as centered prose, id preserved for anchors. */
export function ProseSection({ section }: { section: PageSection }) {
  return (
    <section id={section.id} className="reading-block">
      <h2>{section.title}</h2>
      <InlineText text={section.body} />
      {section.items?.length ? <EntryList items={section.items} /> : null}
      {section.image ? <Figure image={section.image} /> : null}
    </section>
  );
}

/** Card grid (the recipe's .defs) for a section's titled items. */
export function Cards({
  items,
  two,
}: {
  items: { title: string; body: string }[];
  two?: boolean;
}) {
  return (
    <div className={two ? "defs defs--2" : "defs"}>
      {items.map((it) => (
        <div key={it.title}>
          <h3>{it.title}</h3>
          <InlineText text={it.body} />
        </div>
      ))}
    </div>
  );
}

/** Ordered step list for a real sequence a visitor follows. */
export function Steps({
  steps,
  cards = false,
}: {
  steps?: PageSection["steps"];
  cards?: boolean;
}) {
  if (!steps?.length) return null;
  return (
    <ol className={cards ? "steps steps--cards" : "steps"}>
      {steps.map((st) => (
        <li key={st.title}>
          <h3>{st.title}</h3>
          <InlineText text={st.body} />
          {st.image ? <Figure image={st.image} /> : null}
        </li>
      ))}
    </ol>
  );
}

/** Small stacked entries (title + one sentence) inside a section. */
export function EntryList({
  items,
}: {
  items?: { title: string; body: string }[];
}) {
  if (!items?.length) return null;
  return (
    <div className="entry-list">
      {items.map((it) => (
        <div key={it.title} className="entry">
          <h3>{it.title}</h3>
          <InlineText text={it.body} />
        </div>
      ))}
    </div>
  );
}

/** A real data table from a section's `table`: caption, head, body cells
 *  inline-formatted (cells carry links and dates). Shared by every page that
 *  declares one — no page-local table copy. */
export function DataTable({ table }: { table: NonNullable<PageSection["table"]> }) {
  return (
    <div className="ss-scroll">
    <table className="ledger-table">
        {table.caption ? <caption>{table.caption}</caption> : null}
        <thead>
          <tr>
            {table.columns.map((col) => (
              <th key={col} scope="col">{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, i) => (
            <tr key={row.recordKey ?? i}>
              {row.cells.map((cell, j) => (
                <td key={j}>
                  <InlineText text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
    </table>
    </div>
  );
}

/** The page's FAQ in the details/summary style the pages answer with. */
export function FaqSection({ id, title, faq }: { id: string; title: string; faq: { question: string; answer: string }[] }) {
  if (!faq?.length) return null;
  return (
    <section id={id} className="reading-block reading-block--wide">
      <h2>{title}</h2>
      <div className="faq-list">
        {faq.map((qa) => (
          <details key={qa.question}>
            <summary>{qa.question}</summary>
            <p>
              <InlineText text={qa.answer} />
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}

/** Dated ledger rows: term column holds the label, definition the claim. */
export function Ledger({ items }: { items: { title: string; body: string }[] }) {
  return (
    <dl className="ledger">
      {items.map((it) => (
        <Fragment key={it.title}>
          <dt>{it.title}</dt>
          <dd>
            <InlineText text={it.body} />
          </dd>
        </Fragment>
      ))}
    </dl>
  );
}

/** A page picture with its caption/credit — evidence for the page. */
export function Figure({ image }: { image?: PageImage }) {
  if (!image?.src) return null;
  return (
    <figure className="page-figure">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image.src} alt={image.alt ?? ""} loading="lazy" width={imgDims[image.src]?.[0]} height={imgDims[image.src]?.[1]} />
      {image.credit ? (
        image.sourceUrl ? (
          <figcaption>
            <a href={image.sourceUrl}>{image.credit}</a>
          </figcaption>
        ) : (
          <figcaption>{image.credit}</figcaption>
        )
      ) : null}
    </figure>
  );
}

/** Sections in content order, treatment chosen by each section's shape:
 *  steps become the numbered list, items become cards, prose stays prose. */
export function ContentSections({ sections }: { sections: PageSection[] }) {
  return (
    <div className="container">
      {sections.map((s) => {
        const wide = Boolean(s.items?.length || s.steps?.length || s.image || s.table || s.faq?.length);
        return (
          <section
            key={s.id}
            id={s.id}
            className={wide ? "reading-block reading-block--wide" : "reading-block"}
          >
            <h2>{s.title}</h2>
            {s.aliases?.map((a) => (
              <span key={a} id={a} />
            ))}
            <InlineText text={s.body} />
            {s.steps?.length ? <Steps steps={s.steps} /> : null}
            {s.table ? <DataTable table={s.table} /> : null}
            {s.faq?.length ? (
              <div className="faq-list">
                {s.faq.map((qa) => (
                  <details key={qa.question}>
                    <summary>{qa.question}</summary>
                    <p>
                      <InlineText text={qa.answer} />
                    </p>
                  </details>
                ))}
              </div>
            ) : null}
            {s.items?.length ? (
              s.variant === "list" ? (
                <EntryList items={s.items} />
              ) : s.variant === "numbered" ? (
                <Steps steps={s.items} cards />
              ) : s.variant === "ledger" ? (
                <Ledger items={s.items} />
              ) : (
                <Cards items={s.items} two={s.items.length % 3 !== 0} />
              )
            ) : null}
            {s.image ? <Figure image={s.image} /> : null}
          </section>
        );
      })}
    </div>
  );
}

/** Legal document body: an "on this page" anchor list, then each section
 *  with its anchor target, in content order. */
export function LegalBody({ sections, ui }: { sections: PageSection[]; ui: UiStrings }) {
  return (
    <div className="container">
      <nav className="toc" aria-label={ui.tocLabel}>
        <h2>{ui.tocLabel}</h2>
        <ul>
          {sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`}>{s.title}</a>
            </li>
          ))}
        </ul>
      </nav>
      {sections.map((s) => (
        <ProseSection key={s.id} section={s} />
      ))}
    </div>
  );
}
