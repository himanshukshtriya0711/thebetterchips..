import Image from "next/image";
import { useEffect, useState } from "react";
import { useSite } from "@/components/SiteContext";
import { type Cart, linesOf } from "@/shop";
import styles from "./shop.module.css";

interface Shown { id: number; slug: string; image: string; wait: number; leaving?: boolean }

/** Every pack in the cart, side by side. A new one drops in at the front; taking one out lifts the last of that flavour away. */
export default function PackRow({ cart }: { cart: Cart }) {
  const lines = linesOf(useSite(), cart);
  const [row, setRow] = useState<{ next: number; packs: Shown[] }>({ next: 0, packs: [] });

  const missing: Omit<Shown, "id" | "wait">[] = [], extra = new Set<number>();
  const here = row.packs.filter((p) => !p.leaving);
  // One of each in turn, so a full cart starts out mixed
  for (let turn = 0, most = Math.max(0, ...lines.map((l) => l.packs)); turn < most; turn++)
    for (const { flavour, packs } of lines)
      if (turn < packs && turn >= here.filter((p) => p.slug === flavour.slug).length) missing.push({ slug: flavour.slug, image: flavour.image });
  for (const slug of new Set(here.map((p) => p.slug)))
    for (const p of here.filter((p) => p.slug === slug).slice(cart[slug] ?? 0)) extra.add(p.id);
  if (missing.length || extra.size)
    setRow({
      next: row.next + missing.length,
      packs: [...row.packs.map((p) => (extra.has(p.id) ? { ...p, leaving: true } : p)), ...missing.map((p, i) => ({ ...p, id: row.next + i, wait: i }))],
    });

  const leaving = row.packs.some((p) => p.leaving);
  useEffect(() => {
    if (!leaving) return;
    const gone = setTimeout(() => setRow((r) => ({ ...r, packs: r.packs.filter((p) => !p.leaving) })), 380);
    return () => clearTimeout(gone);
  }, [leaving, row.packs]);

  let at = 0;
  return (
    <div className={styles.row} style={{ "--gaps": Math.max(1, here.length - 1), "--last": Math.max(0, here.length - 1) } as React.CSSProperties} aria-hidden="true">
      {!here.length && <div className={styles.outline} />}
      {row.packs.map((p) => (
        // A pack on its way out keeps the place it had
        <div key={p.id} className={styles.stood} data-leaving={p.leaving} style={{ "--at": p.leaving ? at : at++ } as React.CSSProperties}>
          <Image src={p.image} alt="" width={836} height={1280} sizes="(max-width: 900px) 42vw, 22vw" loading="eager" style={{ animationDelay: `${Math.min(p.wait * 45, 600)}ms` }} />
        </div>
      ))}
    </div>
  );
}
