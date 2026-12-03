"use client";

import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "motion/react";
import { useRef, useState } from "react";
import { Rise } from "@/components/motion/Rise";
import { timeline } from "@/lib/motion";
import type { Lead } from "@/components/services/allServicesData";

// "From Kickoff to Closeout" as a critical path: one sky line draws down the
// rail with the scroll (its tip held at timeline.tipAt of the viewport) and
// each step's node fills once the tip has reached it. The copy is always
// fully visible; only the line and the nodes respond to the scroll.
export function CriticalPath({ steps }: { steps: Lead[] }) {
  const listRef = useRef<HTMLOListElement>(null);
  const nodes = useRef<(HTMLSpanElement | null)[]>([]);
  const reduce = useReducedMotion();
  const [reached, setReached] = useState(0);

  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: [`start ${timeline.tipAt * 100}%`, `end ${timeline.tipAt * 100}%`],
  });
  const smooth = useSpring(scrollYProgress, timeline.spring);

  useMotionValueEvent(scrollYProgress, "change", () => {
    const tip = window.innerHeight * timeline.tipAt;
    let n = 0;
    for (const node of nodes.current) {
      if (node && node.getBoundingClientRect().top <= tip) n++;
    }
    setReached((r) => (r === n ? r : n));
  });

  const total = steps.length;

  return (
    <ol ref={listRef} className="relative">
      {/* the rail: a quiet track and the drawn path over it */}
      <span aria-hidden className="absolute top-3 bottom-3 left-[5px] w-px bg-fg/15" />
      <motion.span
        aria-hidden
        className="absolute top-3 bottom-3 left-[5px] w-px origin-top bg-sky"
        style={{ scaleY: reduce ? scrollYProgress : smooth }}
      />

      {steps.map((s, i) => {
        const on = i < reached;
        return (
          <li
            key={s.lead}
            className="relative grid grid-cols-[11px_minmax(0,1fr)] gap-x-6 pb-14 last:pb-0 sm:gap-x-10 lg:gap-x-u-48 lg:pb-u-88"
          >
            <span
              ref={(el) => {
                nodes.current[i] = el;
              }}
              aria-hidden
              className={`relative mt-[7px] size-[11px] rounded-[2px] border transition-colors duration-[var(--duration-base)] ease-[var(--ease-out)] ${
                on ? "border-sky bg-sky" : "border-fg/30 bg-bg"
              }`}
            />
            <Rise className="lg:grid lg:grid-cols-[calc(var(--u)*88)_minmax(0,1fr)] lg:gap-x-u-40">
              <span className="block text-sm leading-[1.6] font-semibold tracking-[0.02em] text-navy tabular-nums lg:text-base">
                {`${i + 1}/${total}`}
              </span>
              <div className="mt-2 lg:mt-0">
              <h3 className="font-display text-[24px] leading-[1.1] font-semibold tracking-[-0.02em] text-balance sm:text-[28px] lg:fs-u-32">
                {s.lead}
              </h3>
              <p className="mt-4 max-w-[62ch] text-base leading-[1.6] text-fg/75 sm:text-lg lg:mt-u-20">{s.text}</p>
              </div>
            </Rise>
          </li>
        );
      })}
    </ol>
  );
}
