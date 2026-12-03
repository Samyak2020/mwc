import type { Metadata } from "next";
import { SiteNav } from "@/components/SiteNav";
import { Footer2 } from "@/components/comp2/Footer2";
import { SitePattern } from "@/components/services/drafts/SitePattern";

export const metadata: Metadata = { title: "All Services – site pattern draft | MWC", robots: { index: false } };

export default function AllServicesSiteDraft() {
  return (
    <>
      <SiteNav v2 />
      <main>
        <SitePattern />
      </main>
      <Footer2 logoV2 />
    </>
  );
}
