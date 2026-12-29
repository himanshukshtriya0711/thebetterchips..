import Footer from "@/components/Footer";
import JsonLd, { trail } from "@/components/JsonLd";
import { CardList } from "@/components/sections/Products";
import styles from "@/components/sections/products.module.css";
import SiteHeader from "@/components/SiteHeader";
import { addressOf, getSite, seoFor } from "@/server/site";

export const generateMetadata = () => seoFor("/products");

export default async function ProductsPage() {
  const site = await getSite(), home = addressOf(site);
  return (
    <>
      <JsonLd data={{ "@type": "ItemList", name: site.products.title, itemListElement: site.flavours.map((f, i) => ({ "@type": "ListItem", position: i + 1, name: f.name, url: `${home}/products/${f.slug}` })) }} />
      <JsonLd data={trail(home, ["Products", "/products"])} />
      <SiteHeader home="/" />
      <main className={`${styles.products} ${styles.page}`}>
        <h1>Our products</h1>
        <p className={styles.lead}>{site.products.lead}</p>
        <CardList items={site.flavours} />
        <h2>For offices, stores and gifting</h2>
        <CardList items={[site.bulk]} />
      </main>
      <Footer home="/" />
    </>
  );
}
