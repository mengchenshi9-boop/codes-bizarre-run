"use client";

// The site's measurement, installed from one place: every analytics tag in
// lib/site-config.json's `analyticsTags` is injected here at runtime, on the
// production build only (NEXT_PUBLIC_BUILD_ENV=production), so a preview
// build never loads a vendor script. Shipsite keeps `analyticsTags` current
// from the owner's settings, so an id change needs no code change — this
// component reads the config and never hard-codes an id.
//
// Each vendor's bootstrap is ordinary code in this effect (window.dataLayer /
// window.gtag, window.clarity), never a written inline <script>, so the
// served HTML carries no analytics script at all and the CSP manifest's
// inline-script hashes stay stable. The only hosts this file names are the
// four vendors the config's tags drive.

import { useEffect } from "react";
import { isPreviewDeployment, siteConfig } from "../../lib/site-config";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
  }
}

let installed = false;

function appendVendorScript(src: string, attributes: Record<string, string>, defer: boolean) {
  const script = document.createElement("script");
  script.src = src;
  if (defer) {
    script.defer = true;
  } else {
    script.async = true;
  }
  for (const [name, value] of Object.entries(attributes)) {
    script.setAttribute(name, value);
  }
  document.head.appendChild(script);
}

export default function AnalyticsTags() {
  useEffect(() => {
    if (installed) return;
    // Preview builds (workers.dev, shipsite-preview.dev) never measure.
    if (isPreviewDeployment()) return;
    installed = true;

    const tags = siteConfig.analyticsTags;
    if (!tags) return;

    // Google Analytics 4: the gtag bootstrap as plain code, then its loader.
    const ga4 = tags.ga4;
    if (ga4) {
      window.dataLayer = window.dataLayer || [];
      window.gtag =
        window.gtag ||
        function gtag() {
          window.dataLayer?.push(arguments);
        };
      window.gtag("js", new Date());
      window.gtag("config", ga4);
      appendVendorScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4)}`, {}, false);
    }

    // Microsoft Clarity: its queue bootstrap, then its tag.
    const clarity = tags.clarity;
    if (clarity) {
      window.clarity =
        window.clarity ||
        function clarity() {
          (window.clarity!.q = window.clarity!.q || []).push(arguments);
        };
      appendVendorScript(`https://www.clarity.ms/tag/${encodeURIComponent(clarity)}`, {}, false);
    }

    // Cloudflare Web Analytics: the beacon with its token attribute.
    const cloudflare = tags.cloudflare;
    if (cloudflare) {
      appendVendorScript(
        "https://static.cloudflareinsights.com/beacon.min.js",
        { "data-cf-beacon": JSON.stringify({ token: cloudflare }) },
        true,
      );
    }

    // Plausible: the script address comes from the config, never written here.
    const plausible = tags.plausible;
    if (plausible?.src) {
      appendVendorScript(
        plausible.src,
        plausible.domain ? { "data-domain": plausible.domain } : {},
        true,
      );
    }
  }, []);

  return null;
}
