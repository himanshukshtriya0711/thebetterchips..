"use client";

import { type RefObject, useEffect, useRef } from "react";
import gsap from "gsap";

/**
 * Writes an element's scroll progress to the CSS variable --p on that element.
 * "pin": 0 when its top meets the top of the screen, 1 when its bottom meets the bottom.
 * "pass": 0 as it enters from below, 1 once its middle reaches the middle of the screen.
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>, mode: "pin" | "pass", onChange?: (p: number) => void) {
  const callback = useRef(onChange);
  useEffect(() => { callback.current = onChange; });
  useEffect(() => {
    const el = ref.current!;
    let last = -1;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = () => {
      const r = el.getBoundingClientRect(), h = innerHeight;
      const raw = mode === "pin" ? -r.top / Math.max(1, r.height - h) : (h - r.top) / (h / 2 + r.height / 2);
      const p = still ? 1 : Math.min(1, Math.max(0, raw));
      if (p === last) return;
      last = p;
      el.style.setProperty("--p", p.toFixed(4));
      callback.current?.(p);
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [ref, mode]);
}
