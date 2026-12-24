"use client";

import Image from "next/image";
import Link from "next/link";
import { OFFERS } from "@/content";
import { billFor, countOf, emailOrder, linesOf, MAX_PACKS } from "@/shop";
import Bill from "./Bill";
import Carton from "./Carton";
import Counter from "./Counter";
import { setPacks, useCart } from "./cart";
import styles from "./shop.module.css";

export default function CartView() {
  const stored = useCart();
  const cart = stored ?? {}, count = countOf(cart), empty = stored !== null && count === 0;
  return (
    <main className={styles.page}>
      <h1>{empty ? "Your cart is empty" : "Your cart"}</h1>
      <div className={styles.columns} data-ready={stored !== null}>
        <Carton cart={cart} />
        {empty ? (
          <div className={styles.empty}>
            <p>This carton has room for all three flavours.</p>
            <Link className={styles.go} href="/products">Choose your chips</Link>
          </div>
        ) : (
          <section className={styles.paper} aria-label="Order summary">
            <ul className={styles.items}>
              {linesOf(cart).map(({ flavour, packs }) => (
                <li key={flavour.slug}>
                  <Image src={flavour.image} alt="" width={836} height={1280} sizes="60px" />
                  <div>
                    <h2><Link href={`/products/${flavour.slug}`}>{flavour.name}</Link></h2>
                    <button type="button" className={styles.remove} aria-label={`Remove ${flavour.name}`} onClick={() => setPacks(flavour.slug, 0)}>Remove</button>
                  </div>
                  <Counter packs={packs} name={flavour.name} full={count >= MAX_PACKS} onChange={(n) => setPacks(flavour.slug, n)} />
                </li>
              ))}
            </ul>
            {count >= MAX_PACKS && <p className={styles.note}>Need more than {MAX_PACKS} packs? <a href={OFFERS[1].href}>Ask for the rate card</a>.</p>}
            <Bill cart={cart} />
            {billFor(cart)
              ? <Link className={styles.go} href="/checkout">Go to checkout</Link>
              : <a className={styles.go} href={emailOrder(cart)}>Order by email</a>}
            <p className={styles.note}><Link href="/products">Add another flavour</Link></p>
          </section>
        )}
      </div>
    </main>
  );
}
