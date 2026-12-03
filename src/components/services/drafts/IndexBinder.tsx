"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { allServices as d } from "@/components/services/allServicesData";
import { AboutQuote } from "@/components/about/About";
import { Cta4 } from "@/components/comp4/Cta4";
import { Line, RevealHeading } from "@/components/motion/LineReveal";
import { Rise } from "@/components/motion/Rise";
import { Arrow } from "@/components/ui/Arrow";
import { duration, ease, heroSequence, timeline } from "@/lib/motion";

// All Services draft, "The Workstream Index": the page reads like a technical
// binder. A numbered register of the eight Workstreams under the title, a
// signed letter on paper, then one ruled entry per Workstream beside a sticky
// index that follows the reading position (a pinned chip row on phones).

const WS = d.workstreams.items;
const N = WS.length;
const entryId = (i: number) => `ws-${i + 1}`;
const IDS = WS.map((_, i) => entryId(i));

// Glide to a Workstream entry (Lenis when present), then hand focus to its
// title so keyboard users continue from there.
function jumpTo(i: number, reduce: boolean | null) {
  const el = document.getElementById(entryId(i));
  if (!el) return;
  const desktop = window.matchMedia("(min-width: 1024px)").matches;
  // below lg the chip row is pinned under the nav as well
  const offset = desktop ? -100 : -136;
  const lenis = (window as unknown as { __lenis?: { scrollTo: (t: HTMLElement, o?: object) => void } }).__lenis;
  if (lenis) lenis.scrollTo(el, { offset });
  else el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  el.querySelector<HTMLElement>("[data-entry-title]")?.focus({ preventScroll: true });
}

// The entry whose top has passed just under the nav is the
// one being read.
function useActiveEntry() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const els = IDS.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    // the last entry whose top has passed just under the nav is the one being read
    let raf = 0;
    const pick = () => {
      raf = 0;
      let i = 0;
      els.forEach((el, k) => {
        if (el.getBoundingClientRect().top <= 140) i = k;
      });
      setActive(i);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(pick);
    };
    pick();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return active;
}

// Break a heading from the data into display lines after the given word
// counts, so the words stay exactly as written.
function lines(text: string, ...breaks: number[]) {
  const words = text.split(" ");
  const at = [0, ...breaks, words.length];
  return at.slice(1).map((end, i) => words.slice(at[i], end).join(" "));
}

const counter = "tabular-nums text-sm leading-[1.3] font-medium text-navy";

/* ---------------------------------------------------------------- hero */

function Hero() {
  const reduce = useReducedMotion();
  return (
    <section data-nav-theme="light" aria-labelledby="page-title" className="shell pt-32 lg:pt-u-176">
      <RevealHeading
        as="h1"
        id="page-title"
        trigger="load"
        delay={heroSequence.headlineDelay}
        className="display text-[40px] sm:text-[56px] md:text-[72px] lg:fs-u-96"
      >
        {lines(d.h1, 2, 4, 7).map((l) => (
          <Line key={l} className="block">
            {l}{" "}
          </Line>
        ))}
      </RevealHeading>

      <motion.nav
        aria-label="Workstreams"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: duration.slow, ease: ease.out, delay: heroSequence.chromeDelay }}
        className="mt-14 lg:mt-u-96"
      >
        <ol className="grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-u-32">
          {WS.map((w, i) => (
            <li key={w.lead} className="border-t border-fg/15">
              <a
                href={`#${entryId(i)}`}
                onClick={(e) => {
                  e.preventDefault();
                  jumpTo(i, reduce);
                }}
                className="cta group flex items-start gap-3 py-4 lg:py-u-20"
              >
                <span className={`w-9 shrink-0 ${counter}`}>
                  {i + 1}/{N}
                </span>
                <span className="min-w-0 flex-1 text-base leading-[1.3] font-medium transition-colors duration-[var(--duration-fast)] group-hover:text-navy">
                  {w.lead}
                </span>
                <Arrow width={14} className="mt-[2px] rotate-90 text-fg/35 transition-colors group-hover:text-navy" />
              </a>
            </li>
          ))}
        </ol>
      </motion.nav>
    </section>
  );
}

/* -------------------------------------------------------------- letter */

function Letter() {
  const { heading, paragraphs, signature } = d.letter;
  return (
    <section data-nav-theme="light" aria-labelledby="letter-heading" className="mt-24 bg-navy/[0.04] py-20 lg:mt-u-160 lg:py-u-144">
      <div className="shell">
        <Rise className="mx-auto max-w-[760px] rounded-[4px] border border-fg/10 bg-bg px-6 py-12 shadow-[0_1px_2px_rgb(0_6_17/0.06)] sm:px-12 sm:py-16 lg:px-u-80 lg:py-u-88">
          <h2 id="letter-heading" className="font-display text-[28px] leading-[1.1] font-bold tracking-[-0.015em] sm:text-[34px] lg:fs-u-40">
            {heading}
          </h2>
          <div className="mt-8 flex flex-col gap-5 text-lg leading-[1.6] tracking-[-0.005em] text-fg/85 lg:mt-u-40 lg:fs-u-19">
            {paragraphs.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>
          <div className="mt-12 border-t border-fg/15 pt-6 lg:mt-u-56">
            <p className="text-lg leading-[1.3] font-semibold">{signature.name}</p>
            <p className="mt-1 text-base leading-[1.3] text-fg/60">{signature.role}</p>
          </div>
        </Rise>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------- workstreams */

function Workstreams() {
  const reduce = useReducedMotion();
  const active = useActiveEntry();
  const row = useRef<HTMLOListElement>(null);

  // keep the active chip in view in the phone chip row
  useEffect(() => {
    const el = row.current;
    const chip = el?.children[active] as HTMLElement | undefined;
    if (!el || !chip || el.offsetParent === null) return;
    el.scrollTo({ left: chip.offsetLeft - 16, behavior: reduce ? "auto" : "smooth" });
  }, [active, reduce]);

  const go = (i: number) => (e: React.MouseEvent) => {
    e.preventDefault();
    jumpTo(i, reduce);
  };

  return (
    <section id="workstreams" data-nav-theme="light" aria-labelledby="ws-heading" className="pt-24 lg:pt-u-160">
      <div className="shell">
        <RevealHeading id="ws-heading" className="display text-[36px] sm:text-[52px] lg:fs-u-64">
          {lines(d.workstreams.heading, 3).map((l) => (
            <Line key={l} className="block">
              {l}{" "}
            </Line>
          ))}
        </RevealHeading>
        <Rise as="p" className="mt-8 max-w-[720px] text-lg leading-[1.55] tracking-[-0.005em] text-fg/80 lg:mt-u-40 lg:fs-u-20">
          {d.workstreams.intro}
        </Rise>
      </div>

      <div className="shell mt-12 lg:mt-u-96 lg:grid lg:grid-cols-[calc(var(--u)*360)_minmax(0,1fr)] lg:gap-u-96">
        {/* desktop: sticky index */}
        <aside className="hidden lg:sticky lg:top-[96px] lg:block lg:self-start">
          <nav aria-label="Workstream index">
            <ol className="border-l border-fg/15">
              {WS.map((w, i) => {
                const on = i === active;
                return (
                  <li key={w.lead}>
                    <a
                      href={`#${entryId(i)}`}
                      onClick={go(i)}
                      aria-current={on ? "location" : undefined}
                      className={`relative flex gap-3 py-2.5 pl-5 text-base leading-[1.3] transition-colors duration-[var(--duration-base)] ${
                        on ? "font-medium text-navy" : "text-fg/55 hover:text-fg"
                      }`}
                    >
                      <span
                        aria-hidden
                        className={`absolute top-0 bottom-0 -left-px w-[2px] origin-top bg-sky transition-[opacity,transform] duration-[var(--duration-base)] ease-[var(--ease-out)] motion-reduce:transition-none ${
                          on ? "scale-y-100 opacity-100" : "scale-y-0 opacity-0"
                        }`}
                      />
                      <span className="w-9 shrink-0 text-sm leading-[1.6] tabular-nums">
                        {i + 1}/{N}
                      </span>
                      <span className="min-w-0 flex-1">{w.lead}</span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </nav>
        </aside>

        <div>
          {/* phones and tablets: the index as a chip row pinned under the nav */}
          <div className="sticky top-16 z-20 -mx-4 border-b border-fg/10 bg-bg/95 backdrop-blur-sm lg:hidden">
            <nav aria-label="Workstream index">
              <ol ref={row} className="no-scrollbar relative flex gap-2 overflow-x-auto px-4 py-3">
                {WS.map((w, i) => {
                  const on = i === active;
                  return (
                    <li key={w.lead} className="shrink-0">
                      <a
                        href={`#${entryId(i)}`}
                        onClick={go(i)}
                        aria-current={on ? "location" : undefined}
                        className={`flex items-center gap-2 rounded-[4px] border px-3 py-2 text-sm leading-none whitespace-nowrap transition-colors duration-[var(--duration-base)] ${
                          on ? "border-navy bg-navy text-bg" : "border-fg/15 text-fg/75"
                        }`}
                      >
                        <span className="tabular-nums opacity-70">
                          {i + 1}/{N}
                        </span>
                        {w.lead}
                      </a>
                    </li>
                  );
                })}
              </ol>
            </nav>
          </div>

          <ol>
            {WS.map((w, i) => (
              <li
                key={w.lead}
                id={entryId(i)}
                className="grid scroll-mt-[136px] gap-3 border-t border-fg/15 py-10 first:border-t-0 sm:grid-cols-[72px_minmax(0,1fr)] sm:gap-0 lg:scroll-mt-[100px] lg:grid-cols-[calc(var(--u)*120)_minmax(0,1fr)] lg:py-u-64 lg:first:pt-0"
              >
                <span className={`sm:pt-[0.6em] lg:fs-u-15 ${counter}`}>
                  {i + 1}/{N}
                </span>
                <Rise>
                  <h3
                    data-entry-title
                    tabIndex={-1}
                    className="font-display text-[28px] leading-[1.05] font-bold tracking-[-0.015em] sm:text-[34px] lg:fs-u-44"
                  >
                    {w.lead}
                  </h3>
                  <p className="mt-4 max-w-[600px] text-lg leading-[1.55] tracking-[-0.005em] text-fg/75 lg:mt-u-20 lg:fs-u-20">
                    {w.text}
                  </p>
                  {w.href && (
                    <a
                      href={w.href}
                      className="cta mt-6 inline-flex items-center gap-2 text-base leading-[1.3] font-semibold text-navy underline decoration-navy/30 underline-offset-4 transition-colors hover:decoration-navy lg:mt-u-28"
                    >
                      {w.lead}
                      <Arrow width={16} />
                    </a>
                  )}
                </Rise>
              </li>
            ))}
          </ol>

          {/* also available: a quieter ruled list after the eight */}
          <div className="mt-6 sm:pl-[72px] lg:mt-u-24 lg:pl-u-120">
            <h3 className="text-sm leading-[1.3] font-semibold text-fg/60">{d.workstreams.alsoLabel}</h3>
            <ul className="mt-4 border-b border-fg/15">
              {d.workstreams.also.map((l) => (
                <li key={l.href} className="border-t border-fg/15">
                  <a
                    href={l.href}
                    className="cta group flex items-center justify-between gap-6 py-4 text-base leading-[1.35] text-fg/80 transition-colors hover:text-navy lg:fs-u-18"
                  >
                    {l.label}
                    <Arrow width={16} className="text-fg/40 transition-colors group-hover:text-navy" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------- visibility */

function Visibility() {
  const v = d.visibility;
  return (
    <section data-nav-theme="light" aria-labelledby="vis-heading" className="shell pt-24 lg:pt-u-160">
      <RevealHeading id="vis-heading" className="display text-[36px] sm:text-[52px] lg:fs-u-64">
        {lines(v.heading, 3).map((l) => (
          <Line key={l} className="block">
            {l}{" "}
          </Line>
        ))}
      </RevealHeading>
      <Rise as="p" className="mt-8 max-w-[720px] text-lg leading-[1.55] tracking-[-0.005em] text-fg/80 lg:mt-u-40 lg:fs-u-20">
        {v.intro}
      </Rise>
      <dl className="mt-12 grid gap-x-10 sm:grid-cols-2 lg:mt-u-80 lg:grid-cols-3 lg:gap-x-u-48">
        {v.items.map((it, i) => (
          <Rise key={it.lead} order={i % 3} className="border-t border-fg/15 pt-5 pb-8 lg:pt-u-24 lg:pb-u-48">
            <dt className="text-lg leading-[1.3] font-semibold tracking-[-0.01em] lg:fs-u-20">{it.lead}</dt>
            <dd className="mt-2 text-base leading-[1.55] text-fg/70 lg:mt-u-12 lg:fs-u-17">{it.text}</dd>
          </Rise>
        ))}
      </dl>
    </section>
  );
}

/* -------------------------------------------------------------- process */

function Process() {
  const steps = d.process.steps;
  const list = useRef<HTMLOListElement>(null);
  const [railH, setRailH] = useState(0);
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 60%", "end 60%"] });
  const progress = useSpring(scrollYProgress, timeline.spring);

  // the rail runs from the first marker to the last one
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const measure = () => {
      const last = el.lastElementChild as HTMLElement | null;
      setRailH(last ? last.offsetTop : 0);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <section data-nav-theme="light" aria-labelledby="process-heading" className="shell pt-24 lg:pt-u-160">
      <RevealHeading id="process-heading" className="display text-[36px] sm:text-[52px] lg:fs-u-64">
        <Line className="block">{d.process.heading}</Line>
      </RevealHeading>

      <ol ref={list} className="relative mt-12 lg:mt-u-80 lg:ml-[calc(var(--u)*456)]">
        <span aria-hidden className="absolute top-[10px] left-[5px] w-px overflow-hidden bg-fg/15" style={{ height: railH }}>
          <motion.span className="absolute inset-0 origin-top bg-sky" style={{ scaleY: progress }} />
        </span>
        {steps.map((s, i) => (
          <Rise as="li" key={s.lead} className="relative pb-12 pl-10 last:pb-0 lg:pb-u-64 lg:pl-u-64">
            <span aria-hidden className="absolute top-[4px] left-0 size-[11px] rounded-[2px] border-2 border-navy bg-bg" />
            <span className={counter}>
              {i + 1}/{steps.length}
            </span>
            <h3 className="mt-2 font-display text-[24px] leading-[1.15] font-bold tracking-[-0.012em] sm:text-[28px] lg:mt-u-12 lg:fs-u-32">
              {s.lead}
            </h3>
            <p className="mt-3 max-w-[640px] text-base leading-[1.6] tracking-[-0.005em] text-fg/75 lg:mt-u-16 lg:fs-u-18">{s.text}</p>
          </Rise>
        ))}
      </ol>
    </section>
  );
}

/* ---------------------------------------------------------- see the work */

function SeeTheWork() {
  return (
    <section data-nav-theme="light" aria-labelledby="work-heading" className="shell pt-24 lg:pt-u-160">
      <RevealHeading id="work-heading" className="display text-[36px] sm:text-[52px] lg:fs-u-64">
        <Line className="block">{d.work.heading}</Line>
      </RevealHeading>
      <ul className="mt-10 border-b border-fg/15 lg:mt-u-56">
        {d.work.links.map((l) => (
          <li key={l.href} className="border-t border-fg/15">
            <a
              href={l.href}
              className="cta group flex items-center justify-between gap-6 py-5 transition-colors hover:text-navy lg:py-u-28"
            >
              <span className="min-w-0 font-display text-[22px] leading-[1.15] font-bold tracking-[-0.012em] transition-transform duration-[var(--duration-base)] ease-[var(--ease-out)] group-hover:translate-x-2 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 sm:text-[28px] lg:fs-u-36">
                {l.label}
              </span>
              <Arrow className="text-fg/50 transition-colors group-hover:text-navy" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ----------------------------------------------------------------- page */

export function IndexBinder() {
  return (
    <>
      <Hero />
      <AboutQuote quote={d.quoteTop.quote} by={d.quoteTop.by} spacing="pt-24 lg:pt-u-160" />
      <Letter />
      <Workstreams />
      <Visibility />
      <Process />
      <SeeTheWork />
      <AboutQuote dark gap="mt-24 lg:mt-u-160" quote={d.quoteBottom.quote} by={d.quoteBottom.by} />
      <Cta4 flush heading={lines(d.cta.heading, 5)} />
    </>
  );
}
