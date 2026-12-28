"use client";

import { type FormEvent, useRef, useState } from "react";
import { FIELDS, rupees, STATES } from "@/shop";
import { addOrderAction } from "./actions";
import styles from "./admin.module.css";
import { PAID_BY } from "./orders";

const LABELS = { name: "Customer name", phone: "Mobile number", email: "Email", address: "Address", city: "City", state: "State", pin: "PIN code" };
const whole = (v: FormDataEntryValue | null) => { const t = `${v ?? ""}`.trim(); return t === "" ? Number.NaN : Number(t); };

/** For orders that came by phone, on WhatsApp or in person. */
export default function AddOrder({ flavours, delivery }: { flavours: { slug: string; name: string; price: number | null }[]; delivery: number | null }) {
  const root = useRef<HTMLDetailsElement>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [total, setTotal] = useState(0);
  const [state, setState] = useState<"" | "saving" | "saved" | "failed">("");

  const read = (form: HTMLFormElement) => {
    const data = new FormData(form);
    const each = (kind: string) => Object.fromEntries(flavours.map((f) => [f.slug, whole(data.get(`${kind}:${f.slug}`))]));
    const packs = Object.fromEntries(Object.entries(each("packs")).map(([slug, n]) => [slug, Number.isNaN(n) ? 0 : n]));
    return {
      customer: Object.fromEntries(FIELDS.map((f) => [f, `${data.get(f) ?? ""}`])) as Record<(typeof FIELDS)[number], string>,
      packs, prices: each("price"), delivery: whole(data.get("delivery")), paidBy: `${data.get("paidBy")}`, note: `${data.get("note")}`,
    };
  };
  const count = (form: HTMLFormElement) => {
    const { packs, prices, delivery: fee } = read(form);
    setTotal(flavours.reduce((n, f) => n + (packs[f.slug] ? packs[f.slug] * (prices[f.slug] || 0) : 0), fee || 0));
  };
  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setState("saving");
    try {
      const wrong = await addOrderAction(read(form));
      setErrors(wrong);
      if (Object.keys(wrong).length) return setState("");
      form.reset();
      setTotal(0);
      setState("saved");
      root.current!.open = false;
    } catch {
      setState("failed");
    }
  };
  const field = (f: (typeof FIELDS)[number]) => (
    <label key={f} data-field={f}>
      <span>{LABELS[f]}{f !== "name" && f !== "phone" && " (optional)"}</span>
      {f === "state"
        ? <select name="state" defaultValue=""><option value="">Choose</option>{STATES.map((s) => <option key={s}>{s}</option>)}</select>
        : <input name={f} maxLength={200} inputMode={f === "phone" || f === "pin" ? "numeric" : undefined} aria-invalid={!!errors[f]} />}
      {errors[f] && <small className={styles.wrong}>{errors[f]}</small>}
    </label>
  );

  return (
    <>
      <details ref={root} className={styles.addOrder} onToggle={(e) => { if (e.currentTarget.open) setState(""); }}>
        <summary>Add an order</summary>
        <form onSubmit={save} onChange={(e) => count(e.currentTarget)} noValidate>
          <div className={styles.people}>{FIELDS.map(field)}</div>
          <table>
            <thead><tr><th scope="col">Flavour</th><th scope="col">Packs</th><th scope="col">Price per pack, ₹</th></tr></thead>
            <tbody>
              {flavours.map((f) => (
                <tr key={f.slug}>
                  <th scope="row">{f.name}</th>
                  <td><input name={`packs:${f.slug}`} inputMode="numeric" aria-label={`Packs of ${f.name}`} placeholder="0" /></td>
                  <td><input name={`price:${f.slug}`} inputMode="numeric" aria-label={`Price of ${f.name}`} defaultValue={f.price ?? ""} /></td>
                </tr>
              ))}
              <tr><th scope="row">Delivery, ₹</th><td /><td><input name="delivery" inputMode="numeric" aria-label="Delivery charge" defaultValue={delivery ?? 0} /></td></tr>
            </tbody>
          </table>
          {(errors.items || errors.delivery) && <p className={styles.wrong}>{errors.items || errors.delivery}</p>}
          <div className={styles.people}>
            <label><span>Paid by</span><select name="paidBy">{PAID_BY.map((p) => <option key={p}>{p}</option>)}</select></label>
            <label><span>Private note (optional)</span><input name="note" maxLength={1000} /></label>
          </div>
          <p className={styles.sum}>Total {rupees(total)}</p>
          <button className={styles.save} disabled={state === "saving"}>{state === "saving" ? "Adding…" : "Add order"}</button>
        </form>
      </details>
      <p role="status">{state === "saved" ? "Order added. It’s under To pack." : state === "failed" ? "It didn’t save. Check your connection, then try again." : ""}</p>
    </>
  );
}
