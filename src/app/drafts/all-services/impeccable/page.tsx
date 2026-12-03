import type { Metadata } from "next";
import { SiteNav } from "@/components/SiteNav";
import { Footer2 } from "@/components/comp2/Footer2";
import { Impeccable } from "@/components/services/drafts/Impeccable";

export const metadata: Metadata = {
  title: "All Services – impeccable draft | MWC",
  robots: { index: false },
};

// All Services, draft variation "impeccable": the eight workstreams as one
// switchboard in the hero, a register below, and the delivery sequence drawn
// as a critical path. Copy comes from allServicesData.
export default function AllServicesImpeccablePage() {
  return (
    <>
      <SiteNav v2 />
      <main className="selection:bg-sky selection:text-bg">
        <Impeccable />
      </main>
      <Footer2 logoV2 />
    </>
  );
}
