"use client";

import Image from "next/image";
import { type PointerEvent, useEffect, useRef, useState } from "react";
import type { Look } from "@/content";
import { fit } from "../phone";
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
/** Shape of the photo for each look, so nothing moves while it loads. */
const SIZE: Record<Look, [number, number]> = { banana: [1200, 676], back: [1254, 1920], kadhai: [1080, 540], pack: [836, 1280] };

/** Full-screen promises. Scrolling slices each one open to show the next. */
export default function Beliefs() {
  const { beliefs, flavours } = useSite();
  const root = useRef<HTMLElement>(null);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const done = useRef<number[]>([]);
  const cuts = beliefs.length - 1;
  // What the glass shows is a background, which can't load lazily by itself
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "100% 0px" });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);
  useScrollProgress(root, "pin", (p) => {
    panels.current.forEach((el, i) => {
      if (!el) return;
      // Hold each panel for the first part of its turn, then cut. Only the one on top and the one it opens are painted.
      const at = p * (cuts + 0.35) - i, c = i === cuts ? 0 : Math.min(1, Math.max(0, (at - 0.35) / 0.65)), seen = c < 1 && at > -0.75 ? "visible" : "hidden";
      if (el.style.visibility !== seen) el.style.visibility = seen;
      if (i === cuts || done.current[i] === c) return;
      done.current[i] = c;
      el.style.setProperty("--stroke", `${Math.min(1, c / 0.22)}`);
      const open = Math.pow(Math.max(0, (c - 0.18) / 0.82), 1.7);
      el.style.setProperty("--open", `${open}`);
      panels.current[i + 1]?.style.setProperty("--in", `${open}`);
      // In one piece until the knife is through, so no seam shows
      el.dataset.cut = `${c > 0.18}`;
    });
  });

  return (
    <section ref={root} className={styles.beliefs} style={{ "--count": beliefs.length } as React.CSSProperties} aria-label="What we promise">
      <div className={styles.stage}>
        {beliefs.map((b, i) => {
          const lines = b.text.split(/\n+/), [w, h] = SIZE[b.image], src = b.image === "pack" ? flavours[0].image : b.src;
          const face = (
            <div className={styles.face} data-title={b.title.length > 16 ? "long" : undefined} data-long={b.text.length > 600 || lines.length > 3 ? "most" : lines.length > 1 || undefined}>
              <h2>{b.title}</h2>
              {lines.map((line, n) => <p key={line} data-closing={(n > 1 && n === lines.length - 1 && line.length < 140) || undefined}>{line}</p>)}
              {b.image === "back" && src ? (
                <div className={styles.back} onPointerMove={look}>
                  <Image src={b.src} alt="The back of a pack, with its ingredients and nutrition" width={w} height={h} sizes="(max-width: 900px) 64vw, 32vw" />
                  <span className={styles.glass}><i style={near ? { backgroundImage: `url(${fit(b.src, 1080)})` } : undefined} /></span>
                </div>
              ) : b.image === "kadhai" ? (
                <div className={styles.kadhai}>
                  <Image src={KADHAI} alt="" width={w} height={h} sizes="(max-width: 900px) 90vw, 46vw" />
                  <div className={styles.packs}>
                    {flavours.slice(0, 3).map((f) => <Image key={f.slug} src={f.image} alt="" width={836} height={1280} sizes="(max-width: 900px) 34vw, 18vw" />)}
                  </div>
                  <Image src="/img/kadhai-chips.webp" alt="" width={w} height={h} sizes="(max-width: 900px) 90vw, 46vw" />
                </div>
              ) : src && <Image className={styles[b.image]} src={src} alt="" width={w} height={h} sizes="(max-width: 900px) 90vw, 60vw" />}
            </div>
          );
          return (
            <div key={`${i}-${b.title}`} data-panel ref={(el) => { panels.current[i] = el; }} className={styles.panel} style={{ zIndex: beliefs.length - i }}>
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
