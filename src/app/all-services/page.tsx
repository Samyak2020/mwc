import type { Metadata } from "next";
import { SiteNav } from "@/components/SiteNav";
import { Footer2 } from "@/components/comp2/Footer2";
import { AboutQuote } from "@/components/about/About";
import { Cta4 } from "@/components/comp4/Cta4";
import { allServices as c } from "@/components/services/allServicesData";
import { Draft6Hero } from "@/components/services/draft6/Hero";
import { Draft6Workstreams } from "@/components/services/draft6/Workstreams";
import { Draft6Letter, Draft6Work } from "@/components/services/draft6/Sections";
import { Draft6Visibility } from "@/components/services/draft6/Visibility";
import { Draft6Process } from "@/components/services/draft6/Process";

export const metadata: Metadata = { title: c.seo.title, description: c.seo.description };

// All Services: draft 6, built with the client from their references. A
// schematic hero on sky, the letter, the Workstreams with a drawn panel each,
// the layer stack, the S-curve process, then the work and the closing quote.
export default function AllServicesPage() {
  return (
    <>
      <SiteNav v2 />
      <main>
        <Draft6Hero />
        <AboutQuote quote={c.quoteTop.quote} by={c.quoteTop.by} spacing="pt-24 lg:pt-u-160" />
        <Draft6Letter />
        <Draft6Workstreams />
        <Draft6Visibility />
        <Draft6Process />
        <div id="work">
          <Draft6Work />
        </div>
        <AboutQuote dark gap="mt-24 lg:mt-u-160" quote={c.quoteBottom.quote} by={c.quoteBottom.by} />
        <Cta4 flush heading={["Need More Control of Your", "Next Capital Program?"]} />
      </main>
      <Footer2 logoV2 />
    </>
  );
}
