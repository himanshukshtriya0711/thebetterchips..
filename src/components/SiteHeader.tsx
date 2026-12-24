"use client";

import { useRef } from "react";
import { LINKS, SAMPLES } from "@/content";
import Logo from "./Logo";
import styles from "./header.module.css";

export default function SiteHeader() {
  const menu = useRef<HTMLDetailsElement>(null);
  const close = () => menu.current?.removeAttribute("open");
  const links = LINKS.map(([label, href]) => <a key={href} href={href} onClick={close}>{label}</a>);

  return (
    <header className={styles.header}>
      <a href="#top" className={styles.home}><Logo /></a>
      <nav className={styles.links} aria-label="Main">{links}</nav>
      <a className={styles.cta} href={SAMPLES}>Request samples</a>
      <details ref={menu} className={styles.menu}>
        <summary>Menu</summary>
        <nav aria-label="Main, mobile">{links}</nav>
      </details>
    </header>
  );
}
