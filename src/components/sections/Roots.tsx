"use client";

import Image from "next/image";
import { useRef } from "react";
import Buttons from "../Buttons";
import { useSite } from "../SiteContext";
import { useScrollProgress } from "../useScrollProgress";
import styles from "./roots.module.css";

/** Where the brand comes from and what it believes in. The three packs fan open, then stay beside the story. */
export default function Roots() {
  const { roots, flavours } = useSite();
  const fan = useRef<HTMLDivElement>(null);
  useScrollProgress(fan, "pass");
  return (
    <section id="roots" className={styles.roots}>
      <div className={styles.story}>
        <div ref={fan} className={styles.fan} aria-hidden="true">
          {[1, 0, 2].map((n, i) => (
            <Image key={i} src={flavours[n % flavours.length].image} alt="" width={836} height={1280} sizes="(max-width: 900px) 42vw, 20vw" style={{ "--at": i - 1 } as React.CSSProperties} />
          ))}
        </div>
        <div className={styles.text}>
          <h2>{roots.title} <span>{roots.tagline}</span></h2>
          {roots.text.split(/\n+/).map((line) => (
            <p key={line} className={line.length < 60 ? styles.large : undefined}>
              {line.split("**").map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))}
            </p>
          ))}
          <blockquote>{roots.mission}</blockquote>
          <p>{roots.growth}</p>
        </div>
      </div>
      <h3>{roots.valuesTitle}</h3>
      <ol>
        {roots.values.map(({ title, text }) => <li key={title + text}><h4>{title}</h4><p>{text}</p></li>)}
      </ol>
      <p className={styles.closing}>{roots.closing}</p>
      <Buttons place="roots" />
    </section>
  );
}
