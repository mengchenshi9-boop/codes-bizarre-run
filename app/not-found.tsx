import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { recipeStyles } from "@/components/native/recipe-styles";

// The 404 page: full chrome, a plain explanation, a way back to the table.
// The root layout passes children straight through (PageRenderer owns <html>
// for routes), so this page renders its own document element with a lang.

export default function NotFound() {
  return (
    <html lang={siteConfig.language || "en"}>
      <head>
        <style data-shipsite-sheet="recipe">{recipeStyles}</style>
      </head>
      <body>
        <SiteHeader config={siteConfig} />
        <main id="main" className="page">
          <div className="container page-hero">
            <h1>That page does not exist</h1>
            <p className="lede">
              The address has no page behind it. The codes table, with every
              working A Bizarre Run code and its reward, status and source,
              is on the home page, and the guides cover redeeming, refused
              codes, items, the update log and Discord.
            </p>
            <div className="cta-row">
              <Link className="btn-primary" href="/">Back to the codes table</Link>
              <Link className="btn-quiet" href="/updates/">Update log</Link>
            </div>
          </div>
        </main>
        <SiteFooter config={siteConfig} />
      </body>
    </html>
  );
}
