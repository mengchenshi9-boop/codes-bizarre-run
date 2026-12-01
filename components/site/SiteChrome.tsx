import Link from "next/link";
import type { SiteConfig } from "@/lib/content";
import { uiStringsFor } from "@/lib/ui-strings";
import { SiteNav } from "@/components/site/SiteNav";

/** The site's shared chrome: header on every page, footer with the full
 *  page map. Words come from ui-strings by key; links and groups come from
 *  the site config the page already received as a prop. */

function BrandMark() {
  return (
    <svg width="28" height="28" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect x="4" y="4" width="56" height="56" rx="14" fill="#1C3A33" />
      <path d="M18 40 L32 22 L46 40 L37 40 L32 32 L27 40 Z" fill="#F0B429" />
    </svg>
  );
}

export function Brand({ name }: { name: string }) {
  return (
    <Link className="brand" href="/">
      <BrandMark />
      <span>{name}</span>
    </Link>
  );
}

export function SiteHeader({ config, route }: { config: SiteConfig; route?: string }) {
  const ui = uiStringsFor(config.language);
  const grouped = (config.navGroups ?? []).flatMap((group) => group.items);
  // The approved draft carries Discord and About in the top row as well.
  const items = [
    ...config.nav,
    ...grouped,
    { label: "Discord", href: "/discord/" },
    { label: "About", href: "/about/" },
  ];
  return (
    <header className="site-header">
      <div className="container">
        <Brand name={config.brandName} />
        <SiteNav items={items} label={ui.navLabel} route={route} ui={ui} />
      </div>
    </header>
  );
}

export function SiteFooter({ config }: { config: SiteConfig }) {
  const ui = uiStringsFor(config.language);
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="cols">
          <div className="footer-brand">
            <Brand name={config.brandName} />
            <p className="footer-tagline">{ui.brandTagline}</p>
          </div>
          {(config.footerGroups ?? []).map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2>{group.title}</h2>
              <ul className="footer-links">
                {group.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <small>{config.footerNote}</small>
      </div>
    </footer>
  );
}
