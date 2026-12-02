"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { SiteConfig } from "@/lib/content";
import { uiStringsFor } from "@/lib/ui-strings";

/** The site's shared chrome: header on every page, footer with the full
 *  page map. A client component so the header reads the current path
 *  itself (usePathname) and marks the active link with aria-current —
 *  no page needs to pass it. Words come from ui-strings by key; links
 *  and groups come from the site config the page already received. */

function BrandMark() {
  return (
    <svg width="28" height="28" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect x="4" y="4" width="56" height="56" rx="14" fill="#1C3A33" />
      <path d="M18 40 L32 22 L46 40 L37 40 L32 32 L27 40 Z" fill="#F0B429" />
    </svg>
  );
}

function normalizePath(p: string) {
  const t = p.split("?")[0].split("#")[0];
  const trimmed = t.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
}

function samePath(a: string, b: string) {
  return normalizePath(a) === normalizePath(b);
}

export function Brand({ name }: { name: string }) {
  return (
    <Link className="brand" href="/">
      <BrandMark />
      <span>{name}</span>
    </Link>
  );
}

export function SiteHeader({
  config,
  currentPath,
}: {
  config: SiteConfig;
  currentPath?: string;
}) {
  const ui = uiStringsFor(config.language);
  const pathname = usePathname() ?? "/";
  const current = currentPath ?? pathname;
  const [open, setOpen] = useState(false);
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
        {config.brandLogo ? (
          <Link className="brand" href="/">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="brand-logo"
              src={config.brandLogo}
              alt=""
              width={28}
              height={28}
            />
            <span>{config.brandName}</span>
          </Link>
        ) : (
          <Brand name={config.brandName} />
        )}
        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? ui.menuCloseLabel : ui.menuLabel}
        </button>
        <nav
          id="site-nav"
          className="nav-links"
          data-open={open ? "true" : undefined}
          aria-label={ui.navLabel}
        >
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={samePath(item.href, current) ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </nav>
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
