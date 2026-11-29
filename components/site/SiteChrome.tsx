"use client";

// The site's chrome: skip link, header (brand, grouped nav, one action) and
// footer (brand, groups, smallprint). Both components take the site config as
// a prop; a client component never imports lib/site-config itself.

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { SiteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";

function normalize(path: string): string {
  const trimmed = (path || "/").trim();
  const withLeading = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  const withoutTrailing = withLeading.replace(/\/+$/, "");
  return withoutTrailing || "/";
}

function isActive(pathname: string, href: string): boolean {
  return normalize(pathname) === normalize(href);
}

function BrandMark({ className }: { className?: string }) {
  // The mark is the product: a table of code rows.
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <rect x="3.5" y="3.5" width="17" height="17" rx="3.2" className="brand-frame" />
      <path d="M7.5 8.5h9" className="brand-row brand-row--a" />
      <path d="M7.5 12h6.5" className="brand-row brand-row--b" />
      <path d="M7.5 15.5h9" className="brand-row brand-row--a" />
    </svg>
  );
}

export function SiteHeader({
  config,
  currentPath,
}: {
  config: SiteConfig;
  currentPath?: string;
}) {
  const [open, setOpen] = useState(false);
  const routerPathname = usePathname() ?? "/";
  // A caller that knows the path (static/frozen rendering) passes it; the
  // router's pathname is the fallback.
  const pathname = currentPath ?? routerPathname;
  const ui = uiStringsFor(config.language);

  return (
    <>
      <a className="skip-link" href="#main">{ui.skipLabel}</a>
      <header className="site-header">
        <div className="container header-row">
          <Link className="brand" href="/" aria-label={config.brandName} onClick={() => setOpen(false)}>
            <img className="brand-logo" src={config.brandLogo ?? undefined} alt="" width={28} height={28} />
          <BrandMark className="brand-mark" />
            <span className="brand-name">{config.brandName}</span>
          </Link>
          <nav
            id="site-nav"
            aria-label={ui.navLabel}
            className={`site-nav${open ? " is-open" : ""}`}
            data-open={open || undefined}
          >
            <ul className="nav-links">
              {config.nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(pathname, item.href) ? "page" : undefined}
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="header-actions">
            <Link className="header-action" href="/contact/" onClick={() => setOpen(false)}>
              {ui.headerAction}
            </Link>
            <button
              type="button"
              className="menu-toggle"
              aria-expanded={open}
              aria-controls="site-nav"
              onClick={() => setOpen((value) => !value)}
            >
              <span className="menu-bars" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              <span className="menu-word">{open ? ui.menuCloseLabel : ui.menuLabel}</span>
            </button>
          </div>
        </div>
      </header>
    </>
  );
}

export function SiteFooter({ config }: { config: SiteConfig }) {
  const ui = uiStringsFor(config.language);
  const groups = config.footerGroups ?? [];

  return (
    <footer className="site-footer">
      <div className="container footer-cols">
        <div className="footer-brand">
          <div className="brand brand--footer">
            <BrandMark className="brand-mark" />
            <span className="brand-name">{config.brandName}</span>
          </div>
          <p className="footer-tag">{ui.brandTagline}</p>
          {config.footerNote ? <p className="footer-note">{config.footerNote}</p> : null}
        </div>
        {groups.map((group) => (
          <nav className="footer-group" key={group.title} aria-label={group.title}>
            <h2 className="footer-head">{group.title}</h2>
            <ul>
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="container footer-smallprint">
        <p>Unofficial fan reference — not affiliated with A Bizarre Run&rsquo;s developer or Roblox.</p>
        <p>© {new Date().getFullYear()} {config.brandName}</p>
      </div>
    </footer>
  );
}
