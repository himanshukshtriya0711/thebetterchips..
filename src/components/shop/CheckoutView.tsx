"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { billFor, type Cart, checkCustomer, countOf, type Customer, describe, type Field, FIELDS, goneFrom, rupees, sendOrder, STATES } from "@/shop";
import { useSite } from "@/components/SiteContext";
import Bill from "./Bill";
import Carton from "./Carton";
import { clearCart, useCart } from "./cart";
import styles from "./shop.module.css";

type Paid = { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string };
type Razorpay = new (options: Record<string, unknown>) => { open: () => void };
declare global { interface Window { Razorpay?: Razorpay } }

let script: Promise<void> | undefined;
const loadRazorpay = () => (script ??= new Promise<void>((done, fail) => {
  const el = document.createElement("script");
  el.src = "https://checkout.razorpay.com/v1/checkout.js";
  el.onload = () => done();
  el.onerror = () => { script = undefined; el.remove(); fail(new Error("Razorpay did not load")); };
  document.head.append(el);
}));

const post = (url: string, body: unknown) =>
  fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

const INPUTS: Record<Exclude<Field, "state">, { label: string } & React.InputHTMLAttributes<HTMLInputElement>> = {
  name: { label: "Full name", autoComplete: "name" },
  phone: { label: "Mobile number", type: "tel", autoComplete: "tel", inputMode: "tel" },
  email: { label: "Email", type: "email", autoComplete: "email" },
  address: { label: "House number, street and area", autoComplete: "street-address", maxLength: 200 },
  city: { label: "City", autoComplete: "address-level2" },
  pin: { label: "PIN code", autoComplete: "postal-code", inputMode: "numeric", maxLength: 7 },
};

export default function CheckoutView() {
  const site = useSite(), router = useRouter();
  const stored = useCart();
  const cart = stored ?? {};
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Partial<Customer>>({});
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<{ text: string; send?: Customer } | null>(null);
  const [done, setDone] = useState<{ cart: Cart; receipt: string; payment: string; email: string; sure: boolean } | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const online = billFor(site, cart) !== null, by = site.contact.whatsapp ? "on WhatsApp" : "by email";
  useEffect(() => { if (online) loadRazorpay().catch(() => { /* tried again on Pay */ }); }, [online]);
  useEffect(() => { if (done) { scrollTo(0, 0); heading.current?.focus(); } }, [done]);

  const typed = () => checkCustomer(Object.fromEntries(new FormData(form.current!)));
  // Once a field is marked wrong, clear it as soon as it is right
  const recheck = (f: Field) => { if (errors[f]) setErrors({ ...errors, [f]: typed().errors[f] }); };

  const pay = async (e: FormEvent) => {
    e.preventDefault();
    if (busy || !countOf(cart)) return;
    const { customer, errors: wrong } = typed();
    setErrors(wrong);
    setProblem(null);
    const first = FIELDS.find((f) => wrong[f]);
    if (first) return (form.current!.elements.namedItem(first) as HTMLElement).focus();

    setBusy(true);
    const stop = (text: string, send?: Customer) => { setBusy(false); setProblem({ text, send }); };
    try {
      const res = await post("/api/checkout", { cart, customer, total: billFor(site, cart)?.total });
      const order = await res.json();
      if (order.error === "invalid") { setBusy(false); return setErrors(order.errors); }
      if (order.error === "changed") { router.refresh(); return stop("A price or our stock changed just now. No money was taken. Check the order below, then pay again."); }
      if (order.error === "busy") return stop("Too many tries in a short time. No money was taken. Wait ten minutes, then pay again, or send us the order.", customer);
      if (order.error === "unavailable") return stop("Online payment isn’t switched on yet.", customer);
      if (!res.ok) return stop("The payment page didn’t open. No money was taken. Try again in a minute.");
      await loadRazorpay();
      let finished = false;
      new window.Razorpay!({
        key: order.key,
        order_id: order.orderId,
        amount: order.amount,
        currency: "INR",
        name: "The Better Chips",
        description: describe(site, cart),
        prefill: { name: customer.name, email: customer.email, contact: `+91${customer.phone}` },
        theme: { color: "#ffc20e" },
        modal: { confirm_close: true, ondismiss: () => { if (!finished) stop("You closed the payment page, so the order isn’t placed. Your cart is still here."); } },
        handler: async (paid: Paid) => {
          finished = true;
          const sure = await post("/api/checkout/verify", paid).then((r) => r.ok).catch(() => false);
          setDone({ cart, receipt: order.receipt, payment: paid.razorpay_payment_id, email: customer.email, sure });
          setBusy(false);
          clearCart();
        },
      }).open();
    } catch {
      stop("The payment page didn’t open. Check your internet connection and try again.");
    }
  };

  // This page is kept when you leave it, so a new cart must not meet the old receipt
  if (done && !countOf(cart))
    return (
      <main className={styles.page}>
        <h1 ref={heading} tabIndex={-1}>{done.sure ? "Your chips are booked" : "We’re checking your payment"}</h1>
        <div className={styles.columns} data-ready="true">
          <Carton cart={done.cart} seal={done.sure ? "Paid" : undefined} />
          <section className={styles.paper} aria-label="Order details">
            {done.sure
              ? <p className={styles.lead}>Payment received. We’ll use {done.email} and your mobile number for delivery updates.</p>
              : <p className={styles.lead}>Razorpay took your payment, but we couldn’t confirm it here. Please don’t pay again. Send us the numbers below and we’ll sort it out.</p>}
            <dl className={styles.bill}>
              <div><dt>Order</dt><dd>{done.receipt}</dd></div>
              <div><dt>Payment</dt><dd>{done.payment}</dd></div>
            </dl>
            <Bill cart={done.cart} />
            <p className={styles.note}>Questions? <a href={`mailto:${site.contact.email}?subject=${encodeURIComponent(`Order ${done.receipt}, payment ${done.payment}`)}`}>{site.contact.email}</a></p>
          </section>
        </div>
      </main>
    );

  if (stored && !countOf(cart))
    return (
      <main className={styles.page}>
        <h1>Nothing to pay for yet</h1>
        <div className={styles.columns} data-ready="true">
          <Carton cart={{}} />
          <div className={styles.empty}><p>Add a pack first, then come back here.</p><Link className={styles.go} href="/products">Choose your chips</Link></div>
        </div>
      </main>
    );

  const bill = billFor(site, cart), gone = goneFrom(site, cart);
  const wrong = (f: Field) => ({ "aria-invalid": !!errors[f], "aria-describedby": errors[f] ? `${f}-error` : undefined });
  const input = (f: Exclude<Field, "state">) => {
    const { label, ...rest } = INPUTS[f];
    return (
      <label className={styles[f]}>
        {label}
        <input name={f} {...rest} {...wrong(f)} onChange={() => recheck(f)} />
        {errors[f] && <small id={`${f}-error`}>{errors[f]}</small>}
      </label>
    );
  };

  return (
    <main className={styles.page}>
      <h1>Checkout</h1>
      <form ref={form} className={`${styles.columns} ${styles.checkout}`} data-ready={stored !== null} onSubmit={pay} noValidate>
        <div className={styles.fields}>
          <h2>Where should we send it?</h2>
          {input("name")}
          {input("phone")}
          {input("email")}
          {input("address")}
          {input("pin")}
          {input("city")}
          <label className={styles.state}>
            State
            <select name="state" defaultValue="" autoComplete="address-level1" {...wrong("state")} onChange={() => recheck("state")}>
              <option value="" disabled>Choose</option>
              {STATES.map((s) => <option key={s}>{s}</option>)}
            </select>
            {errors.state && <small id="state-error">{errors.state}</small>}
          </label>
        </div>
        <section className={styles.paper} aria-label="Order summary">
          <Carton cart={cart} />
          <p className={styles.edit}>Your packs <Link href="/cart">Change</Link></p>
          <Bill cart={cart} />
          <div role="alert">
            {problem && <p className={styles.problem}>{problem.text}{problem.send && <> <a {...sendOrder(site, cart, problem.send)}>Send this order {by}</a> instead.</>}</p>}
          </div>
          {gone.length > 0 && <p className={styles.problem}>{gone.join(" and ")} out of stock. <Link href="/cart">Change your cart</Link> to order the rest.</p>}
          {gone.length > 0 ? null : bill
            ? <button className={styles.go} disabled={busy || !stored}>{busy ? "Opening payment…" : `Pay ${rupees(bill.total)}`}</button>
            : <a className={styles.go} {...sendOrder(site, cart)}>Order {by}</a>}
          {bill && <p className={styles.note}>UPI, cards and netbanking through Razorpay. We never see your card details.</p>}
        </section>
      </form>
    </main>
  );
}
