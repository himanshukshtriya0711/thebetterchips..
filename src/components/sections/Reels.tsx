"use client";

import { useRef } from "react";
import { useSite } from "../SiteContext";
import Buttons from "../Buttons";
import InstagramReel from "../InstagramReel";
import Reel from "../Reel";
import { useScrollProgress } from "../useScrollProgress";
import styles from "./reels.module.css";

/** The brand's own Instagram clips. On wide screens scrolling pulls the row sideways; on phones it swipes. */
export default function Reels() {
  const { contact, reels, labels } = useSite();
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  useScrollProgress(root, "pin", (p) => {
    const el = track.current!;
    const wide = matchMedia("(min-width: 901px) and (prefers-reduced-motion: no-preference)").matches;
    el.style.transform = wide ? `translateX(${-p * Math.max(0, el.scrollWidth - innerWidth)}px)` : "";
  });
  return (
    <section ref={root} id="reels" className={styles.reels} style={{ "--count": reels.length } as React.CSSProperties}>
      <div className={styles.stage}>
        <div ref={track} className={styles.track}>
          <div className={styles.intro}>
            <h2>{labels.reelsTitle}</h2>
            <p>{labels.reelsText}</p>
            <Buttons place="reels" />
          </div>
          {reels.map((r) => (
            <figure key={r.link || r.name} className={styles.card}>
              {r.link
                ? <InstagramReel link={r.link} label={r.title || "Video on Instagram"} className={styles.reel} />
                : <Reel name={r.name!} label={r.title} className={styles.reel} />}
              <figcaption>
                {r.title && <strong>{r.title}</strong>}
                {r.text}
              </figcaption>
            </figure>
          ))}
          <a className={styles.more} href={contact.instagram} target="_blank" rel="noreferrer">{labels.reelsMore}</a>
        </div>
      </div>
    </section>
  );
}
