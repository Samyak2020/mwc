"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { navMenu } from "@/lib/motion";

// The picture in the Projects menu: each project page's hero photo with the
// page's standout result set over it. Figures and facts are the pages' own.
const RESULTS = [
  {
    href: "/projects/power-generation",
    photo: "/projects/power-generation/hero.jpg",
    figure: "About $5M",
    text: "in claimed change orders per outage, resolved at roughly 20% of what was submitted",
  },
  {
    href: "/projects/solar-battery-storage",
    photo: "/projects/photos/solar-hero.jpg",
    figure: "30 to 45 Days",
    text: "for community solar permits, cut from three months",
  },
  {
    href: "/projects/transmission-distribution",
    photo: "/projects/photos/substation-hero.jpg",
    figure: "6 to 8 Weeks",
    text: "for new electric service requests, cut from 12 to 14 weeks",
  },
  {
    href: "/projects/electric-vehicle-charging",
    photo: "/projects/photos/ev-hero.jpg",
    figure: "150+ Stations",
    text: "and 5 fast charging sites delivered under one utility program",
  },
  {
    href: "/projects/microgrids",
    photo: "/projects/photos/microgrid-hero.jpg",
    figure: "Kept Running",
    text: "A wastewater treatment system stayed in operation while its microgrid was built",
  },
];

/** Opens on the first project and keeps the last one pointed at. */
export function ProjectPreview({ href }: { href: string | null }) {
  const [shown, setShown] = useState(RESULTS[0].href);
  if (href && href !== shown) setShown(href);
  const { photo, text } = navMenu.project;
  const r = RESULTS.find((x) => x.href === shown) ?? RESULTS[0];
  return (
    <div aria-hidden className="relative isolate m-2 min-h-[376px] w-[420px] shrink-0 overflow-hidden rounded-[2px] bg-navy text-bg">
      {RESULTS.map((x) => (
        <motion.div key={x.href} className="absolute inset-0 -z-10" initial={false} animate={{ opacity: x === r ? 1 : 0, scale: x === r ? 1 : photo.scale }} transition={photo.transition}>
          <Image src={x.photo} alt="" fill loading="eager" sizes="840px" className="object-cover" />
          {/* navy rises behind the words so white type reads on any photo */}
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_20_64/0)_30%,rgb(0_20_64/0.62)_62%,rgb(0_20_64/0.9)_100%)]" />
        </motion.div>
      ))}
      <AnimatePresence initial={false}>
        <motion.div key={r.href} className="absolute inset-x-0 bottom-0 p-6" initial={{ opacity: 0, y: text.rise }} animate={{ opacity: 1, y: 0, transition: text.in }} exit={{ opacity: 0, transition: text.out }}>
          <p className="font-display text-[44px] leading-none font-semibold tracking-[-0.025em]">{r.figure}</p>
          <p className="mt-3 max-w-[34ch] text-[17px] leading-[1.4] text-pretty">{r.text}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
