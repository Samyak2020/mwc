import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteNav } from "@/components/SiteNav";
import { Cta4 } from "@/components/comp4/Cta4";
import { Footer2 } from "@/components/comp2/Footer2";
import { ServicePage } from "@/components/services/page/ServicePage";
import { NotFoundPage, notFoundMetadata } from "@/components/not-found/NotFoundPage";
import { SERVICE_PAGES, servicePage } from "@/components/services/page/servicePagesData";
import { isLiveService } from "@/lib/liveServices";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
// a page held back shows the 404 here, not through notFound(): that would make
// the browser reload and cut the page transition short
export const generateStaticParams = () => SERVICE_PAGES.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return isLiveService(slug) ? (servicePage(slug)?.seo ?? {}) : notFoundMetadata;
}

// The 8 Workstreams and 3 Specialized Services, one template over the copy in
// servicePagesData.
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const d = servicePage(slug);
  if (!d) notFound();
  if (!isLiveService(slug)) return <NotFoundPage />;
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
