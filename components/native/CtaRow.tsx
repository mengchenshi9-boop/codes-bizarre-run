import Link from "next/link";

export type Cta = { label: string; href: string; primary?: boolean };

/**
 * The approved copy's calls to action, in their order.
 * Quiet by default: on a page whose real action is the tool or the form, a row
 * of filled buttons would compete with it.
 */
export default function CtaRow({ ctas, primary = false }: { ctas?: Cta[]; primary?: boolean }) {
  if (!ctas || ctas.length === 0) return null;
  return (
    <div className="cta-row">
      {ctas.map((cta) =>
        primary && cta.primary ? (
          <Link key={cta.label} href={cta.href} className="btn btn-primary">
            {cta.label}
          </Link>
        ) : (
          <Link key={cta.label} href={cta.href} className="cta-link">
            {cta.label}
          </Link>
        ),
      )}
    </div>
  );
}
