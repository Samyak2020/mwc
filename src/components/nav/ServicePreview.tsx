"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { cameraFor, ServiceHub, SERVICES } from "@/components/services/ServiceHub";
import { navMenu } from "@/lib/motion";

/** The picture in the Services menu. At rest: the All Services hero in
 *  miniature, the whole hub over the crew in motion. Pointing at a link moves
 *  in on that service: its own photo behind, its icon opening into a pill. */
export function ServicePreview({ href: pointed }: { href: string | null }) {
  // links the pointer only passes over on its way are ignored
  const [href, setHref] = useState<string | null>(null);
  useEffect(() => {
    const t = window.setTimeout(() => setHref(pointed), pointed ? navMenu.service.settle : 0);
    return () => window.clearTimeout(t);
  }, [pointed]);
  const i = SERVICES.findIndex((s) => s.href === href);
  const camera = i < 0 ? navMenu.service.out : navMenu.service.in;
  const fade = `${navMenu.service.fade}s`;
  const photo = (on: boolean) => `object-cover mix-blend-multiply transition-opacity ease-in-out ${on ? "opacity-85" : "opacity-0"}`;
  return (
    <div aria-hidden className="transition-grid relative isolate m-2 grid min-h-[432px] w-[376px] shrink-0 place-items-center overflow-hidden rounded-[2px] bg-sky">
      {/* the photo moves less than the hub, so the hub sits in front of it */}
      <motion.div className="absolute inset-0 -z-10 mix-blend-multiply" initial={false} animate={{ scale: i < 0 ? 1 : 1.1 }} transition={camera}>
        <Image src="/services/hero-crew-motion.jpg" alt="" fill loading="eager" sizes="760px" className={photo(i < 0)} style={{ objectPosition: "19% 50%", transitionDuration: fade }} />
        {SERVICES.map((s, k) => (
          <Image key={s.href} src={s.photo} alt="" fill loading="eager" sizes="720px" className={photo(k === i)} style={{ objectPosition: s.focus, transitionDuration: fade }} />
        ))}
      </motion.div>
      <motion.div initial={false} animate={cameraFor(i)} transition={camera}>
        <ServiceHub href={href} className="text-base" />
      </motion.div>
    </div>
  );
}
