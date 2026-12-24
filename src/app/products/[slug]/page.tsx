import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FLAVOURS, NUTRITION, PACK_FACTS } from "@/content";
import Footer from "@/components/Footer";
import { CardList, Showcase } from "@/components/sections/Products";
import Buy from "@/components/shop/Buy";
import SiteHeader from "@/components/SiteHeader";
import styles from "./product.module.css";

export const generateStaticParams = () => FLAVOURS.map(({ slug }) => ({ slug }));
const find = (slug: string) => FLAVOURS.find((f) => f.slug === slug) ?? notFound();

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const flavour = find((await params).slug);
  return { title: `${flavour.name}: The Better Chips`, description: `${flavour.kind}, fried in 100% rice bran oil. ${PACK_FACTS.pouch}.` };
}

const amount = (n: number, unit: string) => `${n.toLocaleString("en-IN", { maximumFractionDigits: n < 1 ? 2 : 1 })} ${unit}`;

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const flavour = find((await params).slug);
  const tested = flavour.slug === "amdavadi-style";
  return (
    <>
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
              <div><dt>Pack</dt><dd>{PACK_FACTS.pouch}</dd></div>
              <div><dt>Taste</dt><dd>{flavour.profile}</dd></div>
              <div><dt>Shelf life</dt><dd>{PACK_FACTS.life}</dd></div>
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
            <p>{flavour.contains && <strong>{flavour.contains} </strong>}{PACK_FACTS.allergens}</p>
            <h3>Storage</h3>
            <p>{PACK_FACTS.storage}</p>
          </div>
        </section>

        <section className={styles.nutrition}>
          <div>
            <h2>Tested in a lab</h2>
            <p>
              {tested
                ? "Results from an accredited third-party lab for our plain long banana chips."
                : `These results are for our plain long banana chips. ${flavour.name} differs because of its seasoning.`}
            </p>
            <p>Report 820261016FP026, issued 22 October 2026. The pack column is worked out from the 100 g result.</p>
          </div>
          <table>
            <thead><tr><th scope="col">Plain long banana chips</th><th scope="col">100 g</th><th scope="col">{PACK_FACTS.grams} g pack</th></tr></thead>
            <tbody>
              {NUTRITION.map(([name, per100, unit, limit, part]) => (
                <tr key={name} data-part={part}>
                  <th scope="row">{name}</th>
                  {per100 === null
                    ? <td colSpan={2}>{limit} in 100 g</td>
                    : <><td>{amount(per100, unit)}</td><td>{amount((per100 * PACK_FACTS.grams) / 100, unit)}</td></>}
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className={styles.others}>
          <h2>Try the others</h2>
          <CardList items={FLAVOURS.filter((f) => f !== flavour)} />
        </section>
      </main>
      <Footer home="/" />
    </>
  );
}
