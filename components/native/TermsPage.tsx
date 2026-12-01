import {
  LegalBody,
  PageOpen,
  PageShell,
  type PageProps,
} from "@/components/native/page-parts";
import { uiStringsFor } from "@/lib/ui-strings";

/** Terms of service: same readable legal treatment as the privacy page,
 *  with working anchor targets for every section. */
export function TermsPage({ route, content, config }: PageProps) {
  const ui = uiStringsFor(config.language);
  return (
    <PageShell route={route} config={config}>
      <PageOpen content={content} />
      <LegalBody sections={content.sections} ui={ui} />
    </PageShell>
  );
}
