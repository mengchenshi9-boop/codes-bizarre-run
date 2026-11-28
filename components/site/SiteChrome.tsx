"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { uiStringsFor } from "@/lib/ui-strings";

type ChromeConfig = {
  brandName?: string;
  brandLogo?: string | null;
  language?: string;
  nav?: { label: string; href: string }[];
  footerGroups?: { title: string; links: { label: string; href: string }[] }[];
  footerNote?: string | null;
  routes?: unknown;
  siteUrl?: string;
};

function linkHref(item: Record<string, unknown>): string {
  const raw = item.href ?? item.path ?? item.url ?? "/";
  return typeof raw === "string" ? raw : "/";
}

function linkLabel(item: Record<string, unknown>): string {
  const raw = item.label ?? item.title ?? item.name ?? "";
  return typeof raw === "string" ? raw : "";
}

function toNavItems(value: unknown): { label: string; href: string }[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((raw) => {
      if (!raw || typeof raw !== "object") return null;
      const item = raw as Record<string, unknown>;
      const label = linkLabel(item);
      const href = linkHref(item);
      return label && href ? { label, href } : null;
    })
    .filter((item): item is { label: string; href: string } => item !== null);
}

function toFooterGroups(
  value: unknown,
): { title: string; links: { label: string; href: string }[] }[] {
  if (!Array.isArray(value)) return [];
  return value.map((raw) => {
    const group = (raw ?? {}) as Record<string, unknown>;
    const titleRaw = group.title ?? group.label ?? group.name ?? "";
    const title = typeof titleRaw === "string" ? titleRaw : "";
    return { title, links: toNavItems(group.links ?? group.items) };
  });
}

function normalizedPath(value: string): string {
  const bare = value.split("#")[0].split("?")[0] || "/";
  return bare.endsWith("/") ? bare : `${bare}/`;
}

function isCurrent(current: string | null | undefined, href: string): boolean {
  if (!current) return false;
  return normalizedPath(current) === normalizedPath(href);
}

export function SiteHeader({
  config,
  currentPath,
}: {
  config: ChromeConfig;
  currentPath?: string;
}) {
  const ui = uiStringsFor(config.language);
  const pathname = usePathname();
  // aria-current comes from the router so no page has to pass its own path;
  // an explicit currentPath (frozen copies, previews) wins when given.
  const current = currentPath ?? pathname ?? "/";
  const [open, setOpen] = useState(false);
  const nav = toNavItems(config.nav);
  const allLinks = [
    ...nav,
    ...toFooterGroups(config.footerGroups).flatMap((group) => group.links),
  ];
  const seen = new Set<string>();
  const headerNav: { label: string; href: string }[] = [];
  for (const item of allLinks) {
    if (seen.has(item.href)) continue;
    seen.add(item.href);
    headerNav.push(item);
  }
  const close = () => setOpen(false);

  return (
    <header className="site-header" data-site-header="">
      <div className="container header-inner">
        <Link className="brand" href="/" onClick={close}>
          {config.brandLogo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={config.brandLogo} alt="" width={32} height={32} aria-hidden="true" />
          ) : null}
          <span>{config.brandName ?? "Codes Bizarre Run"}</span>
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
          {open ? ui.menuCloseLabel : ui.menuLabel}
        </button>
        <nav
          id="site-nav"
          aria-label={ui.navLabel}
          className={`site-nav${open ? " is-open" : ""}`}
          data-open={open ? "true" : "false"}
        >
          <ul className="nav-list">
            {headerNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={close}
                  aria-current={isCurrent(current, item.href) ? "page" : undefined}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link className="btn btn-secondary btn-small header-action" href="/redeem/" onClick={close}>
            {ui.headerAction}
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter({ config }: { config: ChromeConfig }) {
  const groups = toFooterGroups(config.footerGroups);
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer" data-site-footer="">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Link className="brand" href="/">
              {config.brandLogo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={config.brandLogo} alt="" width={28} height={28} aria-hidden="true" />
              ) : null}
              <span>{config.brandName ?? "Codes Bizarre Run"}</span>
            </Link>
            <p>{config.footerNote}</p>
          </div>
          <div className="footer-groups">
            {groups.map((group) => (
              <div className="footer-group" key={group.title}>
                <h2>{group.title}</h2>
                <ul>
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href}>{link.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="footer-bottom">
          <p>
            © {year} {config.brandName ?? "Codes Bizarre Run"}. Not affiliated with the game's
            developer.
          </p>
          <p>Codes checked Nov 27, 2026.</p>
        </div>
      </div>
    </footer>
  );
}

export type { ChromeConfig };
