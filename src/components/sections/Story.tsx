"use client";

import { useRef } from "react";
import Burst from "../Burst";
import Reel from "../Reel";
import { useScrollProgress } from "../useScrollProgress";
import styles from "./story.module.css";

const TEXT = "We believe snacking should be simple, honest, and delicious. That’s why every chip we make reflects our commitment to quality and transparency.".split(" ");

export default function Story() {
  const root = useRef<HTMLElement>(null);
  const text = useRef<HTMLParagraphElement>(null);
  useScrollProgress(root, "pass");
  useScrollProgress(text, "pass");
  return (
    <section ref={root} id="why-tbc" className={styles.story}>
      <div>
        <h2>Not your regular gol gol banana chips</h2>
        <p ref={text} className={styles.text} style={{ "--n": TEXT.length } as React.CSSProperties}>
          {TEXT.map((word, i) => <span key={i} style={{ "--i": i } as React.CSSProperties}>{word} </span>)}
        </p>
      </div>
      <figure className={styles.clip}>
        <Burst className={styles.burst} />
        <Reel name="crunch" label="Eating Better Chips straight from the pack" className={styles.reel} />
        <figcaption>Tap for the crunch</figcaption>
      </figure>
    </section>
  );
}
