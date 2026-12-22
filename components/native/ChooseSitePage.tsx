import {
  ContentSections,
  FaqSection,
  PageOpen,
  PageShell,
  type PageProps,
} from "@/components/native/page-parts";

/** Compare page: three checks for any codes site, a worked disputed code,
 *  then the FAQ — the same shell and section components as /updates/. */
export function ChooseSitePage({ route, content, config }: PageProps) {
  return (
    <PageShell route={route} config={config}>
      <PageOpen content={content} />
      <ContentSections sections={content.sections} />
      <FaqSection id="faq" title="FAQ: choosing a codes site" faq={content.faq ?? []} />
    </PageShell>
  );
}
