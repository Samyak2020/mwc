"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useId, useRef, useState } from "react";
import { Arrow } from "@/components/ui/Arrow";
import { duration, ease } from "@/lib/motion";

type Group = {
  label: string;
  items: { lead: string; text?: string; href: string }[];
};

// Services, after a tabbed reference: the categories listed on the left with a
// dot marking the open one; choosing one swaps the services shown beside it.
// On phones the categories become a row of pill tabs that swipes sideways,
// right above the list they change, with the footer link after the list.
export function ServiceTabs({
  groups,
  footer,
  fit,
}: {
  groups: Group[];
  footer?: React.ReactNode;
  /** hold the panel at the longest group's height instead of a fixed 320px */
  fit?: boolean;
}) {
  const [open, setOpen] = useState(0);
  const reduce = useReducedMotion();
  const uid = useId();
  const g = groups[open];
  const bar = useRef<HTMLDivElement>(null);
  const choose = (i: number, el: HTMLElement) => {
    setOpen(i);
    // on phones, bring a part-hidden pill fully into the row
    const row = bar.current;
    if (row && row.scrollWidth > row.clientWidth) {
      el.scrollIntoView({ inline: "nearest", block: "nearest", behavior: reduce ? "auto" : "smooth" });
    }
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[calc(var(--u)*300)_minmax(0,1fr)] lg:gap-u-96">
      <div className="contents lg:flex lg:flex-col lg:gap-u-48">
        <div
          ref={bar}
          role="tablist"
          className="no-scrollbar -mx-4 -mb-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 [scroll-padding-inline:16px] md:mx-0 md:px-0 lg:mb-0 lg:snap-none lg:flex-col lg:gap-4 lg:overflow-visible lg:pb-0"
        >
          {groups.map((x, i) => {
            const on = i === open;
            return (
              <button
                key={x.label}
                id={`${uid}-tab-${i}`}
                role="tab"
                aria-selected={on}
                aria-controls={`${uid}-panel`}
                onClick={(e) => choose(i, e.currentTarget)}
                className={`group flex h-10 shrink-0 snap-start items-center gap-3 rounded-full border px-4 text-left text-[15px] leading-[1.2] whitespace-nowrap transition-colors duration-[var(--duration-base)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy lg:h-auto lg:rounded-none lg:border-0 lg:bg-transparent lg:px-0 lg:text-lg lg:whitespace-normal ${
                  on ? "border-navy bg-navy text-bg lg:text-fg" : "border-fg/20 text-fg/80 hover:border-fg/40 lg:text-fg/45 lg:hover:text-fg/75"
                }`}
              >
                <span
                  aria-hidden
                  className={`hidden size-[14px] shrink-0 place-items-center rounded-full border transition-colors lg:grid duration-[var(--duration-base)] ${on ? "border-fg" : "border-fg/30 group-hover:border-fg/55"}`}
                >
                  <span
                    className={`size-[6px] rounded-full bg-fg transition-transform duration-[var(--duration-base)] ${on ? "scale-100" : "scale-0"}`}
                  />
                </span>
                {x.label}
              </button>
            );
          })}
        </div>
        {footer && <div className="order-last lg:order-none">{footer}</div>}
      </div>

      <div
        id={`${uid}-panel`}
        role="tabpanel"
        aria-labelledby={`${uid}-tab-${open}`}
        className={fit ? "lg:min-h-[var(--fit)]" : "min-h-[320px]"}
        // a title-only row: 28px above and below, a 25px line, a 1px rule
        style={fit ? { ["--fit" as string]: `calc(${Math.max(...groups.map((x) => x.items.length))} * 82px)` } : undefined}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.ul
            key={open}
            className="flex flex-col"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: duration.base, ease: ease.out }}
          >
            {g.items.map((it) => (
              <li key={it.lead} className="border-t border-fg/15 last:border-b">
                <a
                  href={it.href}
                  className={`cta group grid gap-3 py-7 lg:items-baseline lg:gap-u-56 lg:py-u-32 ${it.text ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_auto]" : "grid-cols-[minmax(0,1fr)_auto] items-baseline"}`}
                >
                  <span className="flex items-baseline justify-between gap-4 text-xl leading-[1.25] font-semibold tracking-[-0.01em] transition-colors duration-[var(--duration-base)] group-hover:text-navy">
                    {it.lead}
                    {it.text && (
                      <span aria-hidden className="shrink-0 text-fg/60 lg:hidden">
                        <Arrow width={18} />
                      </span>
                    )}
                  </span>
                  {it.text && (
                    <span className="max-w-[520px] text-base leading-[1.55] text-fg/70">
                      {it.text}
                    </span>
                  )}
                  <span className={`${it.text ? "hidden lg:block" : ""} text-fg/60 transition-colors duration-[var(--duration-base)] group-hover:text-navy`}>
                    <Arrow width={18} />
                  </span>
                </a>
              </li>
            ))}
          </motion.ul>
        </AnimatePresence>
      </div>
    </div>
  );
}
