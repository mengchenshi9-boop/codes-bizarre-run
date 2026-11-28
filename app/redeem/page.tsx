import type { Metadata } from "next";
import { absoluteSiteUrl, isPreviewDeployment, siteConfig } from "@/lib/site-config";
import RedeemPage from "@/components/native/RedeemPage";
import { Analytics } from "@/components/Analytics";

export const dynamic = "force-static";

// /redeem/ is a first-version page per the page matrix and frozen decision
// D09. lib/site-config.json routes are frozen to this patch, so the page is
// served by this dedicated app segment (a static segment always wins over the
// [...path] catch-all) instead of a new config route.
export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "How to redeem a code — Codes Bizarre Run",
    description:
      "The three things that unlock the codes menu — the tutorial, stage two of three races, the Codes button at the bottom of the screen — and the three taps that redeem a code: Codes, Enter Code Here…, Redeem.",
    alternates: { canonical: absoluteSiteUrl("/redeem/") },
    robots: isPreviewDeployment()
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}

// The root layout returns children untouched (PageRenderer owns the document
// for authored routes), so this segment renders the full document itself,
// exactly as app/not-found.tsx does. Letting Next's implicit shell wrap the
// interior emitted an <html> without lang (axe html-has-lang, serious) and no
// head of the site's own. Title, description, canonical, robots and the icon
// come from generateMetadata and the icon convention, hoisted into this head;
// the layout's CSS (globals + site-patch) rides with the segment as on every
// other route.
export default function RedeemRoute() {
  return (
    <html lang={siteConfig.language || "en"}>
      <head>
        {/* charset, viewport, title, description, canonical and robots come
            from Next metadata (generateMetadata above; emitting them here too
            doubled every one of them — see PageRenderer 2026-10-10). */}
      </head>
      <body>
        <RedeemPage config={siteConfig} />
        {/* Measurement, production build only (owner request 2026-11-27): the
            same Analytics component PageRenderer mounts, in this body. */}
        <Analytics />
      </body>
    </html>
  );
}
