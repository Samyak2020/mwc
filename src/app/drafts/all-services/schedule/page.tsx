import type { Metadata } from "next";
import { SiteNav } from "@/components/SiteNav";
import { Footer2 } from "@/components/comp2/Footer2";
import { Schedule } from "@/components/services/drafts/Schedule";

export const metadata: Metadata = {
  title: "All Services – schedule draft | MWC",
  robots: { index: false },
};

// Draft: All Services as "The Schedule" (P6 / Gantt language on navy).
export default function AllServicesScheduleDraft() {
  return (
    <>
      <SiteNav v2 />
      <main>
        <Schedule />
      </main>
      <Footer2 logoV2 />
    </>
  );
}
