"use client";

import Image from "next/image";
import { useRef } from "react";
import { FLAVOURS, ROOTS } from "@/content";
import { useScrollProgress } from "../useScrollProgress";
import styles from "./roots.module.css";

/** Where the brand comes from. The three packs fan open as the section scrolls in. */
export default function Roots() {
  const root = useRef<HTMLElement>(null);
  useScrollProgress(root, "pass");
  return (
    <section ref={root} id="roots" className={styles.roots}>
      <div className={styles.fan} aria-hidden="true">
        {[1, 0, 2].map((n, i) => (
          <Image key={n} src={FLAVOURS[n].image} alt="" width={836} height={1280} sizes="(max-width: 900px) 42vw, 20vw" style={{ "--at": i - 1 } as React.CSSProperties} />
        ))}
      </div>
      <div className={styles.text}>
        <h2>{ROOTS.title}</h2>
        <p>{ROOTS.text}</p>
        <blockquote>{ROOTS.mission}</blockquote>
      </div>
      <dl>
        {ROOTS.values.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}
      </dl>
    </section>
  );
}
