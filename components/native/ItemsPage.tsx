import {
  Cards,
  Figure,
  InlineText,
  PageOpen,
  PageShell,
  type PageProps,
} from "@/components/native/page-parts";

/** The official game thumbnail, as published by Roblox (assetPlan). */
const GAME_FRAME = {
  src: "/images/a-bizarre-run-game-frame.png",
  alt: "Official A Bizarre Run thumbnail from its Roblox game page, showing the game's race scene",
  credit: "Roblox public game thumbnail for A Bizarre Run, retrieved November 29, 2026",
};

/** Items directory: the five rewards beside the game frame they come
 *  from, then how rewards are listed and where the claims come from. */
export function ItemsPage({ route, content, config }: PageProps) {
  const [directory, ...rest] = content.sections;
  if (!directory) return null;
  return (
    <PageShell route={route} config={config}>
      <PageOpen content={content} />
      <div className="container">
        <div className="items-grid">
          <section id={directory.id}>
            <h2>{directory.title}</h2>
            <InlineText text={directory.body} />
            <div className="items-directory">
              {directory.items?.map((item) => (
                <div key={item.title}>
                  <h3>{item.title}</h3>
                  <InlineText text={item.body} />
                </div>
              ))}
            </div>
          </section>
          <aside>
            <Figure image={GAME_FRAME} />
          </aside>
        </div>
        {rest.map((section) => (
          <section
            key={section.id}
            id={section.id}
            className={section.items?.length ? "reading-block reading-block--wide" : "reading-block"}
          >
            <h2>{section.title}</h2>
            {section.id === "where-this-comes-from" ? (
              <p>
                <InlineText text={section.body} />
              </p>
            ) : (
              <div className="section-body">
                <InlineText text={section.body} />
              </div>
            )}
            {section.items?.length ? <Cards items={section.items} /> : null}
          </section>
        ))}
      </div>
    </PageShell>
  );
}
