import type { SiteConfig } from "@/lib/site-config";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import RichText from "./RichText";

type Props = { config: SiteConfig };

/**
 * /redeem/ — a first-version page (page matrix, frozen decision D09). The
 * words are the approved redeem copy, set in the order the game expects: the
 * three prerequisites as their own block before step 1, then the steps with
 * the game's literal labels — the Codes button, the Enter Code Here… box, the
 * green Redeem button.
 */
const INTRO =
  "Open the game from its [Roblox page](https://www.roblox.com/games/108055619068945/A-Bizarre-Run). Codes are entered inside the game, never through a form on this site.";
const PREREQ_TITLE = "Before the codes menu opens";
const PREREQ_NOTE = "The codes menu stays locked until you have played a little of the game.";
const PREREQS: { title: string; body: string }[] = [
  {
    title: "Finish or skip the tutorial",
    body: "The codes menu does not open before the tutorial ends. This is the step most players skip when every code looks broken.",
  },
  {
    title: "Reach stage two in three races",
    body: "Do this once and the menu unlocks on that account.",
  },
  {
    title: "Scroll down to the Codes button",
    body: "The button sits at the bottom of the screen, so scroll the interface down to find it.",
  },
];
const STEP_TITLE = "Redeem a code";
const STEP_NOTE = "These are the steps both sources give, in the order the game expects.";
const STEPS: { title: string; body: string }[] = [
  {
    title: "Open the codes menu",
    body: "Tap the Codes button. It sits at the bottom of the screen, so scroll the interface down to find it.",
  },
  {
    title: "Type the code into the Enter Code Here… box",
    body: "Scroll to the bottom of the codes list and paste the code there, spelled exactly as the table has it.",
  },
  {
    title: "Press the green Redeem button",
    body: "The reward goes straight into your inventory.",
  },
];

export default function RedeemPage({ config }: Props) {
  const ui = uiStringsFor(config.language);
  const fontLinks = config.fontLinks ?? [];
  return (
    <html lang={config.language}>
      <head>
        {/* /redeem/ is served by this dedicated segment, not through
            PageRenderer, so it renders its own document — Next wrapped the
            old output in a bare <html> with no lang (axe html-has-lang). The
            charset, viewport, title, description, canonical and robots come
            from Next metadata (generateMetadata, app/redeem/page.tsx):
            emitting them here too doubled every one of them. The furniture
            below is the same head set PageRenderer gives every other route. */}
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <meta name="theme-color" content={config.visual?.colors?.background ?? "#0f141a"} />
        {fontLinks.length ? <link rel="preconnect" href="https://fonts.googleapis.com" /> : null}
        {fontLinks.length ? (
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        ) : null}
        {fontLinks.map((href) => (
          <link key={`preload-${href}`} rel="preload" as="style" href={href} />
        ))}
        {fontLinks.map((href) => (
          <link key={href} rel="stylesheet" href={href} />
        ))}
      </head>
      <body>
        <a className="skip-link" href="#main">
          {ui.skipToContent}
        </a>
        <SiteHeader config={config} />
        <main id="main" className="redeem-page">
          <div className="container page-head">
            <h1 className="display">How to redeem a code</h1>
            <p className="lead">
              <RichText text={INTRO} />
            </p>
          </div>
          <div className="container redeem-layout">
            <section id="prerequisites" className="section" aria-labelledby="prerequisites-title">
              <h2 className="h2" id="prerequisites-title">
                {PREREQ_TITLE}
              </h2>
              <p className="section-note">
                <RichText text={PREREQ_NOTE} />
              </p>
              <ul className="prereq-list">
                {PREREQS.map((item) => (
                  <li key={item.title}>
                    <h3>{item.title}</h3>
                    <p>
                      <RichText text={item.body} />
                    </p>
                  </li>
                ))}
              </ul>
            </section>
            <section id="redeem-steps" className="section" aria-labelledby="redeem-steps-title">
              <h2 className="h2" id="redeem-steps-title">
                {STEP_TITLE}
              </h2>
              <p className="section-note">
                <RichText text={STEP_NOTE} />
              </p>
              <ol className="steps">
                {STEPS.map((step) => (
                  <li className="step" key={step.title}>
                    <h3>{step.title}</h3>
                    <p>
                      <RichText text={step.body} />
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          </div>
          <div className="container">
            <p className="legal-back">
              <a href="/#code-table">{ui.backToCodes}</a>
            </p>
          </div>
        </main>
        <SiteFooter config={config} />
      </body>
    </html>
  );
}
