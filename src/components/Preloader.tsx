"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import Logo from "./Logo";
import { onPhone } from "./phone";
import styles from "./preloader.module.css";

/** Yellow curtain. The logo fills as things load, then one cut opens it. */
export default function Preloader({ progress, onOpen }: { progress: number; onOpen: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const shown = useRef({ value: 0 });
  const [gone, setGone] = useState(false);
  const open = useRef(onOpen);
  useEffect(() => { open.current = onOpen; });

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Shorter on a phone, where loading itself already takes longer
    const quick = onPhone();
    const tl = gsap.timeline();
    tl.to(shown.current, {
      value: progress,
      duration: quick ? 0.25 : progress === 1 ? 0.6 : 0.9,
      ease: "power2.out",
      onUpdate: () => el.style.setProperty("--fill", `${shown.current.value}`),
    });
    if (progress === 1) {
      if (still) tl.to(el, { opacity: 0, duration: 0.3 });
      else
        tl.fromTo(q("[data-stroke]"), { scaleX: 0 }, { scaleX: 1, duration: 0.22, ease: "power4.in" }, quick ? undefined : "+=0.15")
          .set(q("[data-stroke]"), { opacity: 0 })
          .to(q("[data-half='top']"), { xPercent: -14, yPercent: -115, rotate: -5, duration: quick ? 0.7 : 0.95, ease: "power3.inOut" })
          .to(q("[data-half='bottom']"), { xPercent: 14, yPercent: 115, rotate: -5, duration: quick ? 0.7 : 0.95, ease: "power3.inOut" }, "<");
      tl.call(() => open.current(), [], still ? undefined : "-=0.45");
      tl.call(() => setGone(true));
    }
    return () => { tl.kill(); };
  }, [progress]);

  if (gone) return null;
  return (
    <div ref={root} className={styles.preloader} role="status" aria-label="Loading">
      {(["top", "bottom"] as const).map((half) => (
        <div key={half} data-half={half} className={`${styles.half} ${styles[half]}`} aria-hidden="true">
          <div className={styles.mark}>
            <span className={styles.empty}><Logo bang="inherit" /></span>
            <span className={styles.full}><Logo bang="#fff" /></span>
          </div>
        </div>
      ))}
      <i data-stroke className={styles.stroke} />
    </div>
  );
}
