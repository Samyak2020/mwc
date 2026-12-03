import type { Metadata } from "next";
import { SiteNav } from "@/components/SiteNav";
import { Footer2 } from "@/components/comp2/Footer2";
import { Arrow } from "@/components/ui/Arrow";

export const metadata: Metadata = { title: "All Services drafts | MWC", robots: { index: false } };

// Draft index: the All Services page in five variations, all on the same
// copy from "MWC Website Content 2".
const drafts = [
  { href: "/drafts/all-services/site", name: "Site Pattern", note: "Built from the sections the industry, project and about pages already use." },
  { href: "/drafts/all-services/frontend-design", name: "Critical Path (frontend-design)", note: "Kickoff to Closeout drawn as a Gantt chart with a critical path; quiet rows elsewhere." },
  { href: "/drafts/all-services/impeccable", name: "Impeccable", note: "The impeccable skill’s take on the page." },
  { href: "/drafts/all-services/index-binder", name: "Workstream Index", note: "A technical binder: a sticky index of the eight Workstreams beside their entries." },
  { href: "/drafts/all-services/schedule", name: "The Schedule", note: "A navy control-room hero and the process as a drawn schedule." },
  { href: "/drafts/all-services/draft-6", name: "Draft 6", note: "Built with the client, section by section from their references. In progress." },
];

export default function AllServicesDrafts() {
  return (
    <>
      <SiteNav v2 />
      <main data-nav-theme="light" className="shell pt-32 pb-32">
        <h1 className="display text-[40px] sm:text-[56px]">All Services Drafts</h1>
        <ul className="mt-12">
          {drafts.map((d, i) => (
            <li key={d.href} className="border-t border-fg/15 last:border-b">
              <a href={d.href} className="cta group grid gap-2 py-7 sm:grid-cols-[48px_minmax(0,1fr)_minmax(0,1.2fr)_auto] sm:items-baseline sm:gap-8">
                <span className="text-sm text-fg/45 tabular-nums">{`${i + 1}/${drafts.length}`}</span>
                <span className="text-xl leading-[1.25] font-semibold tracking-[-0.01em] transition-colors duration-[var(--duration-base)] group-hover:text-navy">{d.name}</span>
                <span className="text-base leading-[1.55] text-fg/70">{d.note}</span>
                <span className="hidden text-fg/60 group-hover:text-navy sm:block">
                  <Arrow width={18} />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </main>
      <Footer2 logoV2 />
    </>
  );
}
