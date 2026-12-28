"use client";

import Image from "next/image";
import { type PointerEvent, useRef } from "react";
import { useSite } from "../SiteContext";
import { useScrollProgress } from "../useScrollProgress";
import styles from "./beliefs.module.css";

/** The glass follows the cursor. Set on the whole panel, because a cut panel is drawn in two halves. */
const look = (e: PointerEvent<HTMLDivElement>) => {
  const r = e.currentTarget.getBoundingClientRect(), panel = e.currentTarget.closest<HTMLElement>("[data-panel]")!;
  panel.style.setProperty("--x", ((e.clientX - r.left) / r.width).toFixed(3));
  panel.style.setProperty("--y", ((e.clientY - r.top) / r.height).toFixed(3));
};

const KADHAI = "/img/kadhai.webp";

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
      const open = Math.pow(Math.max(0, (c - 0.18) / 0.82), 1.7);
      el.style.setProperty("--open", `${open}`);
      panels.current[i + 1]?.style.setProperty("--in", `${open}`);
      // In one piece until the knife is through, so no seam shows
      el.dataset.cut = `${c > 0.18}`;
      el.style.visibility = c === 1 ? "hidden" : "visible";
    });
  });

  return (
    <section ref={root} className={styles.beliefs} style={{ "--count": beliefs.length } as React.CSSProperties} aria-label="What we promise">
      <div className={styles.stage}>
        {beliefs.map((b, i) => {
          const lines = b.text.split(/\n+/);
          const face = (
            <div className={styles.face} data-title={b.title.length > 16 ? "long" : undefined} data-long={b.text.length > 600 ? "most" : lines.length > 1 || undefined}>
              <h2>{b.title}</h2>
              {lines.map((line, n) => <p key={line} data-closing={(n > 1 && n === lines.length - 1 && line.length < 140) || undefined}>{line}</p>)}
              {b.image === "back" ? (
                <div className={styles.back} onPointerMove={look}>
                  <Image src={b.src} alt="The back of a pack, with its ingredients and nutrition" width={b.w} height={b.h} sizes="(max-width: 900px) 64vw, 32vw" />
                  <span className={styles.glass}><i style={{ backgroundImage: `url(${b.src})` }} /></span>
                </div>
              ) : b.src === KADHAI ? (
                <div className={styles.kadhai}>
                  <Image src={KADHAI} alt="" width={b.w} height={b.h} sizes="(max-width: 900px) 90vw, 46vw" />
                  <div className={styles.packs}>
                    {flavours.slice(0, 3).map((f) => <Image key={f.slug} src={f.image} alt="" width={836} height={1280} sizes="(max-width: 900px) 34vw, 18vw" />)}
                  </div>
                  <Image src="/img/kadhai-chips.webp" alt="" width={b.w} height={b.h} sizes="(max-width: 900px) 90vw, 46vw" />
                </div>
              ) : <Image className={styles[b.image] ?? styles.pile} src={b.image === "pack" ? flavours[0].image : b.src} alt="" width={b.w} height={b.h} sizes="(max-width: 900px) 90vw, 60vw" />}
            </div>
          );
          return (
            <div key={b.title} data-panel ref={(el) => { panels.current[i] = el; }} className={styles.panel} style={{ zIndex: beliefs.length - i }}>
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
