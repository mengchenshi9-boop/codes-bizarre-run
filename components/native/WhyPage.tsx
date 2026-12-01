import {
  ContentSections,
  PageOpen,
  PageShell,
  type PageProps,
} from "@/components/native/page-parts";

/** Troubleshooting: the four causes as a scannable 2x2, what the statuses
 *  mean, what to do next, and how a disagreement between sources is read. */
export function WhyPage({ route, content, config }: PageProps) {
  return (
    <PageShell route={route} config={config}>
      <PageOpen content={content} />
      <ContentSections sections={content.sections} />
    </PageShell>
  );
}
