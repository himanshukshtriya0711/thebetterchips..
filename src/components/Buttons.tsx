"use client";

import Link from "next/link";
import type { Place } from "@/content";
import { useSite } from "./SiteContext";
import styles from "./buttons.module.css";

/** The buttons the owner made for this place in the admin panel. */
export default function Buttons({ place, center = false }: { place: Place; center?: boolean }) {
  const shown = useSite().buttons.filter((b) => b.place === place && b.shown);
  if (!shown.length) return null;
  return (
    <p className={styles.buttons} data-center={center || undefined}>
      {shown.map(({ text, link }, i) =>
        link.startsWith("/") ? <Link key={i} href={link}>{text}</Link>
          : link.startsWith("https:") ? <a key={i} href={link} target="_blank" rel="noreferrer">{text}</a>
            // Parts of the home page work from every page
            : <a key={i} href={link.startsWith("#") ? `/${link}` : link}>{text}</a>)}
    </p>
  );
}
