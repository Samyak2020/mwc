"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { allServices as s } from "@/components/services/allServicesData";
import { Arrow } from "@/components/ui/Arrow";
import { CriticalPath } from "@/components/services/drafts/frontend-design/CriticalPath";
import { PHOTO_QUALITY, duration, ease, heroSequence, stagger } from "@/lib/motion";

// All Services, frontend-design draft: "the critical path".
// The page borrows the vernacular of a project schedule. Eight short bars
// under the title stand for the eight Workstreams; each Workstream row marks
// its own place in that set; the process is drawn as a schedule whose
// activities overlap and hand off along a sky critical path. Everything else
// stays quiet: paper, ink, one photo, plain rows.

const h2 = "display text-[34px] sm:text-[44px] lg:fs-u-64";
const body = "text-base leading-[1.6] text-fg/75 sm:text-[17px] lg:fs-u-18";
const nudge =
  "transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] motion-reduce:transition-none";

/* ------------------------------------------------------------ hero */

function EightBars() {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden className="flex gap-1.5 sm:gap-2">
      {Array.from({ length: 8 }, (_, i) => (
        <motion.span
          key={i}
          className="h-[6px] flex-1 origin-left rounded-[2px] bg-navy"
          initial={reduce ? false : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: duration.slow, ease: ease.out, delay: heroSequence.headlineDelay + i * stagger }}
        />
      ))}
    </div>
  );
}

function Hero() {
  return (
    <section data-nav-theme="light" className="shell pt-[112px] lg:pt-u-176">
      <h1 className="display text-[38px] sm:text-[60px] lg:w-u-1180 lg:fs-u-96">{s.h1}</h1>
      <div className="mt-8 lg:mt-u-48">
        <EightBars />
      </div>

      <div className="mt-10 grid gap-10 lg:mt-u-64 lg:grid-cols-12 lg:items-end lg:gap-x-u-32">
        <div className="relative aspect-[3/2] overflow-hidden bg-navy lg:col-span-7">
          <Image
            src="/resources/field-oversight.jpg"
            alt="An MWC field lead in a hard hat and safety vest inspecting valves on site"
            fill
            priority
            sizes="(min-width: 1024px) 58vw, 100vw"
            quality={PHOTO_QUALITY}
            className="object-cover"
          />
        </div>
        <figure className="lg:col-span-5 lg:pb-u-8">
          <blockquote className="text-[21px] leading-[1.35] font-medium tracking-[-0.012em] text-fg sm:text-[24px] lg:fs-u-28">
            <p className="-indent-[0.42em]">“{s.quoteTop.quote}”</p>
          </blockquote>
          <figcaption className="mt-6 flex items-center gap-3 text-[15px] text-fg/60">
            <span aria-hidden className="h-px w-8 bg-fg/40" />
            {s.quoteTop.by}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------- letter */

function Letter() {
  const { heading, paragraphs, signature } = s.letter;
  const closing = paragraphs[paragraphs.length - 1];
  return (
    <section
      data-nav-theme="light"
      aria-labelledby="fd-letter"
      className="shell grid gap-10 pt-24 lg:grid-cols-12 lg:gap-x-u-32 lg:pt-u-176"
    >
      <h2 id="fd-letter" className={`${h2} lg:col-span-4`}>
        {heading}
      </h2>
      <div className="lg:col-span-6 lg:col-start-6">
        <div className="flex max-w-[62ch] flex-col gap-6 text-[17px] leading-[1.65] text-fg/80 lg:fs-u-19">
          {paragraphs.slice(0, -1).map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
          <p className="text-[21px] leading-[1.35] font-medium tracking-[-0.01em] text-fg lg:fs-u-24">{closing}</p>
        </div>
        <div className="mt-10 border-t border-fg/15 pt-5">
          <p className="font-display text-lg font-semibold text-fg">{signature.name}</p>
          <p className="mt-1 text-[15px] text-fg/60">{signature.role}</p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------ workstreams */

/** Which of the eight this is: one filled segment in a row of eight. */
function Position({ index, total }: { index: number; total: number }) {
  return (
    <span aria-hidden className="flex w-16 gap-[3px]">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`h-[4px] flex-1 rounded-[1px] ${i === index ? "bg-navy" : "bg-fg/[0.12]"}`} />
      ))}
    </span>
  );
}

function Workstreams() {
  const w = s.workstreams;
  return (
    <section
      data-nav-theme="light"
      aria-labelledby="fd-workstreams"
      className="shell pt-24 lg:pt-u-176"
    >
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-x-u-32">
        <h2 id="fd-workstreams" className={`${h2} lg:col-span-5`}>
          {w.heading}
        </h2>
        <p className={`${body} max-w-[62ch] lg:col-span-6 lg:col-start-7 lg:self-end`}>{w.intro}</p>
      </div>

      <ul className="mt-12 border-b border-fg/15 lg:mt-u-80">
        {w.items.map((item, i) => (
          <li key={item.lead} className="border-t border-fg/15">
            <Link
              href={item.href ?? "#"}
              className="group grid grid-cols-[1fr_auto] gap-x-6 gap-y-3 py-6 lg:grid-cols-12 lg:items-start lg:gap-x-u-32 lg:py-u-32"
            >
              <span className="flex flex-col gap-3 lg:col-span-5">
                <Position index={i} total={w.items.length} />
                <span className="font-display text-[22px] leading-[1.15] font-semibold tracking-[-0.015em] text-fg transition-colors duration-[var(--duration-base)] group-hover:text-navy lg:fs-u-30">
                  {item.lead}
                </span>
              </span>
              <span className="col-span-2 row-start-2 max-w-[58ch] text-base leading-[1.6] text-fg/75 lg:col-span-5 lg:col-start-6 lg:row-start-auto lg:pt-[calc(16px+var(--u)*6)] lg:fs-u-17">
                {item.text}
              </span>
              <span className="col-start-2 row-start-1 self-end text-navy lg:col-span-1 lg:col-start-12 lg:row-start-auto lg:self-start lg:justify-self-end lg:pt-[calc(16px+var(--u)*8)]">
                <Arrow className={`${nudge} group-hover:translate-x-1`} />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-8 flex flex-col gap-4 lg:mt-u-40 lg:flex-row lg:items-baseline lg:gap-x-u-32">
        <p className="text-[15px] text-fg/60">{w.alsoLabel}</p>
        <ul className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-8">
          {w.also.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="group inline-flex items-center gap-2 text-base font-semibold text-navy underline decoration-navy/30 underline-offset-4 hover:decoration-navy"
              >
                {l.label}
                <Arrow width={14} className={`${nudge} group-hover:translate-x-1`} />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------- visibility */

function Visibility() {
  const v = s.visibility;
  return (
    <section
      data-nav-theme="dark"
      aria-labelledby="fd-visibility"
      className="mt-24 bg-deep py-20 text-bg lg:mt-u-176 lg:pt-u-144 lg:pb-u-144"
    >
      <div className="shell">
        <h2 id="fd-visibility" className={`${h2} max-w-[18ch]`}>
          {v.heading}
        </h2>
        <p className="mt-8 max-w-[62ch] text-base leading-[1.6] text-bg/75 sm:text-[17px] lg:mt-u-40 lg:fs-u-18">
          {v.intro}
        </p>
        <ul className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:mt-u-80 lg:grid-cols-3 lg:gap-x-u-32 lg:gap-y-u-64">
          {v.items.map((item) => (
            <li key={item.lead} className="border-t border-sky/50 pt-5">
              <h3 className="font-display text-lg leading-[1.25] font-semibold text-bg lg:fs-u-21">{item.lead}</h3>
              <p className="mt-2 max-w-[48ch] text-[15px] leading-[1.6] text-bg/70 lg:fs-u-16">{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------- process */

function Process() {
  return (
    <section data-nav-theme="light" aria-labelledby="fd-process" className="shell pt-24 lg:pt-u-176">
      <h2 id="fd-process" className={h2}>
        {s.process.heading}
      </h2>
      <CriticalPath steps={s.process.steps} />
    </section>
  );
}

/* ------------------------------------------------------------- work */

function Work() {
  const w = s.work;
  return (
    <section
      data-nav-theme="light"
      aria-labelledby="fd-work"
      className="shell grid gap-10 pt-24 lg:grid-cols-12 lg:gap-x-u-32 lg:pt-u-176"
    >
      <h2 id="fd-work" className={`${h2} lg:col-span-4`}>
        {w.heading}
      </h2>
      <ul className="border-b border-fg/15 lg:col-span-7 lg:col-start-6">
        {w.links.map((l) => (
          <li key={l.href} className="border-t border-fg/15">
            <Link href={l.href} className="group flex items-center justify-between gap-6 py-5 lg:py-u-24">
              <span className="font-display text-[20px] leading-[1.2] font-semibold tracking-[-0.015em] text-fg transition-colors duration-[var(--duration-base)] group-hover:text-navy sm:text-[24px] lg:fs-u-30">
                {l.label}
              </span>
              <span className="text-navy">
                <Arrow className={`${nudge} group-hover:translate-x-1`} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------------------------------------------------- quote and cta */

function BottomQuote() {
  return (
    <section data-nav-theme="light" className="shell pt-24 pb-24 lg:pt-u-176 lg:pb-u-176">
      <figure className="lg:grid lg:grid-cols-12 lg:gap-x-u-32">
        <blockquote className="text-[24px] leading-[1.3] font-medium tracking-[-0.015em] text-fg sm:text-[32px] lg:col-span-9 lg:col-start-2 lg:fs-u-40">
          <p className="-indent-[0.42em]">“{s.quoteBottom.quote}”</p>
        </blockquote>
        <figcaption className="mt-8 flex items-center gap-3 text-[15px] text-fg/60 lg:col-span-9 lg:col-start-2">
          <span aria-hidden className="h-px w-8 bg-fg/40" />
          {s.quoteBottom.by}
        </figcaption>
      </figure>
    </section>
  );
}

function Cta() {
  const c = s.cta;
  return (
    <section data-nav-theme="dark" aria-labelledby="fd-cta" className="bg-navy py-20 text-bg lg:pt-u-144 lg:pb-u-144">
      <div className="shell flex flex-col items-start gap-10 lg:flex-row lg:items-end lg:justify-between lg:gap-u-64">
        <h2 id="fd-cta" className="display max-w-[16ch] text-[34px] sm:text-[48px] lg:fs-u-72">
          {c.heading}
        </h2>
        <Link
          href={c.button.href}
          className="cta btn btn-raised shrink-0 bg-sky px-6 py-4 text-base leading-[1.1] font-semibold text-white [--btn-fill:var(--color-deep)] [--btn-ink:var(--color-bg)]"
        >
          {c.button.label}
        </Link>
      </div>
    </section>
  );
}

export function FrontendDesign() {
  return (
    <>
      <Hero />
      <Letter />
      <Workstreams />
      <Visibility />
      <Process />
      <Work />
      <BottomQuote />
      <Cta />
    </>
  );
}
