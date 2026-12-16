"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { IndustryGraphic } from "./IndustryGraphic";
import { CompanyPreview } from "./CompanyPreview";
import { ProjectPreview } from "./ProjectPreview";
import { ServicePreview } from "./ServicePreview";
import { duration, ease, navMenu } from "@/lib/motion";
import { Arrow } from "@/components/ui/Arrow";

// Nav dropdowns (layout after maisa.ai): column labels in 50% ink, large
// links, and a picture on the right — a live line drawing for Industries, the
// hovered service's hero photo and hub for Services (ServicePreview), the
// project's hero photo and standout result for Projects (ProjectPreview), and
// the contact photo with a way to get in touch for Company (CompanyPreview).

import {
  companyGroups,
  industries,
  projectGroups,
  serviceGroups,
  type Link,
  type MenuKey,
} from "./navData";

export { companyGroups, industries, projectGroups, serviceGroups, type MenuKey };

// Compact dropdowns (after mistral.ai): one panel per category, opening under
// its own trigger. Quiet sentence-case column labels, thin dividers between
// columns, one link style in every menu, and the drawing or picture on the
// right. Links carry no arrow at rest; it slides in on hover or focus.
const labelCls = "text-sm leading-none text-fg/50";
const linkCls =
  "group/link flex min-h-10 items-center justify-between gap-4 py-2 text-base leading-[1.25] text-fg transition-colors duration-[var(--duration-base)] hover:text-navy focus-visible:text-navy";

function Chev() {
  return (
    <svg
      aria-hidden
      width="6"
      height="10"
      viewBox="0 0 6 10"
      className="shrink-0 -translate-x-1 opacity-0 transition-[opacity,transform] duration-[var(--duration-base)] group-hover/link:translate-x-0 group-hover/link:opacity-100 group-focus-visible/link:translate-x-0 group-focus-visible/link:opacity-100"
    >
      <path
        d="M1 1l4 4-4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ViewAll({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      className="inline-block text-sm leading-none font-medium text-navy underline decoration-transparent underline-offset-4 transition-[text-decoration-color] duration-[var(--duration-base)] hover:decoration-current"
    >
      {children}
    </a>
  );
}

function Column({
  label,
  href,
  className = "",
  children,
}: {
  label: string;
  href?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`border-l border-fg/10 px-8 pt-8 pb-8 first:border-l-0 ${className}`}
    >
      {href ? (
        <a
          href={href}
          className={`${labelCls} block transition-colors hover:text-navy`}
        >
          {label}
        </a>
      ) : (
        <p className={labelCls}>{label}</p>
      )}
      <div className="mt-4">{children}</div>
    </div>
  );
}

function IndustriesPanel() {
  const [hover, setHover] = useState(0);
  const current = industries[hover];
  return (
    <div className="flex">
      <Column label="Industries" className="w-[320px]">
        <ul className="flex flex-col">
          {industries.map((ind, i) => (
            <li key={ind.key} className="border-b border-fg/10 last:border-b-0">
              <a
                href={ind.href}
                className={`${linkCls} ${hover === i ? "text-navy" : ""}`}
                onPointerEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
              >
                {ind.label}
                <Chev />
              </a>
            </li>
          ))}
        </ul>
      </Column>

      {/* the hovered industry, drawn: rebuilt from scratch on every change */}
      <div className="relative m-2 w-[460px] overflow-hidden rounded-[2px] bg-[#f2f3f8]">
        <div className="flex h-full items-center p-2">
          <IndustryGraphic key={current.key} industry={current.key} />
        </div>
      </div>
    </div>
  );
}

type Group = { label: string; href?: string; links: Link[] };

/** Link columns plus a picture on the right (Services, Projects, Company). */
function LinksPanel({
  groups,
  viewAll,
  widths,
  picture,
}: {
  groups: Group[];
  viewAll?: [string, string];
  widths: number[];
  /** draws the link being pointed at (null: none) */
  picture: (href: string | null) => React.ReactNode;
}) {
  const [hover, setHover] = useState<string | null>(null);
  // leaving waits a moment, so crossing between links doesn't pull back
  const timer = useRef(0);
  const point = (href: string | null) => {
    window.clearTimeout(timer.current);
    if (href) setHover(href);
    else timer.current = window.setTimeout(() => setHover(null), navMenu.service.rest);
  };
  return (
    <div className="flex">
      {groups.map((g, gi) => (
        <Column
          key={g.label}
          label={g.label}
          href={g.href}
          className="shrink-0"
        >
          <ul className="flex flex-col" style={{ width: widths[gi] }}>
            {g.links.map((l) => (
              <li key={l.href} className="border-b border-fg/10 last:border-b-0">
                <a href={l.href} className={linkCls} onPointerEnter={() => point(l.href)} onPointerLeave={() => point(null)} onFocus={() => point(l.href)} onBlur={() => point(null)}>
                  {l.label}
                  <Chev />
                </a>
              </li>
            ))}
          </ul>
          {viewAll && gi === groups.length - 1 && (
            <div className="mt-5">
              <ViewAll href={viewAll[0]}>{viewAll[1]}</ViewAll>
            </div>
          )}
        </Column>
      ))}
      {picture(hover)}
    </div>
  );
}

/** Panel contents for the open menu, cross-fading when the menu changes. */
export function MenuContent({ menu }: { menu: MenuKey }) {
  // no initial={false} here: it passes down and would stop the drawings building up
  return (
    <AnimatePresence mode="popLayout">
      <motion.div
        key={menu}
        className="w-max"
        initial={{ opacity: 0 }}
        animate={{
          opacity: 1,
          transition: {
            duration: navMenu.content.duration,
            ease: navMenu.content.ease,
            delay: 0.05,
          },
        }}
        exit={{
          opacity: 0,
          transition: { duration: duration.fast, ease: ease.in },
        }}
      >
        {menu === "industries" ? (
          <IndustriesPanel />
        ) : menu === "services" ? (
          <LinksPanel
            groups={serviceGroups}
            viewAll={["/all-services", "View All Services"]}
            widths={[280, 280]}
            picture={(href) => <ServicePreview href={href} />}
          />
        ) : menu === "projects" ? (
          <LinksPanel
            groups={projectGroups}
            viewAll={["/projects", "View all projects"]}
            widths={[340]}
            picture={(href) => <ProjectPreview href={href} />}
          />
        ) : (
          <LinksPanel groups={companyGroups} widths={[200]} picture={() => <CompanyPreview />} />
        )}
      </motion.div>
    </AnimatePresence>
  );
}

/* ---------------------------------------------------------------- mobile */

function Group({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <li className="border-b border-fg/10">
      <button
        type="button"
        aria-expanded={open}
        className="flex w-full items-center justify-between py-4 text-left text-xl leading-none"
        onClick={() => setOpen((v) => !v)}
      >
        {title}
        <svg
          aria-hidden
          width="12"
          height="8"
          viewBox="0 0 12 8"
          className={`transition-transform duration-[var(--duration-base)] ${open ? "rotate-180" : ""}`}
        >
          <path
            d="M1 1.5l5 5 5-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            className="overflow-hidden"
            initial={{ height: 0, opacity: 0 }}
            animate={{
              height: "auto",
              opacity: 1,
              transition: { duration: duration.base, ease: ease.out },
            }}
            exit={{
              height: 0,
              opacity: 0,
              transition: { duration: duration.fast, ease: ease.in },
            }}
          >
            <div className="pb-5">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

export function MobileMenu({
  onNavigate,
  cta = true,
}: {
  onNavigate: () => void;
  cta?: boolean;
}) {
  const sub = "block py-2 text-base leading-[1.3] text-fg/80";
  return (
    <ul className="flex flex-col px-5 pt-2 pb-6 text-fg">
      <Group title="Industries">
        {industries.map((i) => (
          <a key={i.key} href={i.href} className={sub} onClick={onNavigate}>
            {i.label}
          </a>
        ))}
      </Group>
      <Group title="Services">
        {serviceGroups.map((g) => (
          <div key={g.label} className="mt-3 first:mt-0">
            <p className="py-1 text-sm text-fg/50">{g.label}</p>
            {g.links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className={sub}
                onClick={onNavigate}
              >
                {l.label}
              </a>
            ))}
          </div>
        ))}
        <a
          href="/all-services"
          className="mt-3 block py-2 text-base font-medium text-navy"
          onClick={onNavigate}
        >
          View All Services
        </a>
      </Group>
      <Group title="Projects">
        {projectGroups[0].links.map((l) => (
          <a key={l.href} href={l.href} className={sub} onClick={onNavigate}>
            {l.label}
          </a>
        ))}
        <a
          href="/projects"
          className="mt-3 block py-2 text-base font-medium text-navy"
          onClick={onNavigate}
        >
          View all projects
        </a>
      </Group>
      {[["Client Resources", "/client-resources"]].map(([label, href]) => (
        <li key={label} className="border-b border-fg/10">
          <a
            href={href}
            className="block py-4 text-xl leading-none"
            onClick={onNavigate}
          >
            {label}
          </a>
        </li>
      ))}
      <Group title="Company">
        {companyGroups[0].links.map((l) => (
          <a key={l.href} href={l.href} className={sub} onClick={onNavigate}>
            {l.label}
          </a>
        ))}
      </Group>
      {/* temporary, to show the client the 404 page (see app/page-not-found) */}
      <li className="border-b border-fg/10">
        <a href="/page-not-found" className="block py-4 text-xl leading-none" onClick={onNavigate}>
          404
        </a>
      </li>
      {cta && (
        <li className="mt-6">
          <a
            href="/contact"
            onClick={onNavigate}
            className="cta btn btn-dark flex items-center justify-center gap-[9px] bg-navy px-5 py-4 text-base leading-[1.1] font-semibold text-bg"
          >
            Talk to a Project Lead
            <Arrow />
          </a>
        </li>
      )}
    </ul>
  );
}
