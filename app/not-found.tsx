import Link from "next/link";
import { siteConfig } from "@/lib/site-config";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";

// The 404 page: real chrome, a plain explanation, and a way back to the
// codes table. Static export renders it as 404.html.

export default function NotFound() {
  return (
    <>
      <SiteHeader config={siteConfig} />
      <main id="main" className="page">
        <div className="container page-hero" style={{ textAlign: "left" }}>
          <h1>That page does not exist</h1>
          <p className="lede">
            The address has no page behind it. The codes table — every working
            A Bizarre Run code with its reward, status and source — is on the
            home page, and the guides cover redeeming, fixing refused codes,
            items, the update log and Discord.
          </p>
          <div className="cta-row">
            <Link className="btn-primary" href="/">
              Back to the codes table
            </Link>
            <Link className="btn-quiet" href="/updates/">
              Update log
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
