"use client";

import { useRef } from "react";
import Burst from "../Burst";
import InstagramReel from "../InstagramReel";
import Reel from "../Reel";
import { useSite } from "../SiteContext";
import { useScrollProgress } from "../useScrollProgress";
import styles from "./story.module.css";

export default function Story() {
  const { story } = useSite(), words = story.text.split(" ");
  const root = useRef<HTMLElement>(null);
  const text = useRef<HTMLParagraphElement>(null);
  useScrollProgress(root, "pass");
  useScrollProgress(text, "pass");
  return (
    <section ref={root} id="why-tbc" className={styles.story}>
      <div>
        <h2>{story.title}</h2>
        <p ref={text} className={styles.text} style={{ "--n": words.length } as React.CSSProperties}>
          {words.map((word, i) => <span key={i} style={{ "--i": i } as React.CSSProperties}>{word} </span>)}
        </p>
      </div>
      <figure className={styles.clip}>
        <Burst className={styles.burst} />
        {story.link
          ? <InstagramReel link={story.link} label="Video on Instagram" className={styles.reel} />
          : <><Reel name="crunch" label="Eating Better Chips straight from the pack" className={styles.reel} /><figcaption>Tap for the crunch</figcaption></>}
      </figure>
    </section>
  );
}
