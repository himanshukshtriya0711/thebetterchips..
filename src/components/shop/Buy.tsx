"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { useSite } from "@/components/SiteContext";
import type { Flavour } from "@/content";
import { countOf, MAX_PACKS, priceOf, rupees, trialFor } from "@/shop";
import styles from "../sections/products.module.css";
import Counter from "./Counter";
import { setPacks, useCart } from "./cart";

/** Price, "Add to cart", and the counter once a pack is in. */
export default function Buy({ flavour }: { flavour: Flavour }) {
  const cart = useCart() ?? {}, trial = trialFor(useSite());
  const count = cart[flavour.slug] ?? 0, full = countOf(cart) >= MAX_PACKS;
  const price = priceOf(flavour);
  const pop = useRef<HTMLDivElement>(null);

  const change = (packs: number) => {
    setPacks(cart, flavour.slug, packs);
    if (packs <= count || full || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // A handful of chips jumps out of the button
    [...pop.current!.children].forEach((chip, i) => {
      const x = (i - 3) * 34 + Math.random() * 24 - 12, up = -90 - Math.random() * 90, turn = Math.random() * 500 - 250;
      chip.animate(
        [
          { transform: "translate(0, 0) scale(.5)", opacity: 1 },
          { transform: `translate(${x * 0.7}px, ${up}px) rotate(${turn * 0.6}deg)`, opacity: 1, offset: 0.45, easing: "ease-in" },
          { transform: `translate(${x}px, 40px) rotate(${turn}deg)`, opacity: 0 },
        ],
        { duration: 800 + Math.random() * 250, easing: "cubic-bezier(.2,.7,.4,1)" },
      );
    });
  };

  return (
    <div className={styles.buy}>
      <p className={styles.price}>{price === null ? "Price on request" : rupees(price)}{trial && price !== null && <small>test price</small>}</p>
      {count === 0 ? (
        <button type="button" className={styles.button} disabled={full || flavour.soldOut} onClick={() => change(1)}>{flavour.soldOut ? "Out of stock" : full ? "Cart is full" : "Add to cart"}</button>
      ) : (
        <>
          <Counter packs={count} name={flavour.name} full={full || flavour.soldOut} onChange={change} />
          <Link className={styles.button} href="/cart">Go to cart</Link>
        </>
      )}
      <div ref={pop} className={styles.pop} aria-hidden="true">
        {[0, 1, 2, 0, 1, 2, 0].map((n, i) => <Image key={i} src={`/img/real/chip-${n}.webp`} alt="" width={90} height={38} />)}
      </div>
    </div>
  );
}
