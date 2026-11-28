import type { Metadata } from "next";
import { absoluteSiteUrl, isPreviewDeployment, siteConfig } from "@/lib/site-config";
import RedeemPage from "@/components/native/RedeemPage";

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

export default function RedeemRoute() {
  return <RedeemPage config={siteConfig} />;
}
