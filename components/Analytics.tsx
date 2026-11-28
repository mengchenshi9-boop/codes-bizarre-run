import { isPreviewDeployment, siteConfig } from "../lib/site-config";

/**
 * The site's measurement, mounted once per page: PageRenderer mounts it as
 * the last child of <body> for authored routes, and the /redeem/ document
 * segment (app/redeem/page.tsx, which owns its own <body> like PageRenderer)
 * mounts it in that body.
 *
 * Rules the owner set (2026-11-27):
 * - Every analytics tag in lib/site-config.json under `analyticsTags` renders
 *   here, never per-page and never from an id written into a component or an
 *   environment variable: Shipsite keeps `analyticsTags` current from the
 *   owner's settings, so an id change needs no code change.
 * - Production build only (NEXT_PUBLIC_BUILD_ENV=production). A preview build
 *   renders nothing: preview pages stay unmeasured and noindex.
 * - A provider's tag renders only when its key is present in the config.
 *
 * The inline snippets are passed as JSX children: React emits string children
 * of <script> verbatim (script is a raw-text element), so no raw-HTML
 * injection is used anywhere in this file.
 *
 * The CSP allowlist for these hosts lives in scripts/csp-script-hosts.mjs
 * (CSP_EXTRA_SCRIPT_HOSTS and SANCTIONED_SCRIPT_URL_PREFIXES): keep the two
 * in step when a provider joins.
 */

type PlausibleTags = { src?: string | null; domain?: string | null };
type AnalyticsTags = {
  ga4?: string | null;
  clarity?: string | null;
  cloudflare?: string | null;
  plausible?: PlausibleTags | null;
};

const analyticsTags: AnalyticsTags =
  (siteConfig as { analyticsTags?: AnalyticsTags | null }).analyticsTags ?? {};

function ga4Scripts(id: string) {
  // Google's own gtag.js snippet: the async loader, then the config that
  // queues the page view (gtag.js drains the queue whenever it loads).
  const inline = [
    "window.dataLayer = window.dataLayer || [];",
    "function gtag(){dataLayer.push(arguments);}",
    "gtag('js', new Date());",
    `gtag('config', ${JSON.stringify(id)});`,
  ].join("\n");
  return (
    <>
      <script
        async
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`}
      />
      <script>{inline}</script>
    </>
  );
}

function clarityScript(id: string) {
  // Microsoft Clarity's own snippet with the project id from the config.
  const inline =
    '(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};' +
    't=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;' +
    "y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})" +
    `(window, document, "clarity", "script", ${JSON.stringify(id)});`;
  return <script>{inline}</script>;
}

function cloudflareScript(token: string) {
  // Cloudflare Web Analytics: the beacon with the token in its data attribute.
  return (
    <script
      defer
      src="https://static.cloudflareinsights.com/beacon.min.js"
      data-cf-beacon={`{"token": "${token}"}`}
    />
  );
}

function plausibleScript(plausible: PlausibleTags) {
  // Plausible: its script with the site's domain and the script src from the
  // config; only when the config names both.
  const src = typeof plausible.src === "string" ? plausible.src : "";
  const domain = typeof plausible.domain === "string" ? plausible.domain : "";
  if (!src || !domain) return null;
  return <script defer data-domain={domain} src={src} />;
}

export function Analytics() {
  if (isPreviewDeployment()) return null;
  return (
    <>
      {analyticsTags.ga4 ? ga4Scripts(analyticsTags.ga4) : null}
      {analyticsTags.clarity ? clarityScript(analyticsTags.clarity) : null}
      {analyticsTags.cloudflare ? cloudflareScript(analyticsTags.cloudflare) : null}
      {analyticsTags.plausible ? plausibleScript(analyticsTags.plausible) : null}
    </>
  );
}
