import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Footer from "@/components/Footer";
import SiteHeader from "@/components/SiteHeader";
import { getSite } from "@/server/site";
import styles from "./lost.module.css";

export const metadata: Metadata = { title: "Page not found: The Better Chips" };

/** A pack stands in for the zero. */
export default async function NotFound() {
  const { flavours } = await getSite();
  return (
    <>
      <SiteHeader home="/" />
      <main className={styles.lost}>
        <div className={styles.code} aria-hidden="true">
          <span>4</span>
          <Image src={flavours[0].image} alt="" width={836} height={1280} sizes="(max-width: 900px) 34vw, 20vw" />
          <span>4</span>
          <Image className={styles.left} src="/img/real/chip-0.webp" alt="" width={486} height={203} sizes="200px" />
          <Image className={styles.right} src="/img/real/chip-2.webp" alt="" width={432} height={253} sizes="200px" />
        </div>
        <h1>This page isn’t in the pack</h1>
        <p>The address may have a typo, or the page has moved. The chips are still here.</p>
        <nav aria-label="Where to go next">
          <Link href="/products">See all flavours</Link>
          <Link href="/">Go to the home page</Link>
        </nav>
      </main>
      <Footer home="/" />
    </>
  );
}
