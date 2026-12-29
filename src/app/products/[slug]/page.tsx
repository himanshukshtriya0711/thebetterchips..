import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import JsonLd, { trail } from "@/components/JsonLd";
import { CardList, Showcase } from "@/components/sections/Products";
import Buy from "@/components/shop/Buy";
import SiteHeader from "@/components/SiteHeader";
import { addressOf, getSite, seoFor } from "@/server/site";
import styles from "./product.module.css";

// Always a finished page, also when it is built again after a change in the admin panel
export const ensureStatic = "navigation";
export const generateStaticParams = async () => (await getSite()).flavours.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  return seoFor(`/products/${(await params).slug}`);
}

const amount = (n: number, unit: string) => `${n.toLocaleString("en-IN", { maximumFractionDigits: n < 1 ? 2 : 1 })} ${unit}`;

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const [{ slug }, site] = await Promise.all([params, getSite()]);
  const flavour = site.flavours.find((f) => f.slug === slug) ?? notFound();
  const home = addressOf(site), page = `${home}/products/${slug}`;
  const { pack, nutrition } = site;
  return (
    <>
      <JsonLd data={{
        "@type": "Product", "@id": `${page}#product`, name: `The Better Chips ${flavour.name}`, description: flavour.text, image: `${home}${flavour.image}`, url: page, sku: slug, category: "Banana chips",
        brand: { "@type": "Brand", name: "The Better Chips" }, countryOfOrigin: { "@type": "Country", name: "India" },
        weight: { "@type": "QuantitativeValue", value: pack.grams, unitCode: "GRM" },
        additionalProperty: [
          ["Ingredients", flavour.ingredients], ["Allergen advice", `${flavour.contains} ${pack.allergens}`.trim()], ["Taste", flavour.profile], ["Shelf life", pack.life], ["Storage", pack.storage],
          // Lab results only where they belong to this flavour
          ...(flavour.tested ? nutrition.rows.filter((r) => r.amount !== null).map((r) => [`${r.name} per 100 g`, `${r.amount} ${r.unit}`]) : []),
        ].map(([name, value]) => ({ "@type": "PropertyValue", name, value })),
        // Only a real price, never the made-up test one
        ...(flavour.price !== null && { offers: { "@type": "Offer", url: page, price: flavour.price, priceCurrency: "INR", availability: `https://schema.org/${flavour.soldOut ? "OutOfStock" : "InStock"}` } }),
      }} />
      <JsonLd data={trail(home, ["Products", "/products"], [flavour.name, `/products/${slug}`])} />
      <SiteHeader home="/" />
      <main>
        <section className={`${styles.top} ${styles[flavour.theme]}`}>
          <div className={styles.show}>
            <Showcase flavour={flavour} />
            {flavour.placeholder && <p className={styles.early}>Early pack design. The final pack may look different.</p>}
          </div>
          <div className={styles.text}>
            <h1>{flavour.name}</h1>
            <p className={styles.kind}>{flavour.kind}</p>
            <p>{flavour.text}</p>
            <dl>
              <div><dt>Pack</dt><dd>{pack.pouch}</dd></div>
              <div><dt>Taste</dt><dd>{flavour.profile}</dd></div>
              <div><dt>Shelf life</dt><dd>{pack.life}</dd></div>
            </dl>
            <div className={styles.buy}><Buy flavour={flavour} /></div>
          </div>
        </section>

        <section className={styles.inside}>
          <div>
            <h2>What’s inside</h2>
            <ul>{flavour.main.map((m) => <li key={m}>{m}</li>)}</ul>
          </div>
          <div className={styles.label}>
            <h3>Ingredients</h3>
            <p>{flavour.ingredients}</p>
            <h3>Allergen advice</h3>
            <p>{flavour.contains && <strong>{flavour.contains} </strong>}{pack.allergens}</p>
            <h3>Storage</h3>
            <p>{pack.storage}</p>
          </div>
        </section>

        <section className={styles.nutrition}>
          <div>
            <h2>{nutrition.title}</h2>
            <p>
              {flavour.tested ? nutrition.text : `These results are for: ${nutrition.of}. ${flavour.name} differs because of its seasoning.`}
            </p>
            <p>{nutrition.report} The pack column is worked out from the 100 g result.</p>
          </div>
          <table>
            <thead><tr><th scope="col">{nutrition.of}</th><th scope="col">100 g</th><th scope="col">{pack.grams} g pack</th></tr></thead>
            <tbody>
              {nutrition.rows.map(({ name, amount: per100, unit, limit, part }, i) => (
                <tr key={i} data-part={part}>
                  <th scope="row">{name}</th>
                  {per100 === null
                    ? <td colSpan={2}>{limit ? `${limit} in 100 g` : "Not tested"}</td>
                    : <><td>{amount(per100, unit)}</td><td>{amount((per100 * pack.grams) / 100, unit)}</td></>}
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {site.flavours.length > 1 && (
          <section className={styles.others}>
            <h2>Try the others</h2>
            <CardList items={site.flavours.filter((f) => f !== flavour)} />
          </section>
        )}
      </main>
      <Footer home="/" />
    </>
  );
}
