"use client";

import { useActionState } from "react";
import { rupees } from "@/shop";
import { orderAction, recheckAction, removeAction } from "./actions";
import styles from "./admin.module.css";
import { type Order, STATUSES } from "./orders";

const when = (time: string) => new Date(time).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/** One order. Closed it is a line to scan; open it has the address and what to do next. */
export default function OrderCard({ order: o }: { order: Order }) {
  const [saved, save, saving] = useActionState(orderAction.bind(null, o.id), undefined);
  const [found, check, checking] = useActionState(recheckAction.bind(null, o.id), undefined);
  const c = o.customer;
  return (
    <details className={styles.order} data-order={o.receipt}>
      <summary>
        <strong>{c.name}</strong>
        <span className={styles.what}>{o.items.map((i) => `${i.packs} × ${i.name}`).join(", ")}</span>
        <span>{rupees(o.total)}</span>
        <time dateTime={o.paid_at ?? o.created_at}>{when(o.paid_at ?? o.created_at)}</time>
        <span className={styles.status} data-status={o.status}>{o.status === "unpaid" ? "Not paid" : STATUSES[o.status]}{o.test && ", test"}</span>
      </summary>
      <div className={styles.orderBody}>
        <div>
          <h3>Send to</h3>
          <address>{c.name}<br />{c.address}{c.address && <br />}{[c.city, `${c.state} ${c.pin}`.trim()].filter(Boolean).join(", ")}</address>
          {!c.address && <p>No address noted</p>}
          <p><a href={`tel:+91${c.phone}`}>+91 {c.phone}</a>{c.email && <><br /><a href={`mailto:${c.email}`}>{c.email}</a></>}</p>
          <form action={removeAction.bind(null, o.id, !o.removed_at)}><button>{o.removed_at ? "Put back" : "Remove order"}</button></form>
        </div>
        <div>
          <h3>Order {o.receipt}</h3>
          <ul>
            {o.items.map((i) => <li key={i.slug}><span>{i.packs} × {i.name}</span><span>{rupees(i.packs * i.price)}</span></li>)}
            <li><span>Delivery</span><span>{o.delivery ? rupees(o.delivery) : "Free"}</span></li>
            <li><strong>Total</strong><strong>{rupees(o.total)}</strong></li>
          </ul>
          <p>{o.paid_by ? `Added by you. ${o.paid_by}` : o.razorpay_payment ? `Payment ${o.razorpay_payment}` : `Razorpay order ${o.razorpay_order}`}</p>
        </div>
        {o.status === "unpaid" ? (
          <form action={check}>
            <h3>Not paid</h3>
            <p>The customer opened the payment page but didn’t finish. If they say they paid, check it here.</p>
            <button className={styles.save} disabled={checking}>{checking ? "Checking…" : "Check with Razorpay"}</button>
            <p role="status">{found}</p>
          </form>
        ) : (
          <form action={save}>
            <label>Status<select key={o.status} name="status" defaultValue={o.status}>{Object.entries(STATUSES).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
            <label>Courier and tracking number<input name="tracking" defaultValue={o.tracking} maxLength={200} /></label>
            <label>Private note<textarea name="note" defaultValue={o.note} rows={2} maxLength={1000} /></label>
            <button className={styles.save} disabled={saving}>{saving ? "Saving…" : "Save order"}</button>
            <p role="status">{saved}</p>
            {!o.paid_by && <p className={styles.help}>Cancelling or removing an order doesn’t return the money. Refund it in the Razorpay dashboard.</p>}
          </form>
        )}
      </div>
    </details>
  );
}
