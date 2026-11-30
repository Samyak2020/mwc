"use client";

import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { Arrow } from "@/components/ui/Arrow";
import { duration, ease, PHOTO_QUALITY } from "@/lib/motion";
import type { Resource } from "./resourcesData";

// The form in front of a gated resource (brochures, case studies): the
// resource's cover photograph with its title and a ruled format and size row
// across its foot, the form beside it in the contact page's field style.
// Phones drop the photograph and set the title and file details under the
// heading, as a bottom sheet. Once someone has filled it in, the other gated
// resources open straight to their download.

const label = "text-[15px] leading-[1.3] font-medium text-fg/80";
const field =
  "w-full rounded-[4px] border border-fg/30 bg-transparent px-5 py-3.5 text-[17px] text-fg caret-navy placeholder:text-fg/45 outline-none transition-colors duration-[var(--duration-fast)] hover:border-fg/60 focus-visible:border-navy focus-visible:ring-1 focus-visible:ring-navy";
const btn =
  "cta btn btn-dark btn-raised inline-flex items-center justify-center gap-[9px] bg-navy px-6 py-4 text-base leading-[1.1] font-semibold tracking-[-0.005em] whitespace-nowrap text-bg";

export type Recipient = { name: string };

/** start the file's download; a no-op in the prototype until the PDFs are supplied */
function startDownload(r: Resource) {
  if (!r.file) return;
  const a = document.createElement("a");
  a.href = r.file;
  a.download = "";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

type Lenis = { stop: () => void; start: () => void };
const lenis = () => (window as unknown as { __lenis?: Lenis }).__lenis;

/** the form's heading */
const ask = (r: Resource) => (r.category === "Case Studies" ? "Get the Case Study" : "Get the Brochure");
const format = (r: Resource) => (r.meta.startsWith("PDF") ? r.meta : "PDF");
/** what the download button says for each kind of gated resource */
export const getLabel = (r: Resource) => (r.category === "Case Studies" ? "Download the Case Study" : "Download the Brochure");

function Field({ id, text, children }: { id: string; text: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 sm:gap-3">
      <label htmlFor={id} className={label}>
        {text}
      </label>
      {children}
    </div>
  );
}

/** the file's format and size, in two ruled cells */
function Spec({ r }: { r: Resource }) {
  return (
    <dl className="grid grid-cols-2 border-t border-bg/20 text-sm leading-[1.35] tabular-nums">
      <div className="flex min-w-0 flex-col gap-1 py-3 pr-4">
        <dt className="text-bg/65">Format</dt>
        <dd className="font-medium">{format(r)}</dd>
      </div>
      <div className="flex min-w-0 flex-col gap-1 border-l border-bg/20 py-3 pl-4">
        <dt className="text-bg/65">Size</dt>
        <dd className="font-medium">{r.size ?? "—"}</dd>
      </div>
    </dl>
  );
}

export function GatedForm({
  r,
  recipient,
  onSend,
  onClose,
}: {
  r: Resource | null;
  /** who filled the form in earlier this visit, if anyone */
  recipient: Recipient | null;
  onSend: (who: Recipient) => void;
  onClose: () => void;
}) {
  const reduce = useReducedMotion();
  const uid = useId();
  const panel = useRef<HTMLDivElement>(null);
  const [sent, setSent] = useState(false);
  const open = r !== null;
  const ready = sent || recipient !== null;

  // while open: the page holds still, Escape closes, Tab stays inside, and
  // focus goes back to whatever opened it
  useEffect(() => {
    if (!open) return;
    const back = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    lenis()?.stop();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !panel.current) return;
      const els = [...panel.current.querySelectorAll<HTMLElement>("input, button, a[href], select, textarea")];
      if (!els.length) return;
      const a = els[0], z = els[els.length - 1];
      if (e.shiftKey && document.activeElement === a) {
        e.preventDefault();
        z.focus();
      } else if (!e.shiftKey && document.activeElement === z) {
        e.preventDefault();
        a.focus();
      }
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      html.style.overflow = prev;
      lenis()?.start();
      back?.focus();
    };
  }, [open, onClose]);

  // a fresh form each time it opens
  useEffect(() => {
    if (open) setSent(false);
  }, [open, r]);

  // once it's issued, the download starts on its own a moment later
  useEffect(() => {
    if (!r || !ready) return;
    const t = window.setTimeout(() => startDownload(r), 800);
    return () => window.clearTimeout(t);
  }, [r, ready]);

  // focus the first field, or the download once it's ready
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => {
      const el = panel.current?.querySelector<HTMLElement>(ready ? "[data-primary]" : "input");
      (el ?? panel.current)?.focus();
    }, 60);
    return () => window.clearTimeout(t);
  }, [open, ready, r]);

  return (
    <AnimatePresence>
      {r && (
        <motion.div
          key="gate"
          className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: duration.base, ease: ease.out } }}
          exit={{ opacity: 0, transition: { duration: duration.fast, ease: ease.in } }}
        >
          {/* the page behind, dimmed toward navy; a click on it closes */}
          <div aria-hidden className="absolute inset-0 bg-[rgb(0_6_17/0.6)]" onClick={onClose} />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${uid}-title`}
            tabIndex={-1}
            data-lenis-prevent
            className="relative grid max-h-[92svh] w-full overflow-y-auto overscroll-contain rounded-t-[4px] bg-bg text-fg shadow-[0_32px_64px_-32px_rgb(0_6_17/0.6)] outline-none sm:max-w-[600px] sm:rounded-[4px] lg:max-h-[min(92svh,720px)] lg:max-w-[960px] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:overflow-hidden"
            initial={reduce ? false : { y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1, transition: { duration: duration.slow, ease: ease.out } }}
            exit={reduce ? undefined : { y: 16, opacity: 0, transition: { duration: duration.fast, ease: ease.in } }}
          >
            {/* the cover: the resource's photograph, its title and file details (desktop) */}
            <div className="relative hidden min-h-[520px] overflow-hidden bg-black text-bg lg:block">
              <Image src={r.image} alt="" fill sizes="400px" quality={PHOTO_QUALITY} className="object-cover" />
              <div aria-hidden className="absolute inset-0 bg-[linear-gradient(0deg,rgb(0_0_0/0.9)_0%,rgb(0_0_0/0.72)_36%,rgb(0_0_0/0)_66%)]" />
              <div className="absolute inset-x-0 bottom-0 px-8 pb-6">
                <p className="mb-5 text-[26px] leading-[1.15] font-semibold tracking-[-0.02em] text-balance">{r.title}</p>
                <Spec r={r} />
              </div>
            </div>

            {/* the form, or the download once it's sent */}
            <div className="relative flex flex-col p-6 pt-8 sm:p-10 lg:justify-center lg:overflow-y-auto lg:p-12" data-lenis-prevent>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="absolute top-3 right-3 grid size-10 place-items-center rounded-[4px] text-fg/55 transition-colors duration-[var(--duration-fast)] hover:bg-fg/5 hover:text-fg focus-visible:outline-2 focus-visible:outline-navy"
              >
                <svg aria-hidden width="14" height="14" viewBox="0 0 14 14">
                  <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>

              {ready ? (
                <h2 id={`${uid}-title`} className="display pr-10 text-[32px] leading-none sm:text-[40px]">
                  Thank you{recipient?.name ? `, ${recipient.name.split(" ")[0]}` : ""}
                </h2>
              ) : (
                <h2 id={`${uid}-title`} className="pr-10 text-[28px] leading-[1.15] font-semibold tracking-[-0.02em] sm:text-[32px]">
                  {ask(r)}
                </h2>
              )}
              {/* phones and tablets: what's being sent, under the heading */}
              <div className="mt-4 flex flex-col gap-1 border-y border-fg/15 py-3 lg:hidden">
                <p className="text-[17px] leading-[1.3] font-semibold tracking-[-0.01em] text-balance">{r.title}</p>
                <p className="text-sm text-fg/60 tabular-nums">
                  {format(r)}
                  {r.size && ` · ${r.size}`}
                </p>
              </div>

              {ready ? (
                <div role="status" className="flex flex-col">
                  <p className="mt-4 max-w-[400px] text-base leading-[1.55] text-fg/70">Your download will start in a moment.</p>
                  <div className="mt-8 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-8 lg:mt-10">
                    <button type="button" data-primary className={btn} onClick={() => startDownload(r)}>
                      Retry Download
                      <svg aria-hidden width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M8 2v8M4.5 6.5 8 10l3.5-3.5M2.5 13.5h11" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="text-base font-semibold text-navy underline decoration-transparent underline-offset-4 transition-[text-decoration-color] duration-[var(--duration-base)] hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy"
                    >
                      Back to Resources
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  className="mt-6 flex flex-col gap-6 sm:mt-8"
                  onSubmit={(e) => {
                    // prototype: no backend yet, so confirm in place
                    e.preventDefault();
                    const d = new FormData(e.currentTarget);
                    setSent(true);
                    onSend({ name: String(d.get("name") ?? "").trim() });
                  }}
                >
                  <div className="flex flex-col gap-6">
                    <Field id={`${uid}-name`} text="What’s your name?">
                      <input id={`${uid}-name`} name="name" required autoComplete="name" placeholder="Full name" className={field} />
                    </Field>
                    <Field id={`${uid}-email`} text="What’s your email address?">
                      <input id={`${uid}-email`} name="email" type="email" required autoComplete="email" placeholder="Email address" className={field} />
                    </Field>
                  </div>
                  <input type="hidden" name="resource" value={r.title} />
                  <div className="pt-2">
                    <button type="submit" className={btn}>
                      {getLabel(r)}
                      <Arrow />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
