import type { Metadata } from "next";
import { SiteNav } from "@/components/SiteNav";
import { Footer2 } from "@/components/comp2/Footer2";
import { NotFound } from "@/components/not-found/NotFound";

export const metadata: Metadata = {
  title: "Page Not Found | MWC",
  description: "This page doesn’t exist or has moved.",
};

export default function NotFoundPage() {
  return (
    <>
      <SiteNav v2 />
      <main>
        <NotFound />
      </main>
      <Footer2 logoV2 />
    </>
  );
}
