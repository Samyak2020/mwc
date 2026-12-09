import Image from "next/image";

// Figma "Trusted Companies" (y=4839): label + a row of client logos that
// scrolls sideways forever. The set is rendered twice and the strip moves by
// exactly one set's width per loop, so the seam is invisible. Logos are
// one-colour ink on transparent PNGs; heights are set by eye so wordmarks and
// stacked marks carry the same visual weight.
const logos = [
  { src: "/logos/clients/aps.png", name: "APS", w: 99, h: 34 },
  { src: "/logos/clients/capital-power.png", name: "Capital Power", w: 185, h: 29 },
  { src: "/logos/clients/srp.png", name: "SRP", w: 99, h: 31 },
  { src: "/logos/clients/mitsubishi.png", name: "Mitsubishi", w: 49, h: 42 },
  { src: "/logos/clients/pnm.png", name: "PNM", w: 98, h: 48 },
  { src: "/logos/clients/diamond-generating.png", name: "Diamond Generating Corporation", w: 264, h: 28 },
  { src: "/logos/clients/quanta.png", name: "Quanta", w: 127, h: 39 },
  { src: "/logos/clients/san-juan-county.png", name: "San Juan County, New Mexico", w: 52, h: 48 },
  { src: "/logos/clients/em-weg.png", name: "E&M, WEG Group", w: 62, h: 39 },
];

function LogoSet({ hidden = false }: { hidden?: boolean }) {
  return (
    // pr matches the gap so the spacing across the seam is the same 64px
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-16 pr-16">
      {logos.map((l, i) => (
        <li key={i} className="shrink-0">
          <Image
            src={l.src}
            alt={hidden ? "" : l.name}
            width={l.w}
            height={l.h}
            style={{ width: l.w, height: l.h }}
          />
        </li>
      ))}
    </ul>
  );
}

export function TrustedBy({ label = true, className = "mt-6 lg:mt-u-24" }: { label?: boolean; className?: string } = {}) {
  return (
    <section aria-label="Trusted companies" className={`shell ${className}`}>
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
        {label && (
        <p className="shrink-0 border-fg/25 p-2 text-base leading-[1.3] font-medium tracking-[-0.005em] text-muted sm:w-[234px] sm:border-r">
          Trusted by 20+ Companies
        </p>
        )}
        <div className="marquee h-12 w-full min-w-0 flex-1 overflow-hidden opacity-80">
          <div className="marquee-track flex h-full w-max items-center opacity-50">
            <LogoSet />
            <LogoSet hidden />
          </div>
        </div>
      </div>
    </section>
  );
}
