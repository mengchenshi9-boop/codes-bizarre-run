"use client";

import Link from "next/link";
import { useState } from "react";
import type { UiStrings } from "@/lib/ui-strings";

type NavItem = { label: string; href: string };

/** The header's navigation. Desktop: one inline row next to the brand.
 *  At 900px and under the recipe hides the row and shows a .nav-toggle
 *  button; the open state is carried by aria-expanded on the button and
 *  mirrored as data-open on the row, which the stylesheet keys the
 *  dropdown off. */
export function SiteNav({ items, label, route, ui }: {
  items: NavItem[];
  label: string;
  route?: string;
  ui: UiStrings;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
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
        aria-label={label}
      >
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={route === item.href ? "page" : undefined}
            onClick={() => setOpen(false)}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
