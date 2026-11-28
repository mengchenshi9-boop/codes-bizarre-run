import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent } from "@/lib/content";
import Link from "next/link";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import RichText from "./RichText";
import UpdatedStamp, { pageUpdatedDate } from "./UpdatedStamp";

type Props = { route: Route; content: PageContent; config: SiteConfig };

type Cta = { label: string; href: string; primary?: boolean };
type Section = { id: string; title: string; body?: string };
type LegalContent = { h1?: string; heroText?: string; ctas?: Cta[]; sections?: Section[] };

function Paragraphs({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <>
      {text.split(/\n{2,}/).map((block, i) => (
        <p key={i}>
          <RichText text={block} />
        </p>
      ))}
    </>
  );
}

export default function TermsPage({ content, config, route }: Props) {
  const c = content as unknown as LegalContent;
  const ui = uiStringsFor(typeof config === "object" ? (config as { language?: string }).language : "en");
  const updated = pageUpdatedDate(content) ?? route.lastModified ?? null;
  const sections = c.sections ?? [];

  return (
    <>
      <a className="skip-link" href="#main">
        {ui.skipToContent}
      </a>
      <SiteHeader config={config} />
      <main id="main">
        <article>
        <div className="container page-head">
          <h1 className="display">{c.h1}</h1>
          <p className="lead">
            <RichText text={c.heroText} />
          </p>
          <UpdatedStamp dateIso={updated} label={ui.lastUpdated} />
        </div>
        <div className="container terms-layout">
          <div className="terms-body">
            {sections.map((section) => (
              <section key={section.id} id={section.id} className="legal-section">
                <h2 className="h2">{section.title}</h2>
                <Paragraphs text={section.body} />
              </section>
            ))}
            <p className="legal-back">
              <Link href="/">{ui.backToCodes}</Link>
            </p>
          </div>
          <aside className="terms-aside" aria-label={ui.onThisPage}>
            <h2 className="toc-title">{ui.onThisPage}</h2>
            <ol>
              {sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`}>{section.title}</a>
                </li>
              ))}
            </ol>
          </aside>
        </div>
        </article>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
