"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useRef } from "react";
import { allServices as d } from "@/components/services/allServicesData";
import { AboutQuote } from "@/components/about/About";
import { Line, RevealHeading } from "@/components/motion/LineReveal";
import { Rise } from "@/components/motion/Rise";
import { Arrow } from "@/components/ui/Arrow";
import { duration, ease } from "@/lib/motion";
import { HeroSchedule } from "./schedule/HeroSchedule";
import { ProcessGantt } from "./schedule/ProcessGantt";
import { gridLinesInk, lines } from "./schedule/shared";

// All Services, draft "The Schedule": the page borrows the look of a P6 /
// Gantt schedule, drawn with restraint. A deep-navy hero with a quiet
// schedule of the eight workstreams; workstreams as activity rows; the
// visibility points as ruled cells; "From Kickoff to Closeout" as the
// moment, a Gantt on the control-room navy with the critical path threading
// the bars. All copy comes from allServicesData.

const H2 = "display text-[40px] sm:text-[56px] lg:fs-u-64";

function Heading({ id, text, className = "", max = 20 }: { id: string; text: string; className?: string; max?: number }) {
  return (
    <RevealHeading id={id} className={`${H2} ${className}`}>
      {lines(text, max).map((l) => (
        <Line key={l} className="block">
          {l}
        </Line>
      ))}
    </RevealHeading>
  );
}

export function Schedule() {
  return (
    <>
      <Hero />
      <AboutQuote quote={d.quoteTop.quote} by={d.quoteTop.by} spacing="pt-24 lg:pt-u-160" />
      <Letter />
      <Workstreams />
      <Visibility />
      <Process />
      <Work />
      <AboutQuote dark quote={d.quoteBottom.quote} by={d.quoteBottom.by} gap="mt-24 lg:mt-u-160" />
      <Cta />
    </>
  );
}

/* ------------------------------------------------------------------ hero */

function Hero() {
  return (
    <header data-nav-theme="dark" className="relative overflow-hidden bg-deep text-bg">
      <div className="shell pt-28 pb-16 lg:pt-[calc(var(--u)*170)] lg:pb-u-104">
        <RevealHeading as="h1" trigger="load" className="display max-w-[1100px] text-[34px] sm:text-[52px] lg:fs-u-72">
          {lines(d.h1, 26).map((l) => (
            <Line key={l} className="block">
              {l}
            </Line>
          ))}
        </RevealHeading>
        <div className="mt-12 lg:mt-u-80">
          <HeroSchedule labels={d.workstreams.items.map((w) => w.lead)} />
        </div>
      </div>
    </header>
  );
}

/* ---------------------------------------------------------------- letter */

function Letter() {
  const l = d.letter;
  return (
    <section
      data-nav-theme="light"
      aria-labelledby="letter-heading"
      className="shell grid gap-10 pt-24 lg:grid-cols-[calc(var(--u)*520)_minmax(0,1fr)] lg:gap-u-96 lg:pt-u-160"
    >
      <Heading id="letter-heading" text={l.heading} max={14} className="lg:sticky lg:top-28 lg:self-start" />
      <div className="max-w-[680px]">
        <div className="flex flex-col gap-6 text-lg leading-[1.55] tracking-[-0.005em] text-fg/85 lg:fs-u-20">
          {l.paragraphs.map((p, i) => (
            <Rise as="p" key={i} order={i}>
              {p}
            </Rise>
          ))}
        </div>
        <Rise className="mt-10 border-t border-fg/15 pt-6 lg:mt-u-56">
          <p className="text-lg leading-[1.3] font-semibold tracking-[-0.01em]">{l.signature.name}</p>
          <p className="mt-1 text-base text-fg/65">{l.signature.role}</p>
        </Rise>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------- workstreams */

// the row's activity bar: a navy rule draws across the foot on hover/focus
const rowBar =
  "pointer-events-none absolute inset-x-0 -bottom-px h-[2px] origin-left scale-x-0 bg-navy transition-transform duration-[var(--duration-base)] ease-[var(--ease-out)] group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none";

function Workstreams() {
  const w = d.workstreams;
  const n = w.items.length;
  return (
    <section data-nav-theme="light" aria-labelledby="workstreams-heading" className="shell pt-24 lg:pt-u-160">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_calc(var(--u)*620)] lg:items-end lg:gap-u-96">
        <Heading id="workstreams-heading" text={w.heading} />
        <Rise as="p" className="max-w-[620px] text-lg leading-[1.55] text-fg/80 lg:fs-u-20">
          {w.intro}
        </Rise>
      </div>

      <ol className="mt-12 border-b border-fg/20 lg:mt-u-80">
        {w.items.map((item, i) => (
          <Rise as="li" key={item.href} order={i % 4}>
            <a
              href={item.href}
              className="group relative grid grid-cols-[44px_minmax(0,1fr)] gap-x-3 gap-y-2 border-t border-fg/20 py-6 focus-visible:outline-offset-[-2px] md:grid-cols-[56px_minmax(0,0.9fr)_minmax(0,1.3fr)_24px] md:items-baseline md:gap-x-8 lg:py-[calc(var(--u)*32)]"
            >
              <span className="text-[13px] leading-[1.9] tabular-nums text-fg/60">
                {i + 1}/{n}
              </span>
              <h3 className="text-xl leading-[1.2] font-semibold tracking-[-0.015em] transition-colors duration-[var(--duration-base)] group-hover:text-navy sm:text-2xl">
                {item.lead}
              </h3>
              <p className="col-start-2 text-base leading-[1.5] text-fg/75 md:col-start-auto lg:text-lg">{item.text}</p>
              <span className="hidden self-center text-navy md:block">
                <Arrow className="transition-transform duration-[var(--duration-fast)] group-hover:translate-x-1" />
              </span>
              <span aria-hidden className={rowBar} />
            </a>
          </Rise>
        ))}
      </ol>

      <Rise className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-8 lg:mt-u-40">
        <span className="text-base text-fg/65">{w.alsoLabel}</span>
        {w.also.map((a) => (
          <a
            key={a.href}
            href={a.href}
            className="text-base font-medium text-navy underline decoration-navy/30 underline-offset-4 transition-colors duration-[var(--duration-base)] hover:decoration-navy"
          >
            {a.label}
          </a>
        ))}
      </Rise>
    </section>
  );
}

/* ------------------------------------------------------------ visibility */

function Visibility() {
  const v = d.visibility;
  const n = v.items.length;
  return (
    <section data-nav-theme="light" aria-labelledby="visibility-heading" className="shell pt-24 lg:pt-u-160">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_calc(var(--u)*620)] lg:items-end lg:gap-u-96">
        <Heading id="visibility-heading" text={v.heading} />
        <Rise as="p" className="max-w-[620px] text-lg leading-[1.55] text-fg/80 lg:fs-u-20">
          {v.intro}
        </Rise>
      </div>

      {/* ruled cells, like a report panel: no figures, just what is tracked */}
      <ul className="mt-12 grid border-t border-l border-fg/20 sm:grid-cols-2 lg:mt-u-80 lg:grid-cols-3">
        {v.items.map((item, i) => (
          <Rise
            as="li"
            key={item.lead}
            order={i % 3}
            className="flex flex-col border-r border-b border-fg/20 p-6 lg:min-h-[calc(var(--u)*280)] lg:p-[calc(var(--u)*32)]"
          >
            <div className="flex items-center justify-between">
              <span className="text-[13px] tabular-nums text-fg/60">
                {i + 1}/{n}
              </span>
              <span aria-hidden className="block h-[6px] w-6 rounded-[1px] bg-navy" />
            </div>
            <h3 className="mt-8 text-xl leading-[1.2] font-semibold tracking-[-0.015em] lg:mt-auto lg:fs-u-24">
              {item.lead}
            </h3>
            <p className="mt-3 text-base leading-[1.5] text-fg/75">{item.text}</p>
          </Rise>
        ))}
      </ul>
    </section>
  );
}

/* --------------------------------------------------------------- process */

function Process() {
  const p = d.process;
  return (
    <section
      data-nav-theme="dark"
      aria-labelledby="process-heading"
      className="mt-24 bg-deep py-24 text-bg lg:mt-u-160 lg:py-u-160"
    >
      <div className="shell">
        <Heading id="process-heading" text={p.heading} max={16} />
        <div className="mt-12 lg:mt-u-80">
          <ProcessGantt steps={p.steps} />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ see the work */

function Work() {
  const w = d.work;
  return (
    <section
      data-nav-theme="light"
      aria-labelledby="work-heading"
      className="shell grid gap-10 pt-24 lg:grid-cols-[calc(var(--u)*520)_minmax(0,1fr)] lg:gap-u-96 lg:pt-u-160"
    >
      <Heading id="work-heading" text={w.heading} max={10} className="lg:sticky lg:top-28 lg:self-start" />
      <ul className="border-b border-fg/20">
        {w.links.map((l, i) => (
          <Rise as="li" key={l.href} order={i % 4}>
            <a
              href={l.href}
              className="group relative flex items-center justify-between gap-6 border-t border-fg/20 py-5 focus-visible:outline-offset-[-2px] lg:py-[calc(var(--u)*24)]"
            >
              <span className="text-xl leading-[1.25] font-medium tracking-[-0.015em] transition-colors duration-[var(--duration-base)] group-hover:text-navy sm:text-2xl lg:fs-u-28">
                {l.label}
              </span>
              <span className="shrink-0 text-navy">
                <Arrow className="transition-transform duration-[var(--duration-fast)] group-hover:translate-x-1" />
              </span>
              <span aria-hidden className={rowBar} />
            </a>
          </Rise>
        ))}
      </ul>
    </section>
  );
}

/* ------------------------------------------------------------------- cta */

// One last schedule row: the bar runs to the finish milestone, then the ask.
function Cta() {
  const row = useRef<HTMLDivElement>(null);
  const inView = useInView(row, { once: true, margin: "0px 0px -15% 0px" });
  const reduce = useReducedMotion();
  const drawn = reduce || inView;
  const t = (delay: number) => (reduce ? { duration: 0 } : { duration: duration.slow * 2, ease: ease.inOut, delay });

  return (
    <section
      data-nav-theme="light"
      aria-labelledby="cta-heading"
      className="shell pt-24 pb-24 lg:pt-u-160 lg:pb-u-160"
    >
      <Heading id="cta-heading" text={d.cta.heading} max={24} className="max-w-[1100px]" />

      <div ref={row} aria-hidden className="relative mt-12 h-12 border-y border-fg/15 lg:mt-u-80" style={gridLinesInk(0.08)}>
        <motion.span
          className="absolute top-[calc(50%-6px)] left-0 block h-3 w-[90%] origin-left rounded-[2px] bg-navy"
          initial={reduce ? false : { scaleX: 0 }}
          animate={drawn ? { scaleX: 1 } : { scaleX: 0 }}
          transition={t(0)}
        />
        <motion.span
          className="absolute top-[calc(50%-8px)] left-[94%] block size-4 -translate-x-1/2 rotate-45 bg-sky"
          initial={reduce ? false : { opacity: 0, scale: 0 }}
          animate={drawn ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0 }}
          transition={reduce ? { duration: 0 } : { duration: duration.base, ease: ease.out, delay: duration.slow * 2 }}
        />
      </div>

      <Rise delay={0.2} className="mt-10 flex lg:mt-u-56">
        <a
          href={d.cta.button.href}
          className="cta btn btn-raised flex items-center justify-center gap-[9px] bg-navy px-6 py-4 text-base leading-[1.1] font-semibold tracking-[-0.005em] text-bg [--btn-fill:var(--color-night)] [--btn-ink:var(--color-bg)]"
        >
          {d.cta.button.label}
          <Arrow />
        </a>
      </Rise>
    </section>
  );
}
