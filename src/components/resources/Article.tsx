import Image from "next/image";
import { Rise } from "@/components/motion/Rise";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { PHOTO_QUALITY } from "@/lib/motion";
import type { ArticleBody, Block } from "./articlesData";
import { Photo, RegisterLine } from "./Resources";
import { href, type Resource } from "./resourcesData";

// An article (after zettafleet.com/blog): one reading column on the site's
// paper ground. Breadcrumbs, the date and read time, the title and a lead
// line, the photograph at the column's width, then the body: paragraphs,
// subheads, ruled lists, a pull quote and captioned figures. Similar articles
// close the page in the resources list's card style.

/** "October 21, 2026" → "2026-10-21", for the time element */
function isoDate(d: string) {
  const t = new Date(d);
  if (Number.isNaN(t.getTime())) return undefined;
  const p = (n: number) => String(n).padStart(2, "0");
  return `${t.getFullYear()}-${p(t.getMonth() + 1)}-${p(t.getDate())}`;
}

/** the reading column: about 70 characters of body text */
const col = "mx-auto w-full max-w-[720px]";

function Body({ b }: { b: Block }) {
  if ("p" in b) return <p>{b.p}</p>;
  if ("h2" in b)
    return <h2 className="pt-6 text-[26px] leading-[1.2] font-semibold tracking-[-0.015em] text-balance text-fg sm:text-[30px]">{b.h2}</h2>;
  if ("list" in b)
    return (
      <ul className="flex flex-col gap-3">
        {b.list.map((item) => (
          <li key={item} className="flex gap-4">
            <span aria-hidden className="mt-[0.7em] size-1.5 shrink-0 bg-sky" />
            {item}
          </li>
        ))}
      </ul>
    );
  if ("quote" in b)
    return (
      <figure className="my-4 border-y border-fg/15 py-8">
        {/* a pull quote repeats a line of the article; quotation marks only when someone is quoted */}
        <blockquote className="text-[24px] leading-[1.3] font-medium tracking-[-0.015em] text-balance text-navy sm:text-[28px]">
          {b.by ? `“${b.quote}”` : b.quote}
        </blockquote>
        {b.by && <figcaption className="mt-4 text-sm text-fg/55">{b.by}</figcaption>}
      </figure>
    );
  return (
    <figure className="my-4">
      <div className="relative aspect-[3/2] overflow-hidden rounded-[4px] bg-[#e6e9ee]">
        <Image src={b.figure} alt={b.caption} fill sizes="(min-width: 768px) 720px, 100vw" quality={PHOTO_QUALITY} className="object-cover" />
      </div>
      <figcaption className="mt-3 text-sm leading-[1.5] text-fg/55">{b.caption}</figcaption>
    </figure>
  );
}

export function ArticlePage({ r, body, similar }: { r: Resource; body: ArticleBody; similar: Resource[] }) {
  return (
    <>
      <article data-nav-theme="light" data-nav-solid="" aria-labelledby="article-title" className="shell bg-bg pt-28 pb-20 text-fg lg:pt-[calc(var(--u)*152)] lg:pb-u-120">
        <header className={col}>
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Client Resources", href: "/client-resources" },
              { label: "Articles", href: "/client-resources?category=Articles" },
              { label: r.title },
            ]}
          />
          <Rise>
            <p className="mt-10 flex items-center gap-2 text-sm text-fg/55 tabular-nums lg:mt-u-56">
              <time dateTime={isoDate(r.date)}>{r.date}</time>
              <span aria-hidden className="size-[3px] rounded-full bg-fg/30" />
              <span>{body.read}</span>
            </p>
            <h1 id="article-title" className="mt-4 text-[34px] leading-[1.1] font-semibold tracking-[-0.025em] text-balance sm:text-[44px] lg:text-[52px]">
              {r.title}
            </h1>
            <p className="mt-6 text-xl leading-[1.5] text-pretty text-fg/70">{r.summary}</p>
          </Rise>
        </header>

        <div className={`${col} relative mt-10 aspect-[16/10] overflow-hidden rounded-[4px] bg-[#e6e9ee] lg:mt-u-56`}>
          <Image src={r.image} alt="" fill priority sizes="(min-width: 768px) 720px, 100vw" quality={PHOTO_QUALITY} className="object-cover" />
        </div>

        <div className={`${col} mt-10 flex flex-col gap-6 text-[18px] leading-[1.65] text-pretty text-fg/80 lg:mt-u-56`}>
          {body.blocks.map((b, i) => (
            <Body key={i} b={b} />
          ))}
        </div>
      </article>

      {similar.length > 0 && (
        <section data-nav-theme="light" aria-labelledby="similar-title" className="border-t border-fg/10 bg-bg pt-16 pb-24 text-fg lg:pt-u-96 lg:pb-u-160">
          <div className="shell">
            <h2 id="similar-title" className="display text-[36px] sm:text-[48px] lg:fs-u-48">
              Similar Articles
            </h2>
            <ul className="mt-10 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:mt-u-56 lg:grid-cols-3 lg:gap-x-[calc(var(--u)*32)]">
              {similar.map((s) => (
                <li key={s.title}>
                  <a href={href(s)} className="group flex h-full flex-col outline-none">
                    <div className="[&>div]:aspect-[3/2]">
                      <Photo r={s} sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 100vw" />
                    </div>
                    <RegisterLine r={s} className="mt-5" />
                    <h3 className="mt-3 text-xl leading-[1.25] font-semibold tracking-[-0.01em] text-balance transition-colors duration-[var(--duration-fast)] group-hover:text-navy group-focus-visible:text-navy">
                      {s.title}
                    </h3>
                    <span className="mt-2 line-clamp-2 block text-base leading-[1.55] text-pretty text-fg/65">{s.summary}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
