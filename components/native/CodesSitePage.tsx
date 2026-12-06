import Link from "next/link";

import homeContent from "@/content/home.json";

import {
  ContentSections,
  PageOpen,
  PageShell,
  type PageProps,
} from "@/components/native/page-parts";

type BoardTable = { rows?: { cells: string[]; status?: string }[] };

/** Growth page: A Bizarre Run codes as a topic — what the codes are, the
 *  working list mirrored from the board's own rows, how to redeem, and the
 *  sibling pages. Distinct from /about/, which is this site's own method. */
export function CodesSitePage({ route, content, config }: PageProps) {
  const board = (homeContent as unknown as { sections?: { table?: BoardTable }[] })
    .sections?.find((section) => section.table)?.table;
  const working = (board?.rows ?? [])
    .filter((row) => row.status === "working")
    .map((row) => row.cells[0]);
  const mirrorAt = content.sections.findIndex(
    (section) => section.id === "the-working-list",
  );
  const before =
    mirrorAt >= 0 ? content.sections.slice(0, mirrorAt + 1) : content.sections;
  const after = mirrorAt >= 0 ? content.sections.slice(mirrorAt + 1) : [];
  return (
    <PageShell route={route} config={config}>
      <PageOpen content={content} />
      <div className="container">
        <ContentSections sections={before} />
        {working.length > 0 ? (
          <section
            className="reading-block"
            id="working-codes-now"
            aria-labelledby="working-codes-now-h"
          >
            <h2 id="working-codes-now-h">
              The {working.length} working codes, mirrored from the board
            </h2>
            <ul className="chip-strip">
              {working.map((code) => (
                <li key={code}>
                  <span className="c-code">{code}</span>
                </li>
              ))}
            </ul>
            <p>
              Every row&apos;s reward, check date and source link lives on the{" "}
              <Link href="/">working codes board</Link>; this mirror changes only
              when the board&apos;s own rows do.
            </p>
          </section>
        ) : null}
        <ContentSections sections={after} />
      </div>
    </PageShell>
  );
}
