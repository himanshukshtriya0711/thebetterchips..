"use client";

import Link from "next/link";
import { useState } from "react";
import { useSite } from "@/components/SiteContext";
import { bulkLink } from "@/content";
import { billFor, countOf, emailOrder, goneFrom, MAX_PACKS, orderText, packsOf, priceOf, rupees, sendOrder } from "@/shop";
import Bill from "./Bill";
import Counter from "./Counter";
import PackRow from "./PackRow";
import { setPacks, useCart } from "./cart";
import styles from "./shop.module.css";

export default function CartView() {
  const site = useSite(), stored = useCart();
  const cart = stored ?? {}, count = countOf(cart), full = count >= MAX_PACKS;
  const bill = billFor(site, cart), gone = goneFrom(site, cart);
  const [copied, setCopied] = useState("");
  const text = orderText(site, cart), send = sendOrder(site, cart), { whatsapp, email } = site.contact;
  const copy = () => navigator.clipboard.writeText(text).then(() => setCopied(text), () => setCopied("failed"));

  return (
    <main className={styles.page}>
      <div className={`${styles.columns} ${styles.build}`} data-ready={stored !== null}>
        <div>
          <h1>Build your box</h1>
          <p className={styles.lead}>Mix the flavours how you like, up to {MAX_PACKS} packs.</p>
          <ul className={styles.mix}>
            {site.flavours.map((flavour) => {
              const packs = cart[flavour.slug] ?? 0, price = priceOf(flavour);
              return (
                <li key={flavour.slug}>
                  <div>
                    <h2><Link href={`/products/${flavour.slug}`}>{flavour.name}</Link></h2>
                    {(flavour.soldOut || price !== null) && <p>{flavour.soldOut ? "Out of stock" : `${rupees(price!)} a pack`}</p>}
                  </div>
                  <Counter packs={packs} name={flavour.name} full={full || flavour.soldOut} onChange={(n) => setPacks(cart, flavour.slug, n)} />
                </li>
              );
            })}
          </ul>
          <p className={styles.sum} aria-live="polite">{count ? `${packsOf(count)}, ${(count * site.pack.grams).toLocaleString("en-IN")} g of long chips.` : "Your box is empty. Press + to put a pack in."}</p>
          {full && <p className={styles.note}>Need more than {MAX_PACKS} packs? <a href={bulkLink(site)}>Ask for the rate card</a>.</p>}
          {gone.length > 0 && <p className={styles.problem}>{gone.join(" and ")} out of stock. Take it out to order the rest.</p>}
          {count > 0 && gone.length === 0 && (bill && !whatsapp ? (
            <>
              <Bill cart={cart} />
              <Link className={styles.go} href="/checkout">Go to checkout</Link>
            </>
          ) : (
            <>
              {bill ? <Bill cart={cart} /> : <p className={styles.note}>We’ll reply with the price and delivery charge.</p>}
              <div className={styles.send}>
                <a className={styles.go} {...send}>{whatsapp ? "Order on WhatsApp" : "Order by email"}</a>
                <button type="button" className={styles.go} onClick={copy}>{copied === text ? "Copied" : "Copy the message"}</button>
              </div>
              <p className={styles.note} role="alert">{copied === "failed" && "Your browser didn’t allow copying. Use the other button instead."}</p>
              <p className={styles.note}>{whatsapp ? <>Goes to {whatsapp}. Not on WhatsApp? <a href={emailOrder(site, cart)}>Order by email</a>.</> : `Goes to ${email}`}</p>
            </>
          ))}
        </div>
        <PackRow cart={cart} />
      </div>
    </main>
  );
}
