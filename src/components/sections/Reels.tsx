"use client";

import { useRef } from "react";
import { CONTACT, REELS } from "@/content";
import Reel from "../Reel";
import { useScrollProgress } from "../useScrollProgress";
import styles from "./reels.module.css";

/** The brand's own Instagram clips. On wide screens scrolling pulls the row sideways; on phones it swipes. */
export default function Reels() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  useScrollProgress(root, "pin", (p) => {
    const el = track.current!;
    const wide = matchMedia("(min-width: 901px) and (prefers-reduced-motion: no-preference)").matches;
    el.style.transform = wide ? `translateX(${-p * Math.max(0, el.scrollWidth - innerWidth)}px)` : "";
  });
  return (
    <section ref={root} id="reels" className={styles.reels}>
      <div className={styles.stage}>
        <div ref={track} className={styles.track}>
          <div className={styles.intro}>
            <h2>Seen in the wild</h2>
            <p>Our chips, our people, our phone cameras. Tap a video for sound.</p>
          </div>
          {REELS.map((r) => (
            <figure key={r.name} className={styles.card}>
              <Reel name={r.name} label={r.title} className={styles.reel} />
              <figcaption>
                <strong>{r.title}</strong>
                {r.text}
              </figcaption>
            </figure>
          ))}
          <a className={styles.more} href={CONTACT.instagram} target="_blank" rel="noreferrer">See more on Instagram</a>
        </div>
      </div>
    </section>
  );
}
