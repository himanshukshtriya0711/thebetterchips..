"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { CREDITS, LINKS } from "@/content";
import { whatsappLink } from "@/shop";
import Buttons from "./Buttons";
import styles from "./footer.module.css";
import Logo from "./Logo";
import { useSite } from "./SiteContext";

/** Which chip photo, where it lands (from the right and bottom, in em of the logo), its turn and its size. */
const CHIPS = [
  [0, 7.3, 0.1, -14, 2.2],
  [2, 5.6, -0.3, 24, 1.7],
  [1, 3.4, 0, -5, 2.6],
  [0, 1.5, -0.25, 168, 2.1],
  [2, -0.5, 0.15, -30, 1.7],
] as const;
const SIZE = [[486, 203], [560, 65], [432, 253]] as const;

/** `home` is "/" on pages other than the home page, so the section links lead back there. */
export default function Footer({ home = "" }: { home?: string }) {
  const { contact, labels } = useSite();
  const root = useRef<HTMLElement>(null);
  const pile = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    el.dataset.in = "false";
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.dataset.in = "true"; io.disconnect(); } }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Tapping the logo makes the chips jump
  const toss = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    [...pile.current!.children].forEach((chip, i) => {
      chip.animate(
        [
          { translate: "0 0", rotate: "0deg", easing: "cubic-bezier(.2,.7,.4,1)" },
          { translate: `${(i - 2) * 16}px ${-90 - ((i * 47) % 60)}px`, rotate: `${i % 2 ? 190 : -170}deg`, easing: "cubic-bezier(.6,0,.8,.4)" },
          { translate: "0 0", rotate: `${i % 2 ? 360 : -360}deg` },
        ],
        { duration: 850 + i * 50 },
      );
    });
  };

  return (
    <footer ref={root} id="contact" className={styles.footer}>
      <div className={styles.main}>
        <div className={styles.hello}><p>{labels.footer}</p><Buttons place="footer" /></div>
        <address>
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
          {contact.phones.map((p) => <a key={p} href={`tel:${p.replace(/\s/g, "")}`}>{p}</a>)}
          {contact.whatsapp && <a href={whatsappLink(contact.whatsapp)} target="_blank" rel="noreferrer">WhatsApp</a>}
          <a href={contact.instagram} target="_blank" rel="noreferrer">Instagram</a>
        </address>
        <nav aria-label="Footer">{LINKS.map(([l, h]) => h.startsWith("/") ? <Link key={h} href={h}>{l}</Link> : <a key={h} href={home + h}>{l}</a>)}</nav>
        <div className={styles.sign} onClick={toss}>
          <Logo />
          <div ref={pile} className={styles.pile} aria-hidden="true">
            {CHIPS.map(([n, right, bottom, turn, size], i) => (
              <span key={i} style={{ "--i": i, "--turn": `${turn}deg`, right: `${right}em`, bottom: `${bottom}em`, width: `${size}em` } as React.CSSProperties}>
                <Image src={`/img/real/chip-${n}.webp`} alt="" width={SIZE[n][0]} height={SIZE[n][1]} sizes="140px" />
              </span>
            ))}
          </div>
        </div>
      </div>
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
