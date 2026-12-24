import Image from "next/image";
import Link from "next/link";
import { BUSINESS, FAQS, SAMPLES } from "@/content";
import styles from "./more.module.css";

export function Chips() {
  return (
    <section id="chips" className={styles.chips}>
      <Image src="/img/chips.webp" alt="A pile of long golden banana chips on dark marble" fill sizes="100vw" />
      <div className={styles.chipsText}>
        <h2>Bananas. Rice bran oil. Rock salt.</h2>
        <p>That’s the whole ingredient list of Amdavadi Style, short enough to read at a glance.</p>
        <Link className={styles.button} href="/products/amdavadi-style">See what’s inside</Link>
      </div>
    </section>
  );
}

export function Business() {
  return (
    <section id="business" className={styles.business}>
      <div className={styles.businessIntro}>
        <h2>Snacking at scale</h2>
        <p>Retail, hypermarkets, distribution, hospitality and gifting. We deliver across India, and order quantities stay flexible for a launch.</p>
        <p>FSSAI licence, GST details, batch documents, certificate of analysis and the lab nutrition report are available on request.</p>
        <a className={`${styles.button} ${styles.dark}`} href={SAMPLES}>Request samples</a>
      </div>
      <dl>
        {BUSINESS.map(([name, text]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function Questions() {
  return (
    <section id="questions" className={styles.questions}>
      <h2>Good to know before you crunch</h2>
      <div>
        {FAQS.map(([q, a], i) => (
          <details key={q} name="faq" open={i === 0}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
