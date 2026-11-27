/**
 * Approved copy carries markdown links: [label](https://…) and [label](/path/).
 * This renders them as real anchors and everything else as text, so the copy
 * files stay the single source of the words.
 */

function isExternal(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

export function InlineText({ text }: { text: string }) {
  const parts: Array<{ kind: "text" | "link"; value: string; href?: string }> = [];
  const pattern = /\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) parts.push({ kind: "text", value: text.slice(last, match.index) });
    parts.push({ kind: "link", value: match[1], href: match[2] });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ kind: "text", value: text.slice(last) });

  return (
    <>
      {parts.map((part, index) =>
        part.kind === "link" && part.href ? (
          isExternal(part.href) ? (
            <a
              key={index}
              href={part.href}
              rel="noopener noreferrer nofollow"
              target="_blank"
            >
              {part.value}
            </a>
          ) : (
            <a key={index} href={part.href}>
              {part.value}
            </a>
          )
        ) : (
          <span key={index}>{part.value}</span>
        ),
      )}
    </>
  );
}

export default InlineText;
