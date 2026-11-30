import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteNav } from "@/components/SiteNav";
import { Footer2 } from "@/components/comp2/Footer2";
import { ArticlePage } from "@/components/resources/Article";
import { articleBodies } from "@/components/resources/articlesData";
import { resources } from "@/components/resources/resourcesData";

const articles = resources.filter((r) => r.slug && articleBodies[r.slug]);

export function generateStaticParams() {
  return articles.map((r) => ({ slug: r.slug! }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const r = articles.find((a) => a.slug === slug);
  if (!r) return {};
  return { title: `${r.title} | MWC`, description: r.summary };
}

export default async function Article({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = articles.find((a) => a.slug === slug);
  if (!r) notFound();
  // the other articles, newest first, three at most
  const similar = articles.filter((a) => a.slug !== slug).slice(0, 3);
  return (
    <>
      <SiteNav v2 />
      <main>
        <ArticlePage r={r} body={articleBodies[slug]} similar={similar} />
      </main>
      <Footer2 logoV2 />
    </>
  );
}
