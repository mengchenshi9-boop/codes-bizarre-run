import {
  ContentSections,
  PageOpen,
  PageShell,
  type PageProps,
} from "@/components/native/page-parts";

/** Redeem guide: prerequisites as cards, the four steps as the numbered
 *  sequence they are, then refusal causes and the dated sources. */
export function RedeemPage({ route, content, config }: PageProps) {
  return (
    <PageShell route={route} config={config}>
      <PageOpen content={content} />
      <ContentSections sections={content.sections} />
    </PageShell>
  );
}
