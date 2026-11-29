import type { ReactNode } from "react";

// Renders the inline markdown links the approved copy carries
// ([label](url)) as real anchors. Anything else passes through untouched.

const LINK_RE = /\[([^\]]+)\]\(([^)\s]+)\)/g;

export function InlineText({ text }: { text: string }) {
  const nodes: ReactNode[] = [];
  const re = new RegExp(LINK_RE);
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    if (match.index > last) {
      nodes.push(text.slice(last, match.index));
    }
    const label = match[1];
    const href = match[2];
    const external = /^https?:\/\//i.test(href);
    nodes.push(
      external ? (
        <a key={match.index} href={href} target="_blank" rel="noreferrer">
          {label}
        </a>
      ) : (
        <a key={match.index} href={href}>
          {label}
        </a>
      ),
    );
    last = match.index + match[0].length;
  }
  if (last < text.length) {
    nodes.push(text.slice(last));
  }
  return <>{nodes}</>;
}
