import Image from "next/image";
import { BUSINESS, CONTACT, CREDITS, FAQS, LINKS, ORDER, SAMPLES } from "@/content";
import Logo from "../Logo";
import styles from "./more.module.css";

export function Chips() {
  return (
    <section id="chips" className={styles.chips}>
      <Image src="/img/chips.webp" alt="A pile of long golden banana chips on dark marble" fill sizes="100vw" />
      <div className={styles.chipsText}>
        <h2>Amdavadi Style</h2>
        <p className={styles.kind}>Pepper &amp; salt banana chips</p>
        <p>Our long chips are carefully cut, perfectly fried in premium oils, and lightly seasoned for a crispy, golden snack.</p>
        <ul>
          <li>Rich in fiber</li>
          <li>No palm oil</li>
          <li>No trans fat</li>
        </ul>
        <a className={styles.button} href={ORDER}>Order by email</a>
      </div>
    </section>
  );
}

export function Business() {
  return (
    <section id="business" className={styles.business}>
      <div className={styles.businessIntro}>
        <h2>Snacking at scale</h2>
        <p>TBC delivers consistent quality and reliable supply for businesses that care about what they serve.</p>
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

export function Footer() {
  return (
    <footer id="contact" className={styles.footer}>
      <div className={styles.footerTop}>
        <p className={styles.hello}>Let’s build something great together.</p>
        <address>
          <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          {CONTACT.phones.map((p) => <a key={p} href={`tel:${p.replace(/\s/g, "")}`}>{p}</a>)}
          <a href={CONTACT.instagram} target="_blank" rel="noreferrer">Instagram</a>
        </address>
        <nav aria-label="Footer">{LINKS.map(([l, h]) => <a key={h} href={h}>{l}</a>)}</nav>
      </div>
      <div className={styles.sign}><Logo /></div>
      <details className={styles.credits}>
        <summary>Photo credits</summary>
        <ul>
          {CREDITS.map(([what, who, licence, href]) => (
            <li key={what}><a href={href} target="_blank" rel="noreferrer">{what}</a> by {who}, {licence}, background removed</li>
          ))}
        </ul>
      </details>
    </footer>
  );
}
