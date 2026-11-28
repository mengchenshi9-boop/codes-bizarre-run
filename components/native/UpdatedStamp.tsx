import type { PageContent } from "@/lib/content";

type SectionWithTable = { table?: { lastCheckedAt?: string } };

function isoIn(value: string): string | null {
  const match = value.match(/\d{4}-\d{2}-\d{2}/);
  return match ? match[0] : null;
}

/**
 * The page's own last-updated date: dateModified from its schema graph (the
 * date the page data itself promises), falling back to datePublished, then a
 * table's last-checked date. Null when the page carries no date at all — no
 * false date is ever shown.
 */
export function pageUpdatedDate(content: PageContent): string | null {
  let modified: string | null = null;
  let published: string | null = null;
  const stack: unknown[] = [content.schema];
  while (stack.length) {
    const node = stack.pop();
    if (!node || typeof node !== "object") continue;
    if (Array.isArray(node)) {
      stack.push(...node);
      continue;
    }
    for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
      if (value && typeof value === "object") {
        stack.push(value);
        continue;
      }
      if (typeof value !== "string") continue;
      const iso = isoIn(value);
      if (!iso) continue;
      if (key === "dateModified" && !modified) modified = iso;
      if (key === "datePublished" && !published) published = iso;
    }
  }
  if (modified) return modified;
  if (published) return published;
  for (const section of (content.sections ?? []) as SectionWithTable[]) {
    const iso = section.table?.lastCheckedAt ? isoIn(section.table.lastCheckedAt) : null;
    if (iso) return iso;
  }
  return null;
}

/** "2026-11-27" → "27 Nov 2026", pinned to UTC so server and page agree. */
function formatDate(iso: string): string {
  const date = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

/** The freshness marker beside the page head: a real <time dateTime> line. */
export default function UpdatedStamp({ dateIso, label }: { dateIso?: string | null; label?: string }) {
  if (!dateIso) return null;
  return (
    <p className="updated-line">
      {label || "Last updated"}:{" "}
      <time dateTime={dateIso}>{formatDate(dateIso)}</time>
    </p>
  );
}
