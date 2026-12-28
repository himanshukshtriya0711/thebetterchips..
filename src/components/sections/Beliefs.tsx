"use client";

import Image from "next/image";
import { useRef } from "react";
import { useSite } from "../SiteContext";
import { useScrollProgress } from "../useScrollProgress";
import styles from "./beliefs.module.css";

/** Four full-screen promises. Scrolling slices each one open to show the next. */
export default function Beliefs() {
  const { beliefs, flavours } = useSite();
  const root = useRef<HTMLElement>(null);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const cuts = beliefs.length - 1;
  useScrollProgress(root, "pin", (p) => {
    panels.current.forEach((el, i) => {
      if (!el || i === cuts) return;
      // Hold each panel for the first part of its turn, then cut
      const c = Math.min(1, Math.max(0, (p * (cuts + 0.35) - i - 0.35) / 0.65));
      el.style.setProperty("--stroke", `${Math.min(1, c / 0.22)}`);
      el.style.setProperty("--open", `${Math.pow(Math.max(0, (c - 0.18) / 0.82), 1.7)}`);
      // In one piece until the knife is through, so no seam shows
      el.dataset.cut = `${c > 0.18}`;
      el.style.visibility = c === 1 ? "hidden" : "visible";
    });
  });

  return (
    <section ref={root} className={styles.beliefs} style={{ "--count": beliefs.length } as React.CSSProperties} aria-label="What we promise">
      <div className={styles.stage}>
        {beliefs.map((b, i) => {
          const face = (
            <div className={styles.face}>
              <h2>{b.title}</h2>
              <p>{b.text}</p>
              <Image className={styles[b.image]} src={b.image === "pack" ? flavours[0].image : b.src} alt="" width={b.w} height={b.h} sizes="(max-width: 900px) 90vw, 60vw" />
            </div>
          );
          return (
            <div key={b.title} ref={(el) => { panels.current[i] = el; }} className={styles.panel} style={{ zIndex: beliefs.length - i }}>
              <div className={styles.top}>{face}</div>
              {i < cuts && <div className={styles.bottom} aria-hidden="true">{face}</div>}
              {i < cuts && <i className={styles.stroke} />}
            </div>
          );
        })}
      </div>
    </section>
  );
}
