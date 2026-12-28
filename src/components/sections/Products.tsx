"use client";

import Image from "next/image";
import Link from "next/link";
import { type PointerEvent, useEffect, useRef } from "react";
import { type Flavour, type Offer, offerLink } from "@/content";
import Burst from "../Burst";
import Logo from "../Logo";
import { useSite } from "../SiteContext";
import Buy from "../shop/Buy";
import styles from "./products.module.css";

type Item = Flavour | Offer;

const Pack = ({ src = "/img/pack.webp", className }: { src?: string; className?: string }) => (
  <Image className={className} src={src} alt="" width={836} height={1280} sizes="(max-width: 900px) 50vw, 24vw" />
);
const Chip = ({ n, className }: { n: 0 | 1 | 2; className: string }) => {
  const [w, h] = [[486, 203], [560, 65], [432, 253]][n];
  return <Image className={`${styles.chip} ${className}`} src={`/img/real/chip-${n}.webp`} alt="" width={w} height={h} sizes="160px" />;
};

function Scene({ item }: { item: Item }) {
  const { flavours } = useSite();
  if ("slug" in item)
    return (
      <>
        <Burst className={styles.sun} />
        <Chip n={0} className={styles.a} />
        <Chip n={2} className={styles.b} />
        <Chip n={1} className={styles.c} />
        <Pack src={item.image} className={styles.pouch} />
        <Chip n={2} className={styles.d} />
        <Chip n={0} className={styles.e} />
      </>
    );
  if (item.theme === "sample")
    return (
      <>
        <Burst className={styles.sun} />
        <Chip n={0} className={styles.f} />
        <Chip n={2} className={styles.g} />
        <Chip n={0} className={styles.h} />
        <Image className={styles.bowl} src="/img/real/tbc-chips-2.webp" alt="" width={900} height={714} sizes="(max-width: 900px) 70vw, 24vw" />
      </>
    );
  return (
    <>
      <div className={styles.row}>{[0, 1, 2, 1, 0].map((n, i) => <Pack key={i} src={flavours[n % flavours.length].image} />)}</div>
      <div className={styles.box}><Logo bang="var(--yellow)" /></div>
    </>
  );
}

const lean = (e: PointerEvent<HTMLElement>) => {
  if (e.pointerType !== "mouse") return;
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
  e.currentTarget.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
};

/** The pack and its chips on their own, large, for the product page. */
export function Showcase({ flavour }: { flavour: Flavour }) {
  return (
    <div className={`${styles.showcase} ${styles[flavour.theme]}`} onPointerMove={lean}>
      <div className={styles.stage}><Scene item={flavour} /></div>
    </div>
  );
}

function Card({ item, index }: { item: Item; index: number }) {
  const site = useSite();
  const flavour = "slug" in item ? item : null;
  const scene = (
    <>
      <div className={styles.stage}><Scene item={item} /></div>
      <span className={styles.seal}><Burst /><b>No<br />palm oil</b></span>
    </>
  );
  return (
    <li className={styles.slot} style={{ "--i": index % 3 } as React.CSSProperties}>
      <article className={`${styles.card} ${styles[item.theme]}`} onPointerMove={lean} data-card>
        <h3 className={styles.banner}>{flavour ? <Link href={`/products/${flavour.slug}`}>{item.name}</Link> : item.name}</h3>
        {/* The name above is the link for keyboards and screen readers */}
        {flavour
          ? <Link className={styles.scene} href={`/products/${flavour.slug}`} tabIndex={-1} aria-hidden="true">{scene}</Link>
          : <div className={styles.scene}>{scene}</div>}
        <p className={styles.strip}>{item.line}</p>
        <div className={styles.info}>
          <p className={styles.kind}>{item.kind}</p>
          <ul>
            {item.points.map((point) => (
              <li key={point}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" /><path d="M6.8 12.4l3.5 3.5 7-7.4" /></svg>
                {point}
              </li>
            ))}
          </ul>
          {"slug" in item ? <Buy flavour={item} /> : <div className={styles.buy}><a className={styles.button} href={offerLink(site, item.theme)}>{item.action}</a></div>}
        </div>
      </article>
    </li>
  );
}

/** With `deck`, the cards are dealt out when they come into view. Without it they simply sit in a grid. */
export function CardList({ items, deck = false }: { items: readonly Item[]; deck?: boolean }) {
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const ul = list.current!;
    const deal = new IntersectionObserver(([e]) => { if (e.isIntersecting) { ul.dataset.dealt = "true"; deal.disconnect(); } }, { threshold: 0.3 });
    deal.observe(ul);
    // Without a cursor, the card in the middle of the screen comes alive by itself
    if (!matchMedia("(hover: none)").matches) return () => deal.disconnect();
    const live = new IntersectionObserver((seen) => seen.forEach((e) => { (e.target as HTMLElement).dataset.live = `${e.isIntersecting}`; }), { threshold: 0.75 });
    ul.querySelectorAll("[data-card]").forEach((c) => live.observe(c));
    return () => { deal.disconnect(); live.disconnect(); };
  }, []);

  return (
    <ul ref={list} className={`${styles.list} ${deck ? styles.deck : styles.grid}`} data-dealt={deck ? "false" : "true"} data-count={items.length}>
      {items.map((item, i) => <Card key={"slug" in item ? item.slug : item.theme} item={item} index={i} />)}
    </ul>
  );
}

export default function Products() {
  const site = useSite();
  return (
    <section id="products" className={styles.products}>
      <div className={styles.head}>
        <h2>{site.products.title}</h2>
        <Link href="/products">See all products</Link>
      </div>
      <CardList items={site.flavours} deck />
    </section>
  );
}
