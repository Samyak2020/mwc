import type { Metadata } from "next";
import { SiteNav } from "@/components/SiteNav";
import { Footer2 } from "@/components/comp2/Footer2";
import { IndexBinder } from "@/components/services/drafts/IndexBinder";

export const metadata: Metadata = {
  title: "All Services – index draft | MWC",
  robots: { index: false },
};

// Draft: All Services as "The Workstream Index", set like a technical binder
// or document register. Copy comes verbatim from allServicesData.
export default function AllServicesIndexBinderDraft() {
  return (
    <>
      <SiteNav v2 />
      <main>
        <IndexBinder />
      </main>
      <Footer2 logoV2 />
    </>
  );
}
