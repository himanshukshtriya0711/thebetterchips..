import type { Metadata } from "next";
import { FLAVOURS, OFFERS } from "@/content";
import Footer from "@/components/Footer";
import { CardList } from "@/components/sections/Products";
import styles from "@/components/sections/products.module.css";
import SiteHeader from "@/components/SiteHeader";

export const metadata: Metadata = {
  title: "Products: The Better Chips",
  description: "Long-cut banana chips in three flavours: Amdavadi Style, Punjabi Peri Pauna and Rajwadi Tadka. Fried in 100% rice bran oil.",
};

export default function ProductsPage() {
  return (
    <>
      <SiteHeader home="/" />
      <main className={`${styles.products} ${styles.page}`}>
        <h1>Our products</h1>
        <p className={styles.lead}>Three flavours, the same long cut, always fried in rice bran oil.</p>
        <CardList items={FLAVOURS} />
        <h2>For offices, stores and gifting</h2>
        <CardList items={OFFERS} />
      </main>
      <Footer home="/" />
    </>
  );
}
