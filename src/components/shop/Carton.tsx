import Image from "next/image";
import { useSite } from "@/components/SiteContext";
import { type Cart, countOf, linesOf } from "@/shop";
import Burst from "../Burst";
import Logo from "../Logo";
import styles from "./shop.module.css";

const ROOM = 5;

/** The carton being packed: packs drop in as they are added, and every flavour in the cart shows. */
export default function Carton({ cart, seal }: { cart: Cart; seal?: string }) {
  const site = useSite(), packs = countOf(cart), lines = linesOf(site, cart).map((l) => ({ ...l, shown: 1 }));
  for (let left = Math.min(ROOM, packs) - lines.length; left > 0; left--) {
    // The flavour that is most under-represented gets the next place
    lines.filter((l) => l.shown < l.packs).sort((a, b) => b.packs / b.shown - a.packs / a.shown)[0].shown++;
  }
  const inside = lines.flatMap((l) => Array.from({ length: l.shown }, (_, i) => ({ key: `${l.flavour.slug}-${i}`, image: l.flavour.image })));
  return (
    <div className={styles.carton} aria-hidden="true">
      {inside.map((p, i) => (
        <div key={p.key} className={styles.packed} style={{ "--at": i - (inside.length - 1) / 2 } as React.CSSProperties}>
          <Image src={p.image} alt="" width={836} height={1280} sizes="(max-width: 900px) 30vw, 14vw" />
        </div>
      ))}
      <div className={styles.box}><Logo bang="var(--yellow)" /></div>
      {packs > 0 && <span key={seal ?? packs} className={styles.seal}><Burst /><b>{seal ?? `×${packs}`}</b></span>}
    </div>
  );
}
