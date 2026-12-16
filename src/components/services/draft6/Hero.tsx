"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { duration, ease } from "@/lib/motion";
import { Arrow } from "@/components/ui/Arrow";
import { allServices as c } from "../allServicesData";
import { HeroHub } from "./HeroHub";

// Draft 6 hero: the H1 centred on the site's sky blue with its faint drafting
// grid, the navy button and a quiet second action, then the hub (HeroHub).
// The hero is exactly one screen tall: svh is the height left under the
// browser's own bars, and from lg the type, gaps and hub all scale with it.
// Behind it all, MWC's own crew walking a plant, streaked as if shot in motion;
// multiplied into the sky, so it can only darken it and the type keeps its contrast.
// It only grows past the screen when the screen is too short to hold it.

/** the second action: a quiet translucent button beside the navy one */
const ghost =
  "inline-flex items-center gap-[9px] rounded-[4px] border border-bg/30 bg-[rgb(0_20_64/0.3)] px-3 py-3.5 text-[clamp(13px,3.7vw,15px)] sm:px-6 leading-[1.1] font-semibold tracking-[-0.005em] whitespace-nowrap text-bg transition-colors duration-[var(--duration-base)] hover:border-bg/55 hover:bg-[rgb(0_20_64/0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bg sm:py-4 sm:text-base";

export function Draft6Hero() {
  const reduce = useReducedMotion();
  const rise = (d: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0, transition: { duration: duration.slow, ease: ease.out, delay: d } } };
  return (
    <header data-hero data-nav-theme="dark" data-nav-clear="" className="transition-grid relative isolate flex min-h-svh flex-col overflow-hidden bg-sky text-bg">
      <Image src="/services/hero-crew-motion.jpg" alt="" fill priority sizes="100vw" quality={75} className="-z-10 object-cover object-[19%_50%] opacity-70 mix-blend-multiply sm:object-center" />
      <div className="shell flex flex-1 flex-col items-center pt-[clamp(80px,13svh,150px)] pb-[clamp(16px,5svh,64px)] text-center">
        <motion.h1 {...rise(0)} className="max-w-[20ch] font-display text-[clamp(28px,min(8.4vw,4.6svh),48px)] leading-[1.08] font-semibold tracking-[-0.025em] text-balance lg:max-w-none lg:text-[clamp(34px,min(4.17vw,7.2svh),60px)]">
          {/* the H1, broken by hand into two lines on desktop */}
          <span className="lg:block">Project Management Consulting </span>
          <span className="lg:block">Services Built on Eight Workstreams</span>
        </motion.h1>
        <motion.div {...rise(0.15)} className="mt-[clamp(16px,3.4svh,40px)] flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          <a href={c.cta.button.href} className="cta btn btn-dark btn-raised flex items-center gap-[9px] bg-navy px-3 py-3.5 text-[clamp(13px,3.7vw,15px)] sm:px-6 leading-[1.1] font-semibold tracking-[-0.005em] whitespace-nowrap text-bg sm:py-4 sm:text-base">
            {c.cta.button.label}
            <Arrow />
          </a>
          <a href="#work" className={ghost}>
            {c.work.heading}
            <Arrow width={16} />
          </a>
        </motion.div>
        <HeroHub />
      </div>
    </header>
  );
}
