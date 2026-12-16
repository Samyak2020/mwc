"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import { NavLogoV2, useNavTheme } from "@/components/SiteNav";
import { MenuContent, MobileMenu, type MenuKey } from "./MegaMenu";
import { duration, ease, heroSequence, navMenu } from "@/lib/motion";
import { Arrow } from "@/components/ui/Arrow";

type Item = { label: string; href: string; menu?: MenuKey; section?: string[] };
const items: Item[] = [
  { label: "Industries", href: "#", menu: "industries", section: ["/industries"] },
  { label: "Services", href: "/all-services", menu: "services", section: ["/all-services", "/services"] },
  { label: "Projects", href: "/projects", menu: "projects", section: ["/projects"] },
  { label: "Client Resources", href: "/client-resources", section: ["/client-resources"] },
  { label: "Company", href: "/about", menu: "company", section: ["/about", "/careers"] },
  // temporary, to show the client the 404 page (see app/page-not-found)
  { label: "404", href: "/page-not-found", section: ["/page-not-found"] },
];

// Site header, after bayshore.ai: a full-width bar fixed to the top of the
// screen, logo on the left, the links centred, the CTA on the right. Over
// the top of the page it is transparent and takes its text colour
// from the section beneath (white on dark heroes, ink on light ones); once the
// page scrolls it turns solid paper with ink text and a hairline underneath.
//
// Industries, Services, Projects and Company open compact dropdowns (after
// mistral.ai): hovering or clicking drops that category's panel from under its
// trigger and blurs the page behind.
// Moving between triggers swaps the contents in place; Esc, a click outside
// or leaving the header closes it. Below 1280px the links fold into a menu.
export function SiteNavV2() {
  const pathname = usePathname();
  const onContact = pathname === "/contact";
  // the item whose section holds the current page gets a short rule under it
  const isCurrent = (it: Item) =>
    !!it.section?.some((p) => pathname === p || pathname.startsWith(p + "/"));
  const [menu, setMenu] = useState<MenuKey | null>(null);
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useNavTheme(barRef);

  useEffect(() => {
    // solid once scrolled, except over sections marked data-nav-clear
    const update = () => {
      const clear = [
        ...document.querySelectorAll<HTMLElement>("[data-nav-clear]"),
      ].some((s) => {
        const b = s.getBoundingClientRect();
        return b.top <= 36 && b.bottom > 36;
      });
      // … and always solid over sections marked data-nav-solid
      const solid = [
        ...document.querySelectorAll<HTMLElement>("[data-nav-solid]"),
      ].some((el) => {
        const b = el.getBoundingClientRect();
        return b.top <= 36 && b.bottom > 36;
      });
      setScrolled((window.scrollY > 8 || solid) && !clear);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  const openSoon = (m: MenuKey) => {
    clear();
    // already open: switch straight away; closed: wait a beat (hover intent)
    if (menu) setMenu(m);
    else timer.current = setTimeout(() => setMenu(m), navMenu.openDelay * 1000);
  };
  const closeSoon = () => {
    clear();
    timer.current = setTimeout(() => setMenu(null), navMenu.closeDelay * 1000);
  };
  const close = useCallback(() => {
    clear();
    setMenu(null);
  }, []);

  useEffect(() => {
    if (!menu && !mobile) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(null);
        setMobile(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu, mobile]);
  useEffect(() => clear, []);

  // the panel's size follows its contents (each menu differs) …
  const contentRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const read = () => setSize({ w: el.offsetWidth, h: el.offsetHeight });
    const ro = new ResizeObserver(read);
    ro.observe(el);
    read();
    return () => ro.disconnect();
  }, [menu]);
  // … and it opens under its own trigger, kept inside the window
  const triggers = useRef<Partial<Record<MenuKey, HTMLButtonElement | null>>>(
    {},
  );
  const [, reflow] = useState(0);
  useEffect(() => {
    if (!menu) return;
    const onResize = () => reflow((n) => n + 1);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [menu]);
  const btn = menu ? triggers.current[menu] : null;
  const left = btn
    ? Math.max(
        12,
        Math.min(
          btn.getBoundingClientRect().left,
          window.innerWidth - size.w - 12,
        ),
      )
    : 0;

  const raised = menu !== null || mobile;
  const solid = raised || scrolled;
  // current section: a 2px rule under the label, in the text colour
  const current =
    "relative after:absolute after:inset-x-3 after:-bottom-[7px] after:h-[2px] after:bg-current";
  const pill =
    "flex h-[30px] items-center gap-1.5 px-3 text-base leading-none font-medium tracking-[0.005em] whitespace-nowrap transition-[background-color] duration-[var(--duration-fast)] hover:bg-current/10 focus-visible:bg-current/10";

  return (
    <>
      {/* page blur behind the open menu */}
      <AnimatePresence>
        {raised && (
          <motion.div
            aria-hidden
            className="fixed inset-0 z-30 bg-[rgb(0_6_17/0.08)] backdrop-blur-[5px]"
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              transition: { duration: duration.base, ease: ease.out },
            }}
            exit={{
              opacity: 0,
              transition: { duration: duration.base, ease: ease.in },
            }}
            onClick={() => {
              close();
              setMobile(false);
            }}
          />
        )}
      </AnimatePresence>

      <motion.header
        className={`nav-fg fixed inset-x-0 top-0 z-40 ${solid ? "nav-open" : ""}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{
          duration: duration.slow,
          ease: ease.out,
          delay: heroSequence.chromeDelay,
        }}
        onPointerLeave={(e) => e.pointerType === "mouse" && menu && closeSoon()}
        onPointerEnter={(e) => e.pointerType === "mouse" && menu && clear()}
      >
        <div ref={barRef} className="relative">
          <div
            aria-hidden
            className={`nav-bar absolute inset-0 ${solid ? "is-solid" : ""}`}
          />
          <nav
            aria-label="Primary"
            // full width at every size: logo and CTA hold the edges, links stay centred
            className="relative grid h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-6 px-4 xl:h-[72px] xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] xl:px-8 min-[1800px]:px-12"
          >
            {/* plain <a> on purpose: PageTransition intercepts it for the panel */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              aria-label="MWC home"
              className="block shrink-0 justify-self-start"
            >
              <NavLogoV2 />
            </a>

            {/* centred links */}
            <ul className="hidden items-center gap-1 xl:flex">
              {items.map((it) => (
                <li key={it.label}>
                  {it.menu ? (
                    <button
                      ref={(el) => {
                        triggers.current[it.menu!] = el;
                      }}
                      type="button"
                      aria-expanded={menu === it.menu}
                      aria-controls="nav-panel"
                      className={`${pill} ${menu === it.menu ? "bg-current/10" : ""} ${isCurrent(it) ? current : ""}`}
                      onPointerEnter={(e) =>
                        e.pointerType === "mouse" && openSoon(it.menu!)
                      }
                      onClick={() => {
                        clear();
                        setMenu((m) => (m === it.menu ? null : it.menu!));
                      }}
                    >
                      {it.label}
                      <svg
                        aria-hidden
                        width="9"
                        height="5"
                        viewBox="0 0 10 6"
                        className={`opacity-60 transition-transform duration-[var(--duration-base)] ${menu === it.menu ? "rotate-180" : ""}`}
                      >
                        <path
                          d="M1 1l4 4 4-4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  ) : (
                    <a
                      href={it.href}
                      aria-current={isCurrent(it) ? "page" : undefined}
                      className={`${pill} ${isCurrent(it) ? current : ""}`}
                      onPointerEnter={(e) =>
                        e.pointerType === "mouse" && menu && closeSoon()
                      }
                    >
                      {it.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>

            {/* right: the CTA (not on the contact page itself) */}
            <div className="hidden items-center gap-2 justify-self-end xl:flex">
              {!onContact && (
                <a
                  href="/contact"
                  className="nav-cta cta btn btn-dark flex h-[38px] items-center justify-center gap-2 px-4 text-sm leading-none font-semibold tracking-[-0.005em] whitespace-nowrap"
                >
                  Talk to a Project Lead
                  <Arrow width={16} />
                </a>
              )}
            </div>

            {/* mobile / tablet: two lines that cross into an X */}
            <button
              type="button"
              className="relative -mr-2 size-10 justify-self-end xl:hidden"
              aria-label={mobile ? "Close menu" : "Open menu"}
              aria-expanded={mobile}
              aria-controls="mobile-menu"
              onClick={() => setMobile((v) => !v)}
            >
              <span
                aria-hidden
                className={`absolute top-1/2 left-1/2 h-[1.5px] w-5 -translate-x-1/2 bg-current transition-[translate,rotate] duration-[var(--duration-base)] ease-out ${
                  mobile ? "-translate-y-1/2 rotate-45" : "-translate-y-[4px]"
                }`}
              />
              <span
                aria-hidden
                className={`absolute top-1/2 left-1/2 h-[1.5px] w-5 -translate-x-1/2 bg-current transition-[translate,rotate] duration-[var(--duration-base)] ease-out ${
                  mobile ? "-translate-y-1/2 -rotate-45" : "translate-y-[3px]"
                }`}
              />
            </button>
          </nav>
        </div>

        {/* desktop dropdown: one compact panel under the open category; moving
            to another trigger slides it across and resizes it to fit */}
        <AnimatePresence>
          {menu && (
            <motion.div
              id="nav-panel"
              className="absolute top-full hidden overflow-hidden border border-fg/10 bg-bg text-fg shadow-[0_24px_48px_-20px_rgb(0_6_17/0.3)] xl:block"
              initial={{ height: 0, left, width: size.w || "auto" }}
              animate={{
                height: size.h,
                left,
                width: size.w || "auto",
                transition: navMenu.panel,
              }}
              exit={{
                height: 0,
                transition: { duration: duration.base, ease: ease.in },
              }}
            >
              <div ref={contentRef} className="w-max">
                <MenuContent menu={menu} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* mobile menu */}
        <AnimatePresence>
          {mobile && (
            <motion.div
              id="mobile-menu"
              className="absolute inset-x-0 top-full max-h-[calc(100svh-64px)] overflow-y-auto bg-bg xl:hidden"
              initial={{ opacity: 0, y: -8 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: { duration: duration.base, ease: ease.out },
              }}
              exit={{
                opacity: 0,
                y: -8,
                transition: { duration: duration.fast, ease: ease.in },
              }}
            >
              <div className="mx-auto max-w-[720px]">
                <MobileMenu
                  onNavigate={() => setMobile(false)}
                  cta={!onContact}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>
    </>
  );
}
