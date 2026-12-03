import Image from "next/image";
import { allServices as d } from "@/components/services/allServicesData";
import { AboutQuote } from "@/components/about/About";
import { Cta4 } from "@/components/comp4/Cta4";
import { splitTitle } from "@/components/industries/IndustrySections";
import { RevealHeading, Line } from "@/components/motion/LineReveal";
import { Rise } from "@/components/motion/Rise";
import { ImageReveal } from "@/components/motion/ImageReveal";
import { Arrow } from "@/components/ui/Arrow";
import { heroSequence, PHOTO_QUALITY } from "@/lib/motion";
import { CriticalPath } from "./impeccable/CriticalPath";

// All Services, draft variation "impeccable". The page argues one idea: eight
// workstreams that work as a single system. The hero is a switchboard of the
// eight (one lane each, straight to its service); below, the letter, the
// register of workstreams, cost visibility on deep navy, the delivery
// sequence drawn as a critical path, the project index and the close.

// Hover fill shared by the lanes and register rows: wipes up from the bottom
// edge, like the site's buttons.
const fill =
  "before:absolute before:inset-0 before:-z-10 before:origin-bottom before:scale-y-0 before:transition-transform before:duration-[var(--duration-base)] before:ease-[var(--ease-out)] hover:before:scale-y-100 motion-reduce:before:transition-none";

const h2 = "display text-[36px] sm:text-[56px] lg:fs-u-64";

function Heading({ id, text, max, className = "" }: { id: string; text: string; max: number; className?: string }) {
  return (
    <RevealHeading id={id} className={`${h2} ${className}`}>
      {splitTitle(text, max).map((l) => (
        <Line key={l} className="block">
          {l}
        </Line>
      ))}
    </RevealHeading>
  );
}

/* ---------------------------------------------------------------- hero */

function Hero() {
  const lanes = d.workstreams.items;
  return (
    <header
      data-nav-theme="dark"
      data-nav-clear=""
      aria-labelledby="services-title"
      className="relative isolate overflow-hidden bg-navy text-bg"
    >
      <div className="shell flex min-h-svh flex-col pt-28 pb-10 sm:pt-32 lg:min-h-[clamp(calc(var(--u)*760),100svh,calc(var(--u)*900))] lg:pt-u-150 lg:pb-u-40">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-x-u-32">
          <RevealHeading
            as="h1"
            trigger="load"
            delay={heroSequence.headlineDelay}
            id="services-title"
            className="display text-[28px] min-[400px]:text-[30px] sm:text-[48px] lg:col-span-7 lg:fs-u-64"
          >
            {["Project Management", "Consulting Services", "Built on Eight", "Workstreams"].map((l) => (
              <Line key={l} className="block">
                {l}
              </Line>
            ))}
          </RevealHeading>
          <div className="relative aspect-[3/2] overflow-hidden rounded-[4px] bg-deep lg:col-span-5 lg:aspect-[4/3] lg:self-start">
            <ImageReveal trigger="load">
              <Image
                src="/resources/owners-rep.jpg"
                alt="Two MWC project leads in hard hats and safety vests reviewing site work outside a power plant"
                fill
                priority
                sizes="(min-width: 1024px) 40vw, 100vw"
                quality={PHOTO_QUALITY}
                className="object-cover"
              />
            </ImageReveal>
          </div>
        </div>

        {/* the switchboard: one lane per workstream, straight to its service */}
        <nav aria-label="Workstreams" className="mt-14 sm:mt-16 lg:mt-auto lg:pt-u-72">
          <ul className="grid grid-cols-2 gap-px border-y border-bg/20 bg-bg/20 sm:grid-cols-4 lg:grid-cols-8">
            {lanes.map((w, i) => (
              <li key={w.lead} className="bg-navy">
                <Rise delay={heroSequence.chromeDelay} order={i} className="h-full">
                  <a
                    href={w.href}
                    className={`group relative isolate flex h-full min-h-[112px] flex-col justify-between gap-6 overflow-hidden p-4 before:bg-sky lg:min-h-[calc(var(--u)*176)] lg:p-[calc(var(--u)*20)] ${fill}`}
                  >
                    <span className="self-end text-bg/60 transition-colors duration-[var(--duration-base)] group-hover:text-bg">
                      <Arrow />
                    </span>
                    <span className="text-[15px] leading-[1.25] font-semibold tracking-[-0.005em] text-balance lg:fs-u-17">
                      {w.lead}
                    </span>
                  </a>
                </Rise>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}

/* -------------------------------------------------------------- letter */

function Letter() {
  const l = d.letter;
  const [first, second, close] = l.paragraphs;
  return (
    <section
      data-nav-theme="light"
      aria-labelledby="letter-heading"
      className="shell grid gap-12 pt-28 lg:grid-cols-12 lg:gap-x-u-32 lg:pt-u-176"
    >
      <div className="lg:col-span-5">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[4px] bg-navy lg:sticky lg:top-u-120">
          <ImageReveal>
            <Image
              src="/resources/field-oversight.jpg"
              alt="An MWC field lead in a branded safety vest inspecting valves and instrument tubing on site"
              fill
              sizes="(min-width: 1024px) 38vw, 100vw"
              quality={PHOTO_QUALITY}
              className="object-cover object-[60%_50%]"
            />
          </ImageReveal>
        </div>
      </div>

      <article className="lg:col-span-6 lg:col-start-7 lg:pt-u-40">
        <Heading id="letter-heading" text={l.heading} max={12} />
        <div className="mt-10 flex max-w-[62ch] flex-col gap-6 text-lg leading-[1.6] tracking-[-0.005em] text-fg/80 lg:mt-u-56 lg:fs-u-20">
          <Rise as="p">{first}</Rise>
          <Rise as="p" order={1}>
            {second}
          </Rise>
          <Rise
            as="p"
            order={2}
            className="font-display text-[22px] leading-[1.25] font-semibold tracking-[-0.015em] text-fg lg:fs-u-28"
          >
            {close}
          </Rise>
        </div>
        <Rise as="div" order={3} className="mt-12 border-t border-fg/15 pt-6 lg:mt-u-56">
          <p className="font-display text-2xl leading-[1.1] font-semibold tracking-[-0.02em] text-navy">{l.signature.name}</p>
          <p className="mt-2 text-base leading-[1.4] text-fg/65">{l.signature.role}</p>
        </Rise>
      </article>
    </section>
  );
}

/* ---------------------------------------------------------- workstreams */

function Workstreams() {
  const w = d.workstreams;
  return (
    <section data-nav-theme="light" aria-labelledby="workstreams-heading" className="pt-32 lg:pt-u-200">
      <div className="shell grid gap-8 lg:grid-cols-12 lg:gap-x-u-32">
        <Heading id="workstreams-heading" text={w.heading} max={16} className="lg:col-span-7" />
        <Rise
          as="p"
          className="max-w-[62ch] text-lg leading-[1.6] text-fg/75 lg:col-span-5 lg:col-start-8 lg:self-end lg:fs-u-18"
        >
          {w.intro}
        </Rise>
      </div>

      {/* the register: lead, what it covers, the way in */}
      <ul className="shell mt-14 lg:mt-u-96">
        {w.items.map((it, i) => (
          <Rise as="li" key={it.lead} order={i % 3} className="border-t border-fg/15 last:border-b">
            <a
              href={it.href}
              className={`group relative isolate -mx-3 grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-3 px-3 py-7 transition-colors duration-[var(--duration-base)] ease-[var(--ease-out)] before:bg-navy hover:text-bg focus-visible:text-bg focus-visible:before:scale-y-100 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)_auto] sm:gap-x-8 lg:mx-[calc(var(--u)*-16)] lg:gap-x-u-32 lg:px-[calc(var(--u)*16)] lg:py-u-36 ${fill}`}
            >
              <h3 className="order-1 font-display text-[22px] leading-[1.1] font-semibold tracking-[-0.02em] text-balance sm:text-[26px] lg:fs-u-30">
                {it.lead}
              </h3>
              <p className="order-3 col-span-2 max-w-[60ch] text-base leading-[1.6] text-fg/70 transition-colors duration-[var(--duration-base)] group-hover:text-bg/85 group-focus-visible:text-bg/85 sm:order-2 sm:col-span-1 lg:fs-u-18">
                {it.text}
              </p>
              <span className="order-2 flex size-11 items-center justify-center rounded-[4px] border border-fg/25 transition-colors duration-[var(--duration-base)] group-hover:border-bg/50 group-focus-visible:border-bg/50 sm:order-3">
                <Arrow />
              </span>
            </a>
          </Rise>
        ))}
      </ul>

      <Rise className="shell mt-10 flex flex-col gap-4 lg:mt-u-48 lg:flex-row lg:items-baseline lg:gap-x-u-40">
        <p className="text-base leading-[1.4] font-semibold">{w.alsoLabel}</p>
        <ul className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-8">
          {w.also.map((a) => (
            <li key={a.href}>
              <a
                href={a.href}
                className="cta inline-flex min-h-6 items-center gap-2 text-base leading-[1.4] font-semibold text-navy underline decoration-transparent underline-offset-4 transition-[text-decoration-color] duration-[var(--duration-base)] hover:decoration-current"
              >
                {a.label}
                <Arrow />
              </a>
            </li>
          ))}
        </ul>
      </Rise>
    </section>
  );
}

/* ----------------------------------------------------------- visibility */

function Visibility() {
  const v = d.visibility;
  return (
    <section
      data-nav-theme="dark"
      aria-labelledby="visibility-heading"
      className="mt-32 bg-deep py-28 text-bg lg:mt-u-200 lg:py-u-160"
    >
      <div className="shell">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-x-u-32">
          <Heading id="visibility-heading" text={v.heading} max={20} className="lg:col-span-7" />
          <Rise
            as="p"
            className="max-w-[62ch] text-lg leading-[1.6] text-bg/75 lg:col-span-5 lg:col-start-8 lg:self-end lg:fs-u-18"
          >
            {v.intro}
          </Rise>
        </div>

        <ul className="mt-14 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:mt-u-96 lg:grid-cols-3 lg:gap-x-u-32 lg:gap-y-u-64">
          {v.items.map((it, i) => (
            <Rise as="li" key={it.lead} order={i % 3} className="border-t border-bg/20 pt-6 lg:pt-u-28">
              <span aria-hidden className="block size-2 rounded-[1px] bg-sky" />
              <h3 className="mt-5 font-display text-[22px] leading-[1.15] font-semibold tracking-[-0.015em] lg:fs-u-26">
                {it.lead}
              </h3>
              <p className="mt-3 max-w-[44ch] text-base leading-[1.6] text-bg/75 lg:fs-u-17">{it.text}</p>
            </Rise>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- process */

function Process() {
  const p = d.process;
  return (
    <section
      data-nav-theme="light"
      aria-labelledby="process-heading"
      className="shell grid gap-14 pt-32 lg:grid-cols-12 lg:gap-x-u-32 lg:pt-u-200"
    >
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-u-120">
          <Heading id="process-heading" text={p.heading} max={12} />
        </div>
      </div>
      <div className="lg:col-span-7 lg:col-start-6">
        <CriticalPath steps={p.steps} />
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- work */

function Work() {
  const w = d.work;
  return (
    <section data-nav-theme="light" aria-labelledby="work-heading" className="shell pt-32 lg:pt-u-200">
      <Heading id="work-heading" text={w.heading} max={12} />
      <ul className="mt-12 grid sm:grid-cols-2 sm:gap-x-8 lg:mt-u-72 lg:gap-x-u-32">
        {w.links.map((l, i) => (
          <Rise as="li" key={l.href} order={i % 2} className="border-t border-fg/15">
            <a
              href={l.href}
              className="group flex h-full items-center justify-between gap-6 py-6 lg:py-u-32"
            >
              <span className="font-display text-[22px] leading-[1.15] font-semibold tracking-[-0.02em] text-balance transition-[color,transform] duration-[var(--duration-base)] ease-[var(--ease-out)] group-hover:translate-x-2 group-hover:text-navy motion-reduce:group-hover:translate-x-0 sm:text-[26px] lg:fs-u-32">
                {l.label}
              </span>
              <span className="flex size-11 shrink-0 items-center justify-center rounded-[4px] border border-fg/25 transition-colors duration-[var(--duration-base)] group-hover:border-navy group-hover:bg-navy group-hover:text-bg">
                <Arrow />
              </span>
            </a>
          </Rise>
        ))}
      </ul>
    </section>
  );
}

/* ----------------------------------------------------------------- page */

export function Impeccable() {
  return (
    <>
      <Hero />
      <AboutQuote quote={d.quoteTop.quote} by={d.quoteTop.by} spacing="pt-24 lg:pt-u-160" />
      <Letter />
      <Workstreams />
      <Visibility />
      <Process />
      <Work />
      <AboutQuote dark gap="mt-32 lg:mt-u-200" quote={d.quoteBottom.quote} by={d.quoteBottom.by} />
      <Cta4 flush heading={splitTitle(d.cta.heading, 26)} />
    </>
  );
}
