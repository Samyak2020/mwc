import Image from "next/image";
import { Arrow } from "@/components/ui/Arrow";

// The picture in the Company menu: the contact page's photo, a line on why to
// call, and the way there.
export function CompanyPreview() {
  return (
    <div className="relative isolate m-2 flex min-h-[320px] w-[440px] shrink-0 flex-col items-start justify-end overflow-hidden rounded-[2px] bg-navy p-6 text-bg">
      <Image src="/about-v2/cta.png" alt="" fill loading="eager" sizes="880px" className="-z-10 object-cover" />
      {/* navy rises behind the words so white type reads on the photo */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(0_20_64/0)_20%,rgb(0_20_64/0.62)_58%,rgb(0_20_64/0.92)_100%)]" />
      <p className="max-w-[14ch] font-display text-[32px] leading-[1.08] font-semibold tracking-[-0.025em] text-balance">
        Put a Project Lead on Your Side
      </p>
      <a
        href="/contact"
        className="cta btn mt-5 bg-sky text-bg flex h-11 items-center justify-center gap-2 px-5 text-base leading-none font-semibold whitespace-nowrap"
      >
        Get Started
        <Arrow width={16} />
      </a>
    </div>
  );
}
