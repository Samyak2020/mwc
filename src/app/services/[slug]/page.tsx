import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteNav } from "@/components/SiteNav";
import { Cta4 } from "@/components/comp4/Cta4";
import { Footer2 } from "@/components/comp2/Footer2";
import { ServicePage } from "@/components/services/page/ServicePage";
import { SERVICE_PAGES, servicePage } from "@/components/services/page/servicePagesData";
import { LIVE_SERVICES } from "@/lib/liveServices";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () =>
  SERVICE_PAGES.filter(({ slug }) => process.env.NODE_ENV === "development" || LIVE_SERVICES.includes(slug)).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return servicePage((await params).slug)?.seo ?? {};
}

// The 8 Workstreams and 3 Specialized Services, one template over the copy in
// servicePagesData.
export default async function Page({ params }: Props) {
  const d = servicePage((await params).slug);
  if (!d) notFound();
  return (
    <>
      <SiteNav v2 />
      <main>
        <ServicePage data={d} />
        <Cta4 heading={[d.cta]} />
      </main>
      <Footer2 logoV2 />
    </>
  );
}
