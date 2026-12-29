"use client";

import Image from "next/image";
import Link from "next/link";
import { bulkLink } from "@/content";
import Buttons from "../Buttons";
import { useSite } from "../SiteContext";
import styles from "./more.module.css";

export function Chips() {
  const { label, labels, flavours } = useSite();
  return (
    <section id="chips" className={styles.chips}>
      <Image src={label.image} alt="A pile of long golden banana chips on dark marble" fill sizes="100vw" />
      <div className={styles.chipsText}>
        <h2>{label.title}</h2>
        <p>{label.text}</p>
        {/* The banner is about the first flavour */}
        <Link className={styles.button} href={`/products/${flavours[0].slug}`}>{labels.inside}</Link>
        <Buttons place="label" />
      </div>
    </section>
  );
}

export function Business() {
  const site = useSite();
  const { business } = site;
  return (
    <section id="business" className={styles.business}>
      <div className={styles.businessIntro}>
        <h2>{business.title}</h2>
        <p>{business.text}</p>
        {business.note && <p>{business.note}</p>}
        <a className={`${styles.button} ${styles.dark}`} href={bulkLink(site)}>{site.bulk.action}</a>
        <Buttons place="business" />
      </div>
      <dl>
        {business.items.map(({ title, text }) => (
          <div key={title}>
            <dt>{title}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function Questions() {
  const { questions } = useSite();
  return (
    <section id="questions" className={styles.questions}>
      <div><h2>{questions.title}</h2><Buttons place="questions" /></div>
      <div>
        {questions.items.map(({ question: q, answer: a }, i) => (
          <details key={q} name="faq" open={i === 0}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
