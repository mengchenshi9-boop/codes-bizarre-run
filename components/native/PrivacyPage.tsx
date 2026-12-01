import {
  LegalBody,
  PageOpen,
  PageShell,
  type PageProps,
} from "@/components/native/page-parts";
import { uiStringsFor } from "@/lib/ui-strings";

/** Privacy policy: a readable legal document with an "on this page" anchor
 *  list; every section keeps its id so the anchors land. */
export function PrivacyPage({ route, content, config }: PageProps) {
  const ui = uiStringsFor(config.language);
  return (
    <PageShell route={route} config={config}>
      <PageOpen content={content} />
      <LegalBody sections={content.sections} ui={ui} />
    </PageShell>
  );
}
