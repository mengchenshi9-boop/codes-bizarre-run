import {
  ContentSections,
  PageOpen,
  PageShell,
  type PageProps,
} from "@/components/native/page-parts";

/** Discord page: where codes surface first, the public servers worth
 *  watching, the official places, and how this site uses them. */
export function DiscordPage({ route, content, config }: PageProps) {
  return (
    <PageShell route={route} config={config}>
      <PageOpen content={content} />
      <ContentSections sections={content.sections} />
    </PageShell>
  );
}
