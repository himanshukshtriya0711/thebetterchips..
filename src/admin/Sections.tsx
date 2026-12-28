import { type Section, SITE } from "@/content";
import { requireAdmin } from "@/server/auth";
import { getSite } from "@/server/site";
import styles from "./admin.module.css";
import Editor from "./Editor";
import { SECTIONS } from "./fields";
import Stock from "./Stock";

/** Every section of one tab, each with its own Save button. */
export default async function Sections({ tab }: { tab: "products" | "content" | "seo" }) {
  await requireAdmin();
  const site = await getSite();
  const keys = (Object.keys(SECTIONS) as Section[]).filter((k) => SECTIONS[k].tab === tab);
  const sections = keys.map((key) => {
    const { title, help } = SECTIONS[key];
    const editor = <Editor section={key} saved={key === "flavours" ? site.flavours.map((f) => ({ ...f, soldOut: undefined })) : site[key]} original={SITE[key]} address={site.seo.address} />;
    return tab === "content"
      ? <details key={key} className={styles.section} name="section"><summary>{title}</summary>{help && <p>{help}</p>}{editor}</details>
      : <section key={key} className={styles.section}><h2>{title}</h2>{help && <p>{help}</p>}{editor}</section>;
  });
  if (tab !== "products") return sections;
  return (
    <>
      <section className={styles.section}>
        <h2>Out of stock</h2>
        <p>Turn a switch on when the packs run out. The home page shows it on the pack right away, and nobody can order it.</p>
        <Stock items={site.flavours.map((f) => ({ slug: f.slug, name: f.name, out: f.soldOut }))} />
      </section>
      {sections}
    </>
  );
}
