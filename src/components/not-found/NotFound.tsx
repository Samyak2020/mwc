import { Blueprint } from "@/components/nav/Blueprint";
import { Line, RevealHeading } from "@/components/motion/LineReveal";
import { HairlineFigure } from "@/components/services/draft6/hairline/HairlineFigure";
import { WsDefs } from "@/components/services/draft6/WsDefs";

// The plans under the site: Blueprint draws them for the nav's 30° view, this
// turns them onto the figure's ground (site.js: azimuth 30, k 0.45).
const A = Math.PI / 6, K = 0.45, c = Math.cos(A), s = Math.sin(A);
const onGround = `matrix(${[(c + s) / 2 / c, (K * (s - c)) / 2 / c, c - s, K * (s + c), 320, 285].map((n) => n.toFixed(4)).join(" ")})`;

export function NotFound() {
  return (
    <section data-nav-theme="light" aria-labelledby="nf-title" className="shell flex isolate min-h-svh flex-col items-center justify-center pt-20 pb-12 text-center">
      <WsDefs />
      {/* the title stands behind the site, cranes and all */}
      <RevealHeading as="h1" trigger="load" id="nf-title" className="nf-title display relative -z-10">
        <Line>
          <span className="nf-sky">Page Not</span>
        </Line>{" "}
        <Line>
          <span className="nf-sky">Found</span>
        </Line>
      </RevealHeading>
      <div className="relative isolate w-full max-w-[min(1080px,calc((100svh-270px)*1.362))] min-w-[min(100%,480px)]">
        <svg viewBox="0 0 640 470" aria-hidden className="absolute inset-0 -z-10 size-full overflow-visible">
          <defs>
            <radialGradient id="nf-fade">
              <stop offset="0.45" stopColor="#fff" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
            <mask id="nf-mask" maskUnits="userSpaceOnUse" x="-80" y="0" width="800" height="560">
              <ellipse cx="320" cy="290" rx="400" ry="230" fill="url(#nf-fade)" />
            </mask>
          </defs>
          <g mask="url(#nf-mask)">
            <g transform={onGround}>
              <Blueprint ox={0} oy={0} scale={2} sheet={{ x0: -185, y0: -185, x1: 185, y1: 185 }} ink="#3f6db3" paper="#2089d8" paperOpacity={0.05} />
            </g>
          </g>
        </svg>
        <HairlineFigure name="site404" className="ws-figure site-404 w-full" />
      </div>
      <p className="mt-8 max-w-[44ch] text-lg leading-[1.5] text-balance text-fg/70">The page you’re looking for has moved or hasn’t been built.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- PageTransition takes plain links */}
        <a href="/" className="cta btn btn-dark btn-raised rounded-[4px] bg-navy px-6 py-4 text-base leading-[1.15] font-semibold tracking-[-0.005em] text-bg">
          Back to Home
        </a>
        <a href="/all-services" className="btn rounded-[4px] border px-6 py-4 text-base leading-[1.15] font-semibold tracking-[-0.005em] text-navy">
          See All Services
        </a>
      </div>
    </section>
  );
}
