import type { ReactNode } from "react";

/**
 * Approved copy carries links as markdown (`[label](url)`). This renders the
 * prose exactly as stored, turning those links into anchors: external ones open
 * in a new tab, site ones stay in the page.
 */
export default function RichText({ text }: { text?: string | null }) {
  if (!text) return null;
  const pattern = /\[([^\]]+)\]\(([^)\s]+)\)/g;
  const out: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  let n = 0;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) out.push(text.slice(last, match.index));
    const href = match[2];
    const external = /^https?:\/\//.test(href);
    out.push(
      <a
        key={`rich-${n++}`}
        href={href}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {match[1]}
      </a>,
    );
    last = match.index + match[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}
