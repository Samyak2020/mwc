import type { Metadata } from "next";
import { SiteNav } from "@/components/SiteNav";
import { Footer2 } from "@/components/comp2/Footer2";
import { SOLAR_RECORDS } from "@/components/industries/projectPagesData";
import { RecordCardA, RecordCardB, RecordCardC, RecordCardD } from "@/components/industries/RecordCardVariants";

export const metadata: Metadata = { title: "MWC | Record card variants", robots: { index: false } };

// Draft: three takes on the project record card, side by side, with the Solar
// and Storage records. Pick one and it replaces the live card (and keeps the
// stacking on desktop).
const variants = [
  { key: "A", name: "A · Unslop pass on the live card", note: "The result is the headline figure; quieter meta and links.", Card: RecordCardA },
  { key: "B", name: "B · Close-out record", note: "Title and result, a framed photo plate, and a ruled register of the facts.", Card: RecordCardB },
  { key: "C", name: "C · Photo-led", note: "The photograph with the title and owner; scope, role and the result on the panel.", Card: RecordCardC },
  { key: "D", name: "D · Three columns, as Power Generation", note: "Title and facts, the photograph, then the result, workstreams and link.", Card: RecordCardD },
];

export default function RecordCardDrafts() {
  return (
    <>
      <SiteNav v2 />
      <main className="pb-32">
        {variants.map(({ key, name, note, Card }) => (
          <section key={key} data-nav-theme="light" aria-label={name} className="shell pt-32">
            <div className="mb-8 border-b border-fg/15 pb-4">
              <h2 className="text-2xl font-semibold tracking-[-0.01em]">{name}</h2>
              <p className="mt-1 text-base text-fg/65">{note}</p>
            </div>
            <div className="flex flex-col gap-8">
              {SOLAR_RECORDS.map((r, i) => (
                <Card key={r.id} r={r} i={i} n={SOLAR_RECORDS.length} />
              ))}
            </div>
          </section>
        ))}
      </main>
      <Footer2 logoV2 />
    </>
  );
}
