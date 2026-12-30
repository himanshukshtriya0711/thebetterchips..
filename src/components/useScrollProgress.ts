"use client";

import { type RefObject, useEffect, useRef } from "react";
import gsap from "gsap";
import { placeOf } from "./place";

/**
 * Writes an element's scroll progress to the CSS variable --p on that element.
 * "pin": 0 when its top meets the top of the screen, 1 when its bottom meets the bottom.
 * "pass": 0 as it enters from below, 1 once its middle reaches the middle of the screen.
 * `write` off: only `onChange` hears about it. Setting --p restyles everything inside the element.
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>, mode: "pin" | "pass", onChange?: (p: number) => void, write = true) {
  const callback = useRef(onChange);
  useEffect(() => { callback.current = onChange; });
  useEffect(() => {
    const el = ref.current!;
    let last = -1;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tick = () => {
      if (!ref.current) return; // leaving the page
      const r = placeOf(el), h = r.view;
      const raw = mode === "pin" ? -r.top / Math.max(1, r.height - h) : (h - r.top) / (h / 2 + r.height / 2);
      const p = still ? 1 : Math.min(1, Math.max(0, raw));
      if (p === last) return;
      last = p;
      if (write) el.style.setProperty("--p", p.toFixed(4));
      callback.current?.(p);
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [ref, mode, write]);
}
