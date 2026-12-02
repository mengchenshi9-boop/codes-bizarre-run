import {
  ContentSections,
  PageOpen,
  PageShell,
  type PageProps,
} from "@/components/native/page-parts";

/** About: who keeps the table checked, the method, and how to report a
 *  code — a plain reading page with the contact path at its end. */
export function AboutPage({ route, content, config }: PageProps) {
  return (
    <PageShell route={route} config={config}>
      <PageOpen content={content} />
      <ContentSections sections={content.sections} />
    </PageShell>
  );
}
