import type { Metadata } from "next";
import { SiteNav } from "@/components/SiteNav";
import { Footer2 } from "@/components/comp2/Footer2";
import { NotFound } from "./NotFound";

export const notFoundMetadata: Metadata = {
  title: "Page Not Found | MWC",
  description: "This page doesn’t exist or has moved.",
};

/** the whole 404 page: for addresses that don't exist (app/not-found) and
 *  service pages that aren't published yet */
export function NotFoundPage() {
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
