import { CONTACT, DELIVERY, FLAVOURS, type Flavour } from "@/content";

/** Prices and order rules, used by the pages and by the server. The server never trusts an amount sent by the browser. */
export const MAX_PACKS = 20;
export type Slug = Flavour["slug"];
/** Packs of each flavour. */
export type Cart = Partial<Record<Slug, number>>;

// Until the client gives real prices, `next dev` (or a demo with NEXT_PUBLIC_TRIAL_PRICES=1) uses made-up ones, marked as test prices.
const trial = process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_TRIAL_PRICES === "1";
export const TRIAL = trial && (DELIVERY === null || FLAVOURS.some((f) => f.price === null));
export const priceOf = (f: Flavour): number | null => f.price ?? (trial ? 100 : null);
const FEE: number | null = DELIVERY ?? (trial ? 50 : null);

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
export const packsOf = (n: number) => `${n} ${n === 1 ? "pack" : "packs"}`;

export const linesOf = (cart: Cart) => FLAVOURS.flatMap((flavour) => (cart[flavour.slug] ? [{ flavour, packs: cart[flavour.slug]! }] : []));
export const countOf = (cart: Cart) => linesOf(cart).reduce((n, l) => n + l.packs, 0);
export const describe = (cart: Cart) => linesOf(cart).map((l) => `${l.packs} x ${l.flavour.name}`).join(", ");

/** Null while a price or the delivery charge is missing: nothing can be paid online then. */
export function billFor(cart: Cart) {
  let items = 0;
  for (const { flavour, packs } of linesOf(cart)) {
    const price = priceOf(flavour);
    if (price === null) return null;
    items += price * packs;
  }
  return FEE === null ? null : { items, delivery: FEE, total: items + FEE };
}

/** Only known flavours in whole packs, at most MAX_PACKS together. Null if anything is off. */
export function checkCart(raw: unknown): Cart | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const entries = Object.entries(raw);
  if (!entries.every(([slug, n]) => FLAVOURS.some((f) => f.slug === slug) && Number.isInteger(n) && n > 0)) return null;
  const cart = Object.fromEntries(entries) as Cart, count = countOf(cart);
  return count >= 1 && count <= MAX_PACKS ? cart : null;
}

export const FIELDS = ["name", "phone", "email", "address", "city", "state", "pin"] as const;
export type Field = (typeof FIELDS)[number];
export type Customer = Record<Field, string>;

export const STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir",
  "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

/** Tidies what was typed and says what is wrong with it. */
export function checkCustomer(raw: unknown): { customer: Customer; errors: Partial<Customer> } {
  const from = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const customer = Object.fromEntries(FIELDS.map((f) => [f, typeof from[f] === "string" ? from[f].trim().replace(/\s+/g, " ") : ""])) as Customer;
  customer.phone = customer.phone.replace(/\D/g, "").replace(/^(?:91|0)(?=\d{10}$)/, "");
  customer.pin = customer.pin.replace(/\s/g, "");
  const errors: Partial<Customer> = {};
  if (customer.name.length < 2 || customer.name.length > 80) errors.name = "Enter your full name";
  if (!/^[6-9]\d{9}$/.test(customer.phone)) errors.phone = "Enter a 10-digit mobile number";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(customer.email) || customer.email.length > 120) errors.email = "Enter a valid email address";
  if (customer.address.length < 8) errors.address = "Enter your house number, street and area";
  else if (customer.address.length > 200) errors.address = "Keep the address under 200 characters";
  if (customer.city.length < 2 || customer.city.length > 60) errors.city = "Enter your city";
  if (!STATES.includes(customer.state)) errors.state = "Choose your state";
  if (!/^[1-9]\d{5}$/.test(customer.pin)) errors.pin = "Enter a 6-digit PIN code";
  return { customer, errors };
}

export function emailOrder(cart: Cart, c?: Partial<Customer>) {
  const body = `Hello, I would like to order:\n${linesOf(cart).map((l) => `${packsOf(l.packs)} of ${l.flavour.name}`).join("\n")}\n\nName: ${c?.name ?? ""}\nPhone: ${c?.phone ?? ""}\nDelivery address: ${[c?.address, c?.city, c?.state, c?.pin].filter(Boolean).join(", ")}`;
  return `mailto:${CONTACT.email}?subject=${encodeURIComponent("Order: The Better Chips")}&body=${encodeURIComponent(body)}`;
}
