"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { useHubArrival } from "@/components/motion/hubZoom";
import { Rise } from "@/components/motion/Rise";
import { Blueprint } from "@/components/nav/Blueprint";
import { Arrow } from "@/components/ui/Arrow";
import { duration, ease, focusIn, PHOTO_QUALITY } from "@/lib/motion";
import { HairlineFigure } from "../draft6/hairline/HairlineFigure";
import { WsDefs } from "../draft6/WsDefs";
import { h2 } from "../draft6/shared";
import { HeroHub } from "../draft6/HeroHub";
import { ServiceIcon, SERVICES } from "../ServiceHub";
import { BRANCHES } from "./serviceBranches";
import { PROJECTS, type ServicePageData } from "./servicePagesData";

// One service page. The hero is the All Services hero's sister: the service's
// own photo streaked as if shot in motion, multiplied into the sky, the words
// centred and the hub below them with this service on the tile and what it
// covers branching off it. Further down the same photo
// comes into focus, then what the service covers, where it has been done and
// where to go next.

const href = (d: ServicePageData) => `/services/${d.slug}`;
const gap = "pt-24 lg:pt-u-160";

/** the second action: a quiet translucent button beside the navy one */
const ghost =
  "inline-flex items-center gap-[9px] rounded-[4px] border border-bg/30 bg-[rgb(0_20_64/0.3)] px-5 py-3.5 text-left text-[15px] leading-[1.15] font-semibold tracking-[-0.005em] text-bg transition-colors duration-[var(--duration-base)] hover:border-bg/55 hover:bg-[rgb(0_20_64/0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bg sm:px-6 sm:py-4 sm:text-base";

// the overviews open from here once their PDFs are supplied; until then the
// button goes to the library. data-track names the click for analytics
const DOWNLOADS = "/client-resources";

/** the hub's tile on a service page: the service's icon and name */
function ServiceTile({ d }: { d: ServicePageData }) {
  return (
    <span className="hub-service-face">
      <ServiceIcon href={href(d)} />
      <span>{d.name}</span>
    </span>
  );
}

function Hero({ d }: { d: ServicePageData }) {
  const reduce = useReducedMotion();
  const me = SERVICES.find((s) => s.href === href(d))!;
  const { play } = useHubArrival(); // from All Services, the words wait for the camera
  const rise = (delay: number) => (reduce ? {} : { initial: { opacity: 0, y: 12 }, animate: play && { opacity: 1, y: 0, transition: { duration: duration.slow, ease: ease.out, delay } } });
  return (
    <header data-hero data-nav-theme="dark" data-nav-clear="" className="transition-grid relative isolate flex min-h-svh flex-col overflow-hidden bg-sky text-bg">
      <Image
        src={me.photo}
        alt=""
        fill
        priority
        sizes="(max-aspect-ratio: 8/5) 160vh, 100vw"
        quality={75}
        className="-z-10 object-cover opacity-75 mix-blend-multiply"
        style={{ objectPosition: me.focus }}
      />
      {/* keeps a bright photo calm behind the words */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(0_40_110/0.5),rgb(0_40_110/0.28)_45%,transparent_80%)]" />
      <div className="shell flex flex-1 flex-col items-center pt-[clamp(88px,13svh,150px)] pb-[clamp(28px,5svh,64px)] text-center">
        <motion.h1
          {...rise(0)}
          className="max-w-[20ch] font-display text-[clamp(30px,min(8.6vw,5.4svh),48px)] leading-[1.08] font-semibold tracking-[-0.025em] text-balance lg:max-w-[30ch] lg:text-[clamp(34px,min(4.17vw,7.2svh),60px)]"
        >
          {d.h1}
        </motion.h1>
        <motion.p {...rise(0.08)} className="mt-[clamp(12px,2.2svh,24px)] max-w-[44ch] text-[17px] leading-[1.45] text-balance text-bg lg:max-w-[70ch] lg:text-[clamp(17px,2.3svh,20px)]">
          {/* a hyphenated word stays on one line */}
          {d.sub.replace(/-/g, "\u2011")}
        </motion.p>
        <motion.div {...rise(0.16)} className="mt-[clamp(16px,3.2svh,36px)] flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          <a
            href="/contact"
            className="cta btn btn-dark btn-raised flex items-center gap-[9px] bg-navy px-5 py-3.5 text-left text-[15px] leading-[1.15] font-semibold tracking-[-0.005em] text-bg sm:px-6 sm:py-4 sm:text-base"
          >
            {d.cta}
            <Arrow />
          </a>
          <a href={DOWNLOADS} data-track={`overview:${d.slug}`} className={ghost}>
            {d.download}
            <Arrow width={16} />
          </a>
        </motion.div>
        <HeroHub className="hub-service" tile={<ServiceTile d={d} />} items={BRANCHES[d.slug]} />
      </div>
    </header>
  );
}

function Outcomes({ d }: { d: ServicePageData }) {
  if (!d.outcomes) return null;
  return (
    <section data-nav-theme="light" aria-labelledby="sv-outcomes" className={`shell ${gap}`}>
      <div className="grid gap-x-u-72 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <h2 id="sv-outcomes" className={h2}>
          {d.outcomes.heading}
        </h2>
        <ul className="border-t border-fg/15">
          {d.outcomes.items.map(([lead, rest], i) => (
            <Rise as="li" key={lead} order={i} className="grid items-baseline gap-x-10 gap-y-2 border-b border-fg/15 py-6 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:py-8">
              {/* one size on every service page, whatever the line's length */}
              <span className="font-display text-[32px] leading-[1.08] font-semibold tracking-[-0.025em] text-balance text-navy lg:fs-u-44">
                {lead}{" "}
              </span>
              <span className="max-w-[38ch] text-lg leading-[1.45] text-pretty text-fg/70">{rest}</span>
            </Rise>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** the hero's photo again, coming out of its blur as it enters the screen */
function Story({ d }: { d: ServicePageData }) {
  const reduce = useReducedMotion();
  const s = d.story;
  return (
    <section data-nav-theme="light" aria-labelledby={s.heading ? "sv-story" : undefined} aria-label={s.heading ? undefined : d.name} className={`shell ${gap}`}>
      <div className="grid items-end gap-x-u-72 gap-y-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <div className="relative aspect-[8/5] overflow-hidden rounded-[4px] bg-[#e3e9f2] max-sm:-mx-4 max-sm:rounded-none">
          <Image src={`/services/story/${d.slug}.jpg`} alt={s.alt} fill sizes="(min-width: 1024px) 60vw, 100vw" quality={PHOTO_QUALITY} className="object-cover" />
          {!reduce && (
            <motion.div aria-hidden className="absolute inset-0" initial={{ opacity: 1 }} whileInView={{ opacity: 0 }} viewport={{ once: true, amount: 0.45 }} transition={focusIn}>
              <Image src={`/services/motion/${d.slug}.jpg`} alt="" fill sizes="(min-width: 1024px) 60vw, 100vw" quality={75} className="object-cover" />
            </motion.div>
          )}
        </div>
        <div>
          {s.heading && (
            <h2 id="sv-story" className={h2}>
              {s.heading}
            </h2>
          )}
          <Rise as="p" className={`leading-[1.6] text-pretty text-fg/70 ${s.heading ? "mt-5 text-lg lg:mt-6" : "text-xl lg:fs-u-24 lg:leading-[1.5]"}`}>
            {s.text}
          </Rise>
        </div>
      </div>
    </section>
  );
}

function Points({ items }: { items: string[] }) {
  return (
    <ul>
      {items.map((t, i) => {
        // "Electrical: power system, ..." reads as a term and its detail
        const m = t.match(/^([A-Z][a-z]+(?: phase)?:) (.+)$/);
        return (
          <Rise as="li" key={t} order={Math.min(i, 2)} className="flex gap-4 border-t border-fg/12 py-5 text-lg leading-[1.45] text-pretty first:border-t-0 first:pt-0">
            <svg aria-hidden viewBox="0 0 20 20" className="mt-[3px] size-5 shrink-0 text-navy" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 10.500l4 4 8-9" />
            </svg>
            <span>
              {m ? (
                <>
                  <strong className="font-semibold">{m[1]}</strong> <span className="text-fg/70">{m[2]}</span>
                </>
              ) : (
                t
              )}
            </span>
          </Rise>
        );
      })}
    </ul>
  );
}

function Figure({ d }: { d: ServicePageData }) {
  return (
    <div className="relative isolate">
      {/* the plans underneath, as on the All Services cards */}
      <svg viewBox="0 0 400 320" aria-hidden className="absolute inset-0 -z-10 size-full">
        <g mask="url(#wsg-mask)">
          <Blueprint
            ox={200}
            oy={170}
            scale={1.3}
            variant={SERVICES.findIndex((v) => v.href === href(d)) % 8}
            sheet={{ x0: -185, y0: -185, x1: 185, y1: 185 }}
            ink="#3f6db3"
            paper="#2089d8"
            paperOpacity={0.05}
          />
        </g>
      </svg>
      <HairlineFigure name={d.scope.figure} className="ws-figure mx-auto w-full max-w-[520px]" />
    </div>
  );
}

function Scope({ d }: { d: ServicePageData }) {
  const s = d.scope;
  return (
    <section data-nav-theme="light" aria-labelledby="sv-scope" className={`shell ${gap}`}>
      <WsDefs />
      <div className="grid gap-x-u-72 gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 id="sv-scope" className={h2}>
            {s.heading}
          </h2>
          <div className="mt-6 max-lg:mx-auto max-lg:max-w-[420px] lg:mt-10">
            <Figure d={d} />
          </div>
        </div>
        <div>
          {s.items && <Points items={s.items} />}
          {s.groups?.map((g) => (
            <div key={g.label} className="mt-12 first:mt-0">
              <h3 className="mb-6 text-xl leading-[1.25] font-semibold tracking-[-0.01em] lg:text-2xl">{g.label}</h3>
              <Points items={g.items} />
            </div>
          ))}
          {s.note && (
            <Rise as="p" className="mt-3 border-t border-fg/12 pt-6 text-lg leading-[1.5] font-semibold text-pretty">
              {s.note}
            </Rise>
          )}
        </div>
      </div>
    </section>
  );
}

function Projects({ d }: { d: ServicePageData }) {
  const items = d.projects.items;
  const one = items.length === 1;
  return (
    <section data-nav-theme="light" aria-labelledby="sv-projects" className={`shell ${gap}`}>
      <h2 id="sv-projects" className={`${h2} max-w-[18ch] lg:max-w-[24ch]`}>
        {d.projects.heading}
      </h2>
      <ul className={`mt-10 grid gap-x-6 gap-y-12 lg:mt-u-72 ${one ? "" : "md:grid-cols-3"}`}>
        {items.map((it, i) => {
          const p = PROJECTS[it.project];
          return (
            <Rise as="li" key={it.text} order={i}>
              <a
                href={p.href}
                className={`cta group block rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky ${one ? "grid items-center gap-x-u-72 gap-y-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]" : ""}`}
              >
                <span className={`relative block overflow-hidden rounded-[4px] bg-[#e3e9f2] ${one ? "aspect-[16/9]" : "aspect-[4/3]"}`}>
                  <Image
                    src={it.image}
                    alt=""
                    fill
                    sizes={one ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 768px) 33vw, 100vw"}
                    quality={PHOTO_QUALITY}
                    className="object-cover transition-transform duration-[var(--duration-slow)] ease-out group-hover:scale-[1.03]"
                  />
                </span>
                <span className="block">
                  <span
                    className={`flex items-start justify-between gap-4 text-xl leading-[1.25] font-semibold tracking-[-0.01em] transition-colors duration-[var(--duration-base)] group-hover:text-navy ${one ? "lg:text-[28px]" : "mt-5"}`}
                  >
                    {p.label}
                    <span className="mt-1 shrink-0 text-fg/50 group-hover:text-navy">
                      <Arrow width={16} />
                    </span>
                  </span>
                  <span className="mt-2.5 block max-w-[46ch] text-[17px] leading-[1.5] text-pretty text-fg/70">{it.text}</span>
                </span>
              </a>
            </Rise>
          );
        })}
      </ul>
    </section>
  );
}

function Related({ d }: { d: ServicePageData }) {
  return (
    <section data-nav-theme="light" aria-labelledby="sv-related" className={`shell ${gap}`}>
      <div className="grid gap-x-u-72 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <h2 id="sv-related" className="text-2xl leading-[1.2] font-semibold tracking-[-0.015em] lg:text-[28px]">
          {d.related.label}
        </h2>
        <ul className="border-t border-fg/15">
          {d.related.links.map((l) => (
            <li key={l.href} className="border-b border-fg/15">
              <a
                href={l.href}
                className="cta group flex items-center gap-4 py-5 text-xl leading-[1.25] font-medium transition-colors duration-[var(--duration-base)] hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky lg:text-2xl"
              >
                <span className="text-navy [&>svg]:size-7">
                  <ServiceIcon href={l.href} />
                </span>
                {l.label}
                <span className="ml-auto text-fg/50 group-hover:text-navy">
                  <Arrow />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function ServicePage({ data: d }: { data: ServicePageData }) {
  return (
    <>
      <Hero key={d.slug} d={d} />
      <Outcomes d={d} />
      <Story d={d} />
      <Scope d={d} />
      <Projects d={d} />
      <Related d={d} />
    </>
  );
}
