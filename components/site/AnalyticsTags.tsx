"use client";

import { useEffect } from "react";

/** The analytics platforms the owner connected, as data. The values come only
 *  from lib/site-config.json analyticsTags (the layout passes them in):
 *  never an id written into a component, never read from the build
 *  environment — Shipsite rewrites that one key when the owner changes an id
 *  after launch, and a site that reads the key needs no code change. */
export type AnalyticsTagsConfig = {
  ga4?: string;
  clarity?: string;
  cloudflare?: string;
  plausible?: { src?: string; domain?: string };
};

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

/**
 * Owner flow (orq_r17ajkfx12; owner-accounts.md "Analytics", production only):
 * one component in the layout reads analyticsTags and loads, on the production
 * site only and never on a preview — GA4 (gtag with analyticsTags.ga4),
 * Plausible (its script with data-domain), Clarity (its tag) and Cloudflare Web
 * Analytics (the beacon with data-cf-beacon). A platform without its key is
 * simply not loaded. Site code never holds a <script> element or
 * dangerouslySetInnerHTML: this component renders nothing and, in its effect,
 * appends each tag with document.createElement("script") to document.head,
 * each vendor's bootstrap (window.dataLayer and gtag, the window.clarity
 * queue) written as ordinary code in the effect, never as script text.
 */
export default function AnalyticsTags({
  analyticsTags,
}: {
  analyticsTags?: AnalyticsTagsConfig | null;
}) {
  useEffect(() => {
    // The preview (NEXT_PUBLIC_BUILD_ENV !== "production") stays tag-free.
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    const head = document.head;

    if (analyticsTags?.ga4) {
      window.dataLayer = window.dataLayer || [];
      const gtag = (...args: unknown[]) => {
        window.dataLayer?.push(args);
      };
      const ga = document.createElement("script");
      ga.async = true;
      ga.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(analyticsTags.ga4)}`;
      head.appendChild(ga);
      gtag("js", new Date());
      gtag("config", analyticsTags.ga4);
    }

    if (analyticsTags?.clarity) {
      type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[] };
      const w = window as typeof window & { clarity?: ClarityFn };
      const queue = ((...args: unknown[]) => {
        queue.q = queue.q || [];
        queue.q.push(args);
      }) as ClarityFn;
      w.clarity = w.clarity || queue;
      const cs = document.createElement("script");
      cs.async = true;
      cs.src = `https://www.clarity.ms/tag/${encodeURIComponent(analyticsTags.clarity)}`;
      head.appendChild(cs);
    }

    if (analyticsTags?.cloudflare) {
      const cf = document.createElement("script");
      cf.async = true;
      cf.defer = true;
      cf.src = "https://static.cloudflareinsights.com/beacon.min.js";
      cf.dataset.cfBeacon = JSON.stringify({ token: analyticsTags.cloudflare });
      head.appendChild(cf);
    }

    if (analyticsTags?.plausible?.src) {
      const pl = document.createElement("script");
      pl.async = true;
      pl.defer = true;
      pl.src = analyticsTags.plausible.src;
      pl.dataset.domain = analyticsTags.plausible.domain || "";
      head.appendChild(pl);
    }
  }, [analyticsTags]);

  return null;
}
