import {
  ContentSections,
  PageOpen,
  PageShell,
  type PageProps,
} from "@/components/native/page-parts";

/** Update log: the dated code-changes table (newest first), the watch note
 *  and the sources after it — all through the shared section renderer. */
export function UpdatesPage({ route, content, config }: PageProps) {
  return (
    <PageShell route={route} config={config}>
      <PageOpen content={content} />
      <ContentSections sections={content.sections} />
    </PageShell>
  );
}
