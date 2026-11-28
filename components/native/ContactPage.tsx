import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent } from "@/lib/content";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import CtaRow from "./CtaRow";
import ContactForm from "./ContactForm";
import RichText from "./RichText";
import UpdatedStamp, { pageUpdatedDate } from "./UpdatedStamp";
import { imageDerivatives } from "@/lib/images";

type Item = { title: string; body: string };
type Figure = { src: string; alt: string; caption?: string; credit?: string; sourceUrl?: string };
type Section = { id?: string; title?: string; body?: string; items?: Item[]; image?: Figure };

/**
 * The frozen /contact/ composition carries the 90-day retention disclosure as
 * a statusStrip label; find it in the config so the page renders the approved
 * words visibly beside the form.
 */
function retentionDisclosure(config: unknown): string | null {
  const compositions = (config as { routeCompositions?: Record<string, unknown> }).routeCompositions;
  let found: string | null = null;
  const visit = (value: unknown): void => {
    if (found || !value || typeof value !== "object") return;
    const node = value as Record<string, unknown>;
    if (node.type === "statusStrip" && typeof node.label === "string" && /90\s*days/i.test(node.label)) {
      found = node.label;
      return;
    }
    for (const child of Object.values(node)) visit(child);
  };
  visit(compositions?.["/contact/"]);
  return found;
}

/**
 * QA (route-2 img-delivery): the thumbnail ships as a <picture> built from the
 * build's AVIF/WebP derivatives (lib/images.ts); the original only ever loads
 * inside it, at the manifest's real width and height.
 */
function ThumbnailPicture({ src, alt }: { src: string; alt: string }) {
  const derived = imageDerivatives(src);
  if (!derived) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt} width={960} height={640} loading="lazy" decoding="async" />
    );
  }
  return (
    <picture>
      {derived.sources.map((source) => (
        <source key={source.type} type={source.type} srcSet={source.srcSet} />
      ))}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} width={derived.width} height={derived.height} loading="lazy" decoding="async" />
    </picture>
  );
}

export default function ContactPage({
  config,
  content,
  route,
}: {
  config: SiteConfig;
  route: Route;
  content: PageContent;
}) {
  const ui = uiStringsFor(config.language);
  const sections = (content.sections ?? []) as Section[];
  const form = sections.find((section) => section.id === "message-form");
  const retention = retentionDisclosure(config);
  const updated = pageUpdatedDate(content) ?? route.lastModified ?? null;

  return (
    <>
      <a className="skip-link" href="#message-form">
        {ui.skipToForm}
      </a>
      <SiteHeader config={config} />
      <main id="main" className="contact-page">
        <article>
          <div className="container page-head">
            <h1 className="display">{content.h1}</h1>
            <p className="lead">
              <RichText text={content.heroText} />
            </p>
            <UpdatedStamp dateIso={updated} label={ui.lastUpdated} />
            <CtaRow ctas={content.ctas as never} />
          </div>

          {(sections ?? []).map((section) => {
            if (section.id === "what-to-write") {
              return (
                <div className="container" key={section.id}>
                  <section id="what-to-write" aria-labelledby="what-to-write-title" className="guide-band">
                    <h2 className="h2" id="what-to-write-title">{section.title}</h2>
                    {section.body ? <p className="section-note"><RichText text={section.body} /></p> : null}
                    <ul className="guide-grid">
                      {(section.items ?? []).map((item) => (
                        <li key={item.title}>
                          <h3>{item.title}</h3>
                          <p>
                            <RichText text={item.body} />
                          </p>
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>
              );
            }
            if (section.id === "message-form") {
              return (
                <div className="container contact-layout" key={section.id}>
                  <section id="message-form" aria-labelledby="message-form-title" className="contact-main">
                    <h2 className="h2" id="message-form-title">{section.title}</h2>
                    <div className="contact-card">
                      {section.body ? <p className="section-note"><RichText text={section.body} /></p> : null}
                      {retention ? (
                        <p className="retention-note">
                          <RichText text={retention} />
                        </p>
                      ) : null}
                      <ContactForm ui={ui} />
                    </div>
                  </section>
                  {form?.image ? (
                    <aside className="contact-aside">
                      <figure className="figure contact-figure">
                        <ThumbnailPicture src={form.image.src} alt={form.image.alt} />
                        {form.image.caption ? (
                          <figcaption>
                            {form.image.caption}
                            {form.image.sourceUrl ? (
                              <>
                                {" — "}
                                <a href={form.image.sourceUrl} target="_blank" rel="noopener noreferrer">
                                  {form.image.credit || "Photo via Pexels"}
                                </a>
                              </>
                            ) : null}
                          </figcaption>
                        ) : null}
                      </figure>
                    </aside>
                  ) : null}
                </div>
              );
            }
            return null;
          })}
        </article>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
