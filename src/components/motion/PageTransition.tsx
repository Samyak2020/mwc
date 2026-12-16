"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LIVE_SERVICES } from "@/lib/liveServices";
import { pageTransition as t } from "@/lib/motion";
import { zoomIn, zoomOut } from "./hubZoom";

// Pages that use the transition; other links navigate normally.
const pages = new Set(["/", "/about", "/all-services", "/careers", "/contact", "/client-resources", "/industries/power-producers", "/industries/utilities", "/industries/government", "/industries/commercial-industrial", "/industries/oil-gas", "/projects/power-generation", "/projects/solar-battery-storage", "/projects/transmission-distribution", "/projects/electric-vehicle-charging", "/projects/microgrids", "/privacy", "/terms"]);

// Where a link really leads: a service page that isn't published yet goes to
// All Services (the redirect in next.config).
const isService = (path: string) => path.startsWith("/services/");
const published = (path: string) => process.env.NODE_ENV === "development" || LIVE_SERVICES.includes(path.split("/")[2]);
const resolve = (path: string) => (isService(path) && !published(path) ? "/all-services" : path);

type Lenis = { scrollTo: (y: number, o: object) => void };
const lenis = () => (window as unknown as { __lenis?: Lenis }).__lenis;

/** the next page is in and its hero photo ready, or near enough */
const settled = async () => {
  const photo = document.querySelector<HTMLImageElement>("main header > img");
  await Promise.race([photo?.decode().catch(() => {}), new Promise((r) => setTimeout(r, t.photoWait * 1000))]);
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
};

type Phase = "cover" | "hold" | "reveal";

// The two layers, in the team cards' colours: sky (as on the name bar) then
// navy (as on the role bar, carrying a faint drafting grid). They stack in
// this order, so navy ends up on top.
const layers = ["bg-sky", "bg-navy transition-grid"] as const;

// Site-wide page transition (after podiumautomation.com). On a same-site link
// the layers slide up from the bottom one after another and cover the screen;
// the next page loads underneath; then the navy layer slides off the top while
// the new page rises into place. A pill on the All Services hub has its own way
// in: the camera goes through it into the service's page (hubZoom).
export function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase | null>(null);
  const [arrived, setArrived] = useState(false);
  const target = useRef<{ href: string; path: string } | null>(null);
  const zooming = useRef(false);
  const landed = useRef<(() => void) | null>(null);

  // the page has changed under the hub zoom
  useEffect(() => {
    landed.current?.();
    landed.current = null;
  }, [pathname]);

  // intercept link clicks
  useEffect(() => {
    const zoom = async (chip: HTMLElement, href: string) => {
      zooming.current = true;
      try {
        router.prefetch(href);
        const stage = await zoomIn(chip);
        const changed = new Promise<void>((r) => (landed.current = r));
        router.push(href);
        // if the page never comes, let the browser load it the plain way
        const late = window.setTimeout(() => window.location.assign(href), t.giveUp * 1000);
        await changed;
        window.clearTimeout(late);
        lenis()?.scrollTo(0, { immediate: true, force: true });
        window.scrollTo(0, 0);
        await settled();
        await zoomOut(stage);
      } finally {
        zooming.current = false;
      }
    };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest("a");
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;
      const path = resolve(url.pathname);
      if (!pages.has(path) && !isService(path)) return;
      e.preventDefault();
      if (zooming.current) return;
      if (path === window.location.pathname) {
        // an unpublished service, from All Services itself
        lenis()?.scrollTo(0, {});
        return;
      }
      // between the two legal pages: switch straight across, no transition
      const legal = (path: string) => path === "/privacy" || path === "/terms";
      if (reduce || (legal(path) && legal(window.location.pathname))) {
        router.push(path + url.search + url.hash);
        return;
      }
      const chip = a.closest<HTMLElement>(".hub-chip");
      if (chip && isService(path)) {
        void zoom(chip, path);
        return;
      }
      target.current = { href: path + url.search + url.hash, path };
      setArrived(false);
      setPhase("cover");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [reduce, router]);

  // the new page has rendered underneath
  useEffect(() => {
    if (phase === "hold" && pathname === target.current?.path) setArrived(true);
  }, [pathname, phase]);

  // page is in: jump to the top, then lift the navy layer while the page rises
  useEffect(() => {
    if (phase !== "hold" || !arrived) return;
    lenis()?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
    const id = requestAnimationFrame(() => {
      document.querySelector("main")?.animate([{ transform: `translateY(${t.rise}px)` }, { transform: "none" }], {
        duration: t.reveal * 1000,
        delay: t.revealDelay * 1000,
        easing: `cubic-bezier(${t.revealEase.join(",")})`,
      });
      setPhase("reveal");
    });
    return () => cancelAnimationFrame(id);
  }, [phase, arrived]);

  const last = layers.length - 1;
  return (
    <AnimatePresence>
      {phase && (
        <div key="page-transition" aria-hidden className="pointer-events-auto fixed inset-0 z-[100] overflow-hidden">
          {layers.map((cls, i) => {
            // on the way out only the top layer is left showing; it slides off
            if (phase === "reveal" && i !== last) return null;
            return (
              <motion.div
                key={cls}
                className={`absolute inset-0 ${cls}`}
                initial={{ y: "101%" }}
                animate={{ y: phase === "reveal" ? "-101%" : "0%" }}
                transition={
                  phase === "reveal"
                    ? { duration: t.reveal, ease: t.revealEase, delay: t.revealDelay }
                    : { duration: t.cover, ease: t.coverEase, delay: i * t.stagger }
                }
                onAnimationComplete={() => {
                  if (i !== last) return;
                  if (phase === "cover" && target.current) {
                    // covered: load the next page underneath
                    router.push(target.current.href);
                    setPhase("hold");
                  } else if (phase === "reveal") {
                    setPhase(null);
                  }
                }}
              />
            );
          })}
        </div>
      )}
    </AnimatePresence>
  );
}
