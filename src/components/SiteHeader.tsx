"use client";

import Link from "next/link";
import { useRef } from "react";
import { LINKS, sampleLink } from "@/content";
import Logo from "./Logo";
import { useSite } from "./SiteContext";
import { countOf } from "@/shop";
import { useCart } from "./shop/cart";
import styles from "./header.module.css";

/** `home` is "/" on pages other than the home page, so the section links lead back there. */
export default function SiteHeader({ home = "" }: { home?: string }) {
  const samples = sampleLink(useSite());
  const packs = countOf(useCart() ?? {});
  const menu = useRef<HTMLDetailsElement>(null);
  const close = () => menu.current?.removeAttribute("open");
  const links = LINKS.map(([label, href]) =>
    href.startsWith("/")
      ? <Link key={href} href={href} onClick={close}>{label}</Link>
      : <a key={href} href={home + href} onClick={close}>{label}</a>);

  return (
    <header className={styles.header}>
      <a href={home || "#top"} className={styles.home}><Logo /></a>
      <nav className={styles.links} aria-label="Main">{links}</nav>
      <a className={styles.cta} href={samples}>Request samples</a>
      <Link className={styles.cart} href="/cart" aria-label={`Cart, ${packs} ${packs === 1 ? "pack" : "packs"}`}>
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d="M4 8h16l-1.5 12h-13L4 8Zm4.5 3V7a3.5 3.5 0 0 1 7 0v4" /></svg>
        {packs > 0 && <b key={packs}>{packs}</b>}
      </Link>
      <details ref={menu} className={styles.menu}>
        <summary>Menu</summary>
        <nav aria-label="Main, mobile">{links}<a href={samples} onClick={close}>Request samples</a></nav>
      </details>
    </header>
  );
}
