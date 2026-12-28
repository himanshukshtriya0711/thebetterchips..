"use client";

import Image from "next/image";
import { useRef } from "react";
import { useSite } from "../SiteContext";
import { useScrollProgress } from "../useScrollProgress";
import styles from "./roots.module.css";

/** Where the brand comes from. The three packs fan open as the section scrolls in. */
export default function Roots() {
  const { roots, flavours } = useSite();
  const root = useRef<HTMLElement>(null);
  useScrollProgress(root, "pass");
  return (
    <section ref={root} id="roots" className={styles.roots}>
      <div className={styles.fan} aria-hidden="true">
        {[1, 0, 2].map((n, i) => (
          <Image key={i} src={flavours[n % flavours.length].image} alt="" width={836} height={1280} sizes="(max-width: 900px) 42vw, 20vw" style={{ "--at": i - 1 } as React.CSSProperties} />
        ))}
      </div>
      <div className={styles.text}>
        <h2>{roots.title}</h2>
        <p>{roots.text}</p>
        <blockquote>{roots.mission}</blockquote>
      </div>
      <dl>
        {roots.values.map(({ title, text }) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}
      </dl>
    </section>
  );
}
