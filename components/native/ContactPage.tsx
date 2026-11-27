import type { Route, SiteConfig } from "@/lib/site-config";
import type { PageContent } from "@/lib/content";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import CtaRow from "./CtaRow";
import ContactForm from "./ContactForm";

type Item = { title: string; body: string };
type Figure = { src: string; alt: string; caption?: string; credit?: string; sourceUrl?: string };
type Section = { id?: string; title?: string; body?: string; items?: Item[]; image?: Figure };

export default function ContactPage({
  config,
  content,
}: {
  config: SiteConfig;
  route: Route;
  content: PageContent;
}) {
  const ui = uiStringsFor(config.language);
  const sections = (content.sections ?? []) as Section[];
  const form = sections.find((section) => section.id === "message-form");

  return (
    <>
      <a className="skip-link" href="#message-form">
        {ui.skipToForm}
      </a>
      <SiteHeader config={config} />
      <main id="main">
        <article>
          <div className="container page-head">
            <h1 className="display">{content.h1}</h1>
            <p className="lead">{content.heroText}</p>
            <CtaRow ctas={content.ctas as never} />
          </div>

          {(sections ?? []).map((section) => {
            if (section.id === "what-to-write") {
              return (
                <div className="container" key={section.id}>
                  <section id="what-to-write" aria-labelledby="what-to-write-title" className="guide-band">
                    <h2 className="h2" id="what-to-write-title">{section.title}</h2>
                    {section.body ? <p className="section-note">{section.body}</p> : null}
                    <ul className="guide-grid">
                      {(section.items ?? []).map((item) => (
                        <li key={item.title}>
                          <h3>{item.title}</h3>
                          <p>{item.body}</p>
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
                  <section id="message-form" aria-labelledby="message-form-title" className="contact-card">
                    <h2 className="h2" id="message-form-title">{section.title}</h2>
                    {section.body ? <p className="section-note">{section.body}</p> : null}
                    <ContactForm ui={ui} />
                  </section>
                  {form?.image ? (
                    <aside className="contact-aside">
                      <figure className="figure contact-figure">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={form.image.src} alt={form.image.alt} width={960} height={640} loading="lazy" />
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
