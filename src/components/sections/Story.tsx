"use client";

import { useRef } from "react";
import Burst from "../Burst";
import Buttons from "../Buttons";
import InstagramReel from "../InstagramReel";
import Reel from "../Reel";
import { useSite } from "../SiteContext";
import { useScrollProgress } from "../useScrollProgress";
import styles from "./story.module.css";

export default function Story() {
  const { story } = useSite(), words = story.text.split(" ");
  const root = useRef<HTMLElement>(null);
  const text = useRef<HTMLParagraphElement>(null);
  const clip = useRef<HTMLElement>(null);
  useScrollProgress(root, "pass", (p) => clip.current!.style.setProperty("--p", p.toFixed(4)), false);
  // The words darken one after the other; only the ones that change are touched
  useScrollProgress(text, "pass", (p) => {
    [...text.current!.children].forEach((word, i) => {
      const seen = `${Math.round(Math.min(1, Math.max(0.18, ((p * 1.15 - 0.3) * words.length) / 0.8 - i)) * 100) / 100}`, { style } = word as HTMLElement;
      if (style.opacity !== seen) style.opacity = seen;
    });
  }, false);
  return (
    <section ref={root} id="why-tbc" className={styles.story}>
      <div>
        <h2>{story.title}</h2>
        <p ref={text} className={styles.text}>
          {words.map((word, i) => <span key={i}>{word} </span>)}
        </p>
        <Buttons place="story" />
      </div>
      <figure ref={clip} className={styles.clip}>
        <Burst className={styles.burst} />
        {story.link
          ? <InstagramReel link={story.link} label="Video on Instagram" className={styles.reel} />
          : <><Reel name="crunch" label="Eating Better Chips straight from the pack" className={styles.reel} /><figcaption>Tap for the crunch</figcaption></>}
      </figure>
    </section>
  );
}
