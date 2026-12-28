import Footer from "@/components/Footer";
import { CardList } from "@/components/sections/Products";
import styles from "@/components/sections/products.module.css";
import SiteHeader from "@/components/SiteHeader";
import { getSite, seoFor } from "@/server/site";

export const generateMetadata = () => seoFor("/products");

export default async function ProductsPage() {
  const site = await getSite();
  return (
    <>
      <SiteHeader home="/" />
      <main className={`${styles.products} ${styles.page}`}>
        <h1>Our products</h1>
        <p className={styles.lead}>{site.products.lead}</p>
        <CardList items={site.flavours} />
        <h2>For offices, stores and gifting</h2>
        <CardList items={site.offers} />
      </main>
      <Footer home="/" />
    </>
  );
}
