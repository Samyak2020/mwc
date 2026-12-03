import type { Metadata } from "next";
import { SiteNav } from "@/components/SiteNav";
import { Footer2 } from "@/components/comp2/Footer2";
import { FrontendDesign } from "@/components/services/drafts/FrontendDesign";

export const metadata: Metadata = {
  title: "All Services – frontend-design draft | MWC",
  robots: { index: false },
};

// All Services, draft variant: "the critical path". Copy from allServicesData.
export default function AllServicesFrontendDesignDraft() {
  return (
    <>
      <SiteNav v2 />
      <main>
        <FrontendDesign />
      </main>
      <Footer2 logoV2 />
    </>
  );
}
