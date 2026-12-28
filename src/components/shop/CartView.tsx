"use client";

import Image from "next/image";
import Link from "next/link";
import { useSite } from "@/components/SiteContext";
import { offerLink } from "@/content";
import { billFor, countOf, emailOrder, goneFrom, linesOf, MAX_PACKS } from "@/shop";
import Bill from "./Bill";
import Carton from "./Carton";
import Counter from "./Counter";
import { setPacks, useCart } from "./cart";
import styles from "./shop.module.css";

export default function CartView() {
  const site = useSite();
  const stored = useCart();
  const cart = stored ?? {}, count = countOf(cart), empty = stored !== null && count === 0;
  const gone = goneFrom(site, cart);
  return (
    <main className={styles.page}>
      <h1>{empty ? "Your cart is empty" : "Your cart"}</h1>
      <div className={styles.columns} data-ready={stored !== null}>
        <Carton cart={cart} />
        {empty ? (
          <div className={styles.empty}>
            <p>This carton has room for a few flavours.</p>
            <Link className={styles.go} href="/products">Choose your chips</Link>
          </div>
        ) : (
          <section className={styles.paper} aria-label="Order summary">
            <ul className={styles.items}>
              {linesOf(site, cart).map(({ flavour, packs }) => (
                <li key={flavour.slug}>
                  <Image src={flavour.image} alt="" width={836} height={1280} sizes="60px" />
                  <div>
                    <h2><Link href={`/products/${flavour.slug}`}>{flavour.name}</Link></h2>
                    <button type="button" className={styles.remove} aria-label={`Remove ${flavour.name}`} onClick={() => setPacks(cart, flavour.slug, 0)}>Remove</button>
                  </div>
                  <Counter packs={packs} name={flavour.name} full={count >= MAX_PACKS || flavour.soldOut} onChange={(n) => setPacks(cart, flavour.slug, n)} />
                </li>
              ))}
            </ul>
            {count >= MAX_PACKS && <p className={styles.note}>Need more than {MAX_PACKS} packs? <a href={offerLink(site, "bulk")}>Ask for the rate card</a>.</p>}
            <Bill cart={cart} />
            {gone.length > 0 && <p className={styles.problem}>{gone.join(" and ")} out of stock. Remove it to order the rest.</p>}
            {gone.length > 0 ? null : billFor(site, cart)
              ? <Link className={styles.go} href="/checkout">Go to checkout</Link>
              : <a className={styles.go} href={emailOrder(site, cart)}>Order by email</a>}
            <p className={styles.note}><Link href="/products">Add another flavour</Link></p>
          </section>
        )}
      </div>
    </main>
  );
}
