"use client";

import Image from "next/image";
import { Arrow } from "@/components/ui/Arrow";
import { Band } from "@/components/about/Band";
import type { ProjectRecord } from "./ProjectSections";

// Three takes on the project record card, for comparison on
// /drafts/record-cards. Same records, type, colours and band as the live
// card; only the layout and emphasis change.
//   A  the live card, unslopped: the result as the headline figure
//   B  close-out record: title and result, a framed plate, a ruled register
//   C  photo-led: the photograph fills the card, the facts on a solid panel

type P = { r: ProjectRecord; i: number; n: number };

const split = (r: ProjectRecord) => ({
  facts: r.facts.filter((f) => f.term !== "Result"),
  result: r.facts.find((f) => f.term === "Result"),
});
const ground = (i: number, n: number) => (n > 1 && i === 0 ? "bg-sky" : "bg-navy");
const buttonOn = (i: number, n: number) => (n > 1 && i === 0 ? "btn-dark bg-navy" : "bg-sky");
const btn = "cta btn inline-flex shrink-0 items-center justify-center gap-[9px] px-6 py-4 text-base leading-[1.1] font-semibold tracking-[-0.005em] whitespace-nowrap text-bg";

function Photo({ r, sizes }: { r: ProjectRecord; sizes: string }) {
  if (!r.image) return <div aria-hidden className="absolute inset-0 bg-bg/10" />;
  return <Image src={r.image.src} alt={r.image.alt} fill sizes={sizes} className="object-cover" />;
}

function Workstreams({ r, className = "" }: { r: ProjectRecord; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-x-5 gap-y-1 text-base leading-[1.5] ${className}`}>
      {r.workstreams.map((w) => (
        <li key={w.href}>
          <a href={w.href} className="text-bg/90 underline decoration-bg/40 underline-offset-4 transition-[text-decoration-color] duration-[var(--duration-fast)] hover:decoration-bg">
            {w.label}
          </a>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ A */

// The live card after an unslop pass. The result is what the card proves, so
// it is set as the headline figure right under the title; the dotted meta line
// becomes a quiet count in the corner; workstreams sit in one muted line so
// the case study button is the only action.
export function RecordCardA({ r, i, n }: P) {
  const { facts, result } = split(r);
  return (
    <article aria-labelledby={`a-${r.id}`} className={`relative overflow-hidden rounded-[4px] text-bg ${ground(i, n)}`}>
      <div className="grid lg:grid-cols-12">
        <div className={`relative aspect-[16/10] lg:col-span-5 lg:aspect-auto ${i % 2 ? "lg:order-2" : ""}`}>
          <Photo r={r} sizes="(min-width: 1024px) 40vw, 100vw" />
        </div>
        <div className="flex flex-col p-6 sm:p-10 lg:col-span-7">
          <div className="flex items-start justify-between gap-6">
            <h3 id={`a-${r.id}`} className="text-[28px] leading-[1.12] font-semibold tracking-[-0.02em] text-balance lg:text-[36px]">
              {r.title}
            </h3>
          </div>
          {result && (
            <p className="mt-6 max-w-[30ch] text-[24px] leading-[1.25] font-medium tracking-[-0.015em] text-balance lg:text-[30px]">
              {result.text}
            </p>
          )}
          <dl className="mt-10 grid gap-6 border-t border-bg/25 pt-6 sm:grid-cols-[minmax(0,4fr)_minmax(0,5fr)_minmax(0,4fr)] sm:gap-8">
            {facts.map((f) => (
              <div key={f.term} className="flex flex-col gap-2">
                <dt className="text-sm text-bg/70">{f.term}</dt>
                <dd className="text-[15px] leading-[1.5] text-bg/90">{f.text}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between lg:mt-auto lg:pt-10">
            <Workstreams r={r} className="text-[15px]" />
            <a href={r.link.href} className={`${btn} ${buttonOn(i, n)} self-start sm:self-auto`}>
              {r.link.label}
              <Arrow />
            </a>
          </div>
        </div>
      </div>
      {r.band && <Band phrases={r.band} className={`h-8 ${n > 1 && i === 0 ? "bg-navy!" : ""}`} />}
    </article>
  );
}

/* ------------------------------------------------------------------ B */

// The close-out record: the document an owner's representative hands over.
// Title and result lead on the left, the photograph sits as a framed plate on
// the right, and owner, scope and role run underneath as a ruled register,
// term on the left, entry on the right, as on a project record sheet.
export function RecordCardB({ r, i, n }: P) {
  const { facts, result } = split(r);
  return (
    <article aria-labelledby={`b-${r.id}`} className={`relative overflow-hidden rounded-[4px] text-bg ${ground(i, n)}`}>
      <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-12 lg:gap-12 lg:p-12">
        <div className="flex flex-col lg:col-span-7">
          <h3 id={`b-${r.id}`} className="mt-3 text-[30px] leading-[1.1] font-semibold tracking-[-0.02em] text-balance lg:text-[40px]">
            {r.title}
          </h3>
          {result && (
            <p className="mt-5 max-w-[30ch] text-[22px] leading-[1.3] font-medium tracking-[-0.015em] text-balance lg:text-[26px]">{result.text}</p>
          )}

          {/* the register: term on the left, entry on the right */}
          <dl className="mt-8 border-t border-bg/30">
            {facts.map((f) => (
              <div key={f.term} className="grid gap-1 border-b border-bg/20 py-3 sm:grid-cols-[120px_minmax(0,1fr)] sm:gap-6">
                <dt className="text-sm leading-[1.5] text-bg/70">{f.term}</dt>
                <dd className="text-[15px] leading-[1.5]">{f.text}</dd>
              </div>
            ))}
            <div className="grid gap-1 border-b border-bg/20 py-3 sm:grid-cols-[120px_minmax(0,1fr)] sm:gap-6">
              <dt className="text-sm leading-[1.5] text-bg/70">Workstreams</dt>
              <dd>
                <Workstreams r={r} className="text-[15px]" />
              </dd>
            </div>
          </dl>
          <div className="mt-8">
            <a href={r.link.href} className={`${btn} ${buttonOn(i, n)}`}>
              {r.link.label}
              <Arrow />
            </a>
          </div>
        </div>

        {/* the plate: framed, with the photograph's own description under it */}
        <figure className="flex flex-col lg:col-span-5">
          <div className="flex-1 rounded-[2px] bg-bg/10 p-2">
            <div className="relative aspect-[4/3] h-full overflow-hidden lg:aspect-auto lg:min-h-[320px]">
              <Photo r={r} sizes="(min-width: 1024px) 34vw, 100vw" />
            </div>
          </div>
          {r.image && <figcaption className="mt-3 text-sm leading-[1.4] text-bg/65">{r.image.alt}</figcaption>}
        </figure>
      </div>
      {r.band && <Band phrases={r.band} className={`h-8 ${n > 1 && i === 0 ? "bg-navy!" : ""}`} />}
    </article>
  );
}

/* ------------------------------------------------------------------ C */

// Photo-led: the photograph fills the left of the card with the title on it
// over a navy shade; the panel on the right leads with the result, set
// largest, then owner, scope and role, then the workstreams and the case study.
export function RecordCardC({ r, i, n }: P) {
  const { facts, result } = split(r);
  const panel = n > 1 && i === 0 ? "bg-sky" : "bg-navy";
  return (
    <article aria-labelledby={`c-${r.id}`} className="relative overflow-hidden rounded-[4px] bg-navy text-bg">
      <div className="grid lg:min-h-[640px] lg:grid-cols-12">
        <div className="relative min-h-[420px] lg:col-span-7">
          <Photo r={r} sizes="(min-width: 1024px) 58vw, 100vw" />
          {/* a black shade from the foot, so the type reads on any photograph */}
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(0deg,rgb(0_0_0/0.85)_0%,rgb(0_0_0/0.5)_40%,rgb(0_0_0/0)_70%)]" />
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10">
            <h3 id={`c-${r.id}`} className="text-[30px] leading-[1.1] font-semibold tracking-[-0.02em] text-balance lg:text-[44px]">
              {r.title}
            </h3>
          </div>
        </div>
        <div className={`flex flex-col gap-6 p-6 sm:p-10 lg:col-span-5 ${panel}`}>
          <dl className="flex flex-col gap-5">
            {/* the result first: what the record proves, set largest */}
            {result && (
              <div className="flex flex-col gap-2">
                <dt className="text-sm text-bg/75">{result.term}</dt>
                <dd className="text-[22px] leading-[1.3] font-semibold tracking-[-0.015em] text-balance lg:text-[26px]">{result.text}</dd>
              </div>
            )}
            {facts.map((f) => (
              <div key={f.term} className="flex flex-col gap-1 border-t border-bg/25 pt-4">
                <dt className="text-sm text-bg/75">{f.term}</dt>
                <dd className="text-base leading-[1.5] text-bg">{f.text}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-auto flex flex-col gap-5 border-t border-bg/25 pt-6">
            <Workstreams r={r} className="text-sm" />
            <a href={r.link.href} className={`${btn} ${n > 1 && i === 0 ? "btn-dark bg-navy" : "bg-sky"} self-start`}>
              {r.link.label}
              <Arrow />
            </a>
          </div>
        </div>
      </div>
      {r.band && <Band phrases={r.band} className={`h-8 ${n > 1 && i === 0 ? "bg-navy!" : ""}`} />}
    </article>
  );
}

/* ------------------------------------------------------------------ D */

// The Power Generation record, as a card: title and owner, scope and role on
// the left; the photograph at 4:5 in the middle; the result, set large, with
// the workstreams and the case study link on the right.
export function RecordCardD({ r, i, n }: P) {
  const { facts, result } = split(r);
  return (
    <article aria-labelledby={`d-${r.id}`} className={`relative overflow-hidden rounded-[4px] text-bg ${ground(i, n)}`}>
      <div className="flex flex-col gap-8 p-6 sm:p-10 lg:flex-row lg:items-start lg:gap-12">
        <div className="flex flex-col lg:w-[30%]">
          <h3 id={`d-${r.id}`} className="text-[28px] leading-[1.15] font-semibold tracking-[-0.02em] text-balance lg:text-[34px]">
            {r.title}
          </h3>
          <dl className="mt-8 flex flex-col gap-5">
            {facts.map((f) => (
              <div key={f.term} className="flex flex-col gap-1">
                <dt className="text-sm text-bg/70">{f.term}</dt>
                <dd className="text-base leading-[1.5] text-bg">{f.text}</dd>
              </div>
            ))}
          </dl>
        </div>
        {/* on phones the result comes before the photograph */}
        <div className="relative order-3 aspect-[4/5] w-full shrink-0 overflow-hidden rounded-[2px] lg:order-none lg:w-[30%]">
          <Photo r={r} sizes="(min-width: 1024px) 30vw, 100vw" />
        </div>
        <div className="order-2 flex flex-col lg:order-none lg:flex-1">
          {result && (
            <>
              <p className="text-sm text-bg/70">{result.term}</p>
              <p className="mt-2 text-[22px] leading-[1.3] font-semibold tracking-[-0.015em] text-balance lg:text-[26px]">{result.text}</p>
            </>
          )}
          <p className="mt-8 text-sm text-bg/70">Workstreams</p>
          <Workstreams r={r} className="mt-2 text-sm" />
          <a href={r.link.href} className="cta group mt-8 inline-flex w-fit items-center gap-2 text-base leading-[1.3] font-semibold text-bg underline decoration-transparent underline-offset-4 transition-[text-decoration-color] duration-[var(--duration-base)] hover:decoration-current">
            {r.link.label}
            <Arrow />
          </a>
        </div>
      </div>
      {r.band && <Band phrases={r.band} className={`h-8 ${n > 1 && i === 0 ? "bg-navy!" : ""}`} />}
    </article>
  );
}
