"use client";

import Image from "next/image";
import { AboutQuote } from "@/components/about/About";
import { Cta4 } from "@/components/comp4/Cta4";
import { RailedRows } from "@/components/industries/IndustryLayouts";
import { ProblemSection, splitTitle } from "@/components/industries/IndustrySections";
import { StoryHero } from "@/components/industries/StorySections";
import { ImageReveal } from "@/components/motion/ImageReveal";
import { Line, RevealHeading } from "@/components/motion/LineReveal";
import { Rise, RiseEach } from "@/components/motion/Rise";
import { Arrow } from "@/components/ui/Arrow";
import { allServices as c } from "../allServicesData";

// All Services, on the site's own pattern: built from the sections the
// industry, project and about pages already use. The project pages' hero
// (title, rounded photo, sky band), the about page's quotes and founder
// layout, the industry pages' two-column intros and [1] cards, the Oil and
// Gas railed timeline, ServiceTabs-style rows for the workstreams and links,
// and the shared closing CTA.

const display = "display text-[40px] sm:text-[56px] lg:fs-u-64";

function Heading({ id, lines }: { id: string; lines: string[] }) {
  return (
    <RevealHeading id={id} className={display}>
      {lines.map((l) => (
        <Line key={l} className="block">
          {l}
        </Line>
      ))}
    </RevealHeading>
  );
}

/** a ruled row with a title, its line and an arrow, as in ServiceTabs */
function Row({ count, lead, text, href }: { count?: string; lead: string; text?: string; href: string }) {
  return (
    <li className="border-t border-fg/15 last:border-b">
      <a
        href={href}
        className={`cta group grid gap-3 py-7 lg:items-baseline lg:gap-u-56 lg:py-u-32 ${
          text ? "lg:grid-cols-[calc(var(--u)*56)_minmax(0,1fr)_minmax(0,1.1fr)_auto]" : "grid-cols-[minmax(0,1fr)_auto] items-baseline"
        }`}
      >
        {count && <span className="hidden text-sm text-fg/45 tabular-nums lg:block">{count}</span>}
        <span className="flex items-baseline justify-between gap-4 text-xl leading-[1.25] font-semibold tracking-[-0.01em] transition-colors duration-[var(--duration-base)] group-hover:text-navy">
          {lead}
          {text && (
            <span aria-hidden className="shrink-0 text-fg/60 lg:hidden">
              <Arrow width={18} />
            </span>
          )}
        </span>
        {text && <span className="max-w-[520px] text-base leading-[1.55] text-fg/70">{text}</span>}
        <span className={`${text ? "hidden lg:block" : ""} text-fg/60 transition-colors duration-[var(--duration-base)] group-hover:text-navy`}>
          <Arrow width={18} />
        </span>
      </a>
    </li>
  );
}

/** the president's letter: his photograph beside the heading, letter and signature */
function Letter() {
  const l = c.letter;
  return (
    <section
      data-nav-theme="light"
      aria-labelledby="letter-heading"
      className="shell grid gap-12 pt-24 lg:grid-cols-[calc(var(--u)*480)_minmax(0,1fr)] lg:items-start lg:gap-u-96 lg:pt-u-200"
    >
      <div className="relative order-2 aspect-[4/5] overflow-hidden rounded-[4px] bg-[#e6e9ee] lg:order-none">
        <ImageReveal>
          <Image src="/about-v2/andrew.webp" alt="Andrew Schaaf, Owner and President of MWC" fill sizes="(min-width: 1024px) 34vw, 100vw" className="object-cover" />
        </ImageReveal>
      </div>
      <div className="flex flex-col">
        <Heading id="letter-heading" lines={splitTitle(l.heading, 14)} />
        <div className="mt-10 flex max-w-[640px] flex-col gap-6 text-lg leading-[1.55] tracking-[-0.005em] text-fg/85 lg:mt-u-56 lg:fs-u-20">
          {l.paragraphs.map((p, i) => (
            <Rise as="p" key={p} order={i}>
              {p}
            </Rise>
          ))}
        </div>
        <Rise className="mt-10 border-t border-fg/15 pt-6 lg:mt-u-56">
          <p className="text-xl leading-[1.25] font-semibold tracking-[-0.01em]">{l.signature.name}</p>
          <p className="mt-1 text-base text-fg/60">{l.signature.role}</p>
        </Rise>
      </div>
    </section>
  );
}

/** the eight workstreams as numbered rows, then the services also available */
function Workstreams() {
  const w = c.workstreams;
  const n = w.items.length;
  return (
    <section data-nav-theme="light" aria-labelledby="workstreams-heading" className="shell pt-28 lg:pt-u-200">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_calc(var(--u)*640)] lg:items-end lg:gap-u-96">
        <Heading id="workstreams-heading" lines={splitTitle(w.heading, 20)} />
        <Rise as="p" className="text-lg leading-[1.5] tracking-[-0.005em] text-fg/85">
          {w.intro}
        </Rise>
      </div>
      <RiseEach as="ul" itemAs="div" className="mt-12 lg:mt-u-72">
        {w.items.map((it, i) => (
          <Row key={it.lead} count={`${i + 1}/${n}`} lead={it.lead} text={it.text} href={it.href!} />
        ))}
      </RiseEach>
      <Rise className="mt-10 flex flex-col gap-3 lg:mt-u-48 lg:flex-row lg:items-baseline lg:gap-u-32">
        <p className="text-base font-semibold text-fg">{w.alsoLabel}</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {w.also.map((a) => (
            <li key={a.href}>
              <a
                href={a.href}
                className="inline-block py-0.5 text-base text-fg/80 underline decoration-fg/30 underline-offset-4 transition-[color,text-decoration-color] duration-[var(--duration-fast)] hover:text-navy hover:decoration-current"
              >
                {a.label}
              </a>
            </li>
          ))}
        </ul>
      </Rise>
    </section>
  );
}

function Process() {
  const p = c.process;
  return (
    <section data-nav-theme="light" aria-labelledby="process-heading" className="shell pt-24 lg:pt-u-200">
      <Heading id="process-heading" lines={splitTitle(p.heading, 14)} />
      <RailedRows items={p.steps.map((s) => ({ lead: s.lead, text: s.text }))} />
    </section>
  );
}

function Work() {
  const w = c.work;
  return (
    <section data-nav-theme="light" aria-labelledby="work-heading" className="shell pt-28 lg:pt-u-200">
      <div className="grid gap-12 lg:grid-cols-[calc(var(--u)*400)_minmax(0,1fr)] lg:gap-u-96">
        <Heading id="work-heading" lines={[w.heading]} />
        <RiseEach as="ul" itemAs="div">
          {w.links.map((l) => (
            <Row key={l.href} lead={l.label} href={l.href} />
          ))}
        </RiseEach>
      </div>
    </section>
  );
}

export function SitePattern() {
  return (
    <>
      <StoryHero
        // the H1, broken by hand into balanced lines
        title={["Project Management", "Consulting Services Built", "on Eight Workstreams"]}
        image={{ src: "/resources/brochure-2026.jpg", alt: "MWC field leads on site at a power plant" }}
        band={c.workstreams.items.map((w) => w.lead)}
      />
      <AboutQuote quote={c.quoteTop.quote} by={c.quoteTop.by} spacing="pt-24 lg:pt-u-200" />
      <Letter />
      <Workstreams />
      <ProblemSection id="visibility-heading" heading={["Cost and Schedule", "Visibility at", "Every Level"]} body={[c.visibility.intro]} items={c.visibility.items} />
      <Process />
      <Work />
      <AboutQuote dark gap="mt-24 lg:mt-u-200" quote={c.quoteBottom.quote} by={c.quoteBottom.by} />
      <Cta4 flush heading={splitTitle(c.cta.heading, 26)} />
    </>
  );
}
