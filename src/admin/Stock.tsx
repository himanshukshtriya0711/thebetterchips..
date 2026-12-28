"use client";

import { useOptimistic, useState, useTransition } from "react";
import { stockAction } from "./actions";
import styles from "./admin.module.css";

type Item = { slug: string; name: string; out: boolean };

/** One switch per flavour. They work at once, without a Save button. */
export default function Stock({ items }: { items: Item[] }) {
  const [shown, flip] = useOptimistic(items, (now, { slug, out }: { slug: string | null; out: boolean }) => now.map((i) => (slug === null || i.slug === slug ? { ...i, out } : i)));
  const [failed, setFailed] = useState(false);
  const [, start] = useTransition();
  const set = (slug: string | null, out: boolean) => start(async () => {
    flip({ slug, out });
    try { await stockAction(slug, out); setFailed(false); } catch { setFailed(true); }
  });
  const all = shown.every((i) => i.out);
  const row = (slug: string | null, name: string, out: boolean) => (
    <label key={slug ?? "all"} data-out={out}>
      <input type="checkbox" role="switch" checked={out} onChange={(e) => set(slug, e.target.checked)} />
      <span>{name}</span>
      <b>{out ? "Out of stock" : "In stock"}</b>
    </label>
  );
  return (
    <div className={styles.stock}>
      {shown.map((i) => row(i.slug, i.name, i.out))}
      {shown.length > 1 && row(null, "All flavours", all)}
      {failed && <p role="alert" className={styles.wrong}>It didn’t save. Check your connection, then try again.</p>}
    </div>
  );
}
