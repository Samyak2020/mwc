"use client";

import Image from "next/image";
import { Rise, RiseEach } from "@/components/motion/Rise";
import { Arrow } from "@/components/ui/Arrow";
import { allServices as c } from "../allServicesData";
import { h2 } from "./shared";

// The quieter sections of draft 6, in the same voice as the Workstreams: a
// heading and intro that stay put on the left, the content on the right.

/** the two-column frame: heading (and intro) pinned left, content right */
function Split({ id, heading, intro, children, className = "", spacing = "pt-24 lg:pt-u-160" }: { id: string; heading: string; intro?: string; children: React.ReactNode; className?: string; spacing?: string }) {
  return (
    <section data-nav-theme="light" aria-labelledby={id} className={`shell grid gap-10 ${spacing} lg:grid-cols-[calc(var(--u)*420)_minmax(0,1fr)] lg:gap-u-96 ${className}`}>
      <div className="lg:sticky lg:top-[calc(var(--u)*120)] lg:self-start">
        <h2 id={id} className={h2}>
          {heading}
        </h2>
        {intro && (
          <Rise as="p" order={1} className="mt-5 text-lg lg:mt-6 leading-[1.55] text-fg/65">
            {intro}
          </Rise>
        )}
      </div>
      <div>{children}</div>
    </section>
  );
}

/** the president's letter, signed with his photograph */
export function Draft6Letter() {
  const l = c.letter;
  return (
    <Split id="d6-letter" heading={l.heading} spacing="pt-24 lg:pt-u-160">
      <div className="flex max-w-[62ch] flex-col gap-6 text-[18px] leading-[1.6] text-fg/80 lg:fs-u-19">
        {l.paragraphs.map((p, i) => (
          <Rise as="p" key={p} order={i}>
            {p}
          </Rise>
        ))}
      </div>
      <Rise className="mt-10 flex items-center gap-4 border-t border-fg/15 pt-6">
        <span className="relative size-14 shrink-0 overflow-hidden rounded-[4px] bg-[#e6e9ee]">
          <Image src="/about-v2/andrew.webp" alt="" fill sizes="56px" className="object-cover" />
        </span>
        <span>
          <span className="block text-base font-semibold">{l.signature.name}</span>
          <span className="block text-sm text-fg/50">{l.signature.role}</span>
        </span>
      </Rise>
    </Split>
  );
}

/** see the work: the seven project pages as ruled rows */
export function Draft6Work() {
  const w = c.work;
  return (
    <Split id="d6-work" heading={w.heading} className="scroll-mt-24">
      <RiseEach as="ul" itemAs="li" className="border-t border-fg/15">
        {w.links.map((l) => (
          <a
            key={l.href}
            href={l.href}
            className="cta group flex items-baseline justify-between gap-6 border-b border-fg/15 py-5 text-xl leading-[1.25] font-semibold tracking-[-0.01em] transition-colors duration-[var(--duration-base)] hover:text-navy lg:py-u-24"
          >
            {l.label}
            <span className="shrink-0 text-fg/50 transition-colors duration-[var(--duration-base)] group-hover:text-navy">
              <Arrow width={16} />
            </span>
          </a>
        ))}
      </RiseEach>
    </Split>
  );
}
