"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { type Flavour, type Section, SITE } from "@/content";
import { logIn, logOut, requireAdmin } from "@/server/auth";
import { addOwnOrder, recheck, setRemoved, updateOrder } from "@/server/orders";
import { getSite, saveSection } from "@/server/site";
import { checkCustomer, type Customer } from "@/shop";
import { clean, SECTIONS } from "./fields";
import { PAID_BY, STATUSES } from "./orders";

export async function logInAction(_: string | undefined, form: FormData): Promise<string | undefined> {
  const wrong = await logIn(String(form.get("password") ?? ""));
  if (wrong) return wrong;
  redirect("/admin");
}

export async function logOutAction() {
  await logOut();
  redirect("/admin/login");
}

/** New flavours get their address from their name. It never changes after that, so links keep working. */
function withSlugs(flavours: Flavour[]) {
  const taken = new Set(flavours.map((f) => f.slug).filter(Boolean));
  return flavours.map((f) => {
    if (f.slug) return f;
    const base = f.name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "flavour";
    let slug = base;
    for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
    taken.add(slug);
    return { ...f, slug };
  });
}

export type Saved = { value?: unknown; errors: Record<string, string> };

export async function saveAction(section: Section, raw: unknown): Promise<Saved> {
  await requireAdmin();
  if (!Object.hasOwn(SECTIONS, section)) return { errors: { "": "Reload the page and try again." } };
  const { value, errors } = clean(SECTIONS[section].shape, raw, SITE[section]);
  if (Object.keys(errors).length) return { errors };
  if (section === "flavours") {
    const flavours = withSlugs(value as Flavour[]);
    if (new Set(flavours.map((f) => f.slug)).size !== flavours.length) return { errors: { "": "Reload the page and try again." } };
    await saveSection(section, flavours);
    // Forget the stock switch of removed flavours
    await saveSection("stock", (await getSite()).flavours.filter((f) => f.soldOut && flavours.some((g) => g.slug === f.slug)).map((f) => f.slug));
    updateTag("site");
    return { value: flavours, errors: {} };
  }
  await saveSection(section, value);
  updateTag("site");
  return { value, errors: {} };
}

/** Without a slug it switches every flavour. */
export async function stockAction(slug: string | null, out: boolean) {
  await requireAdmin();
  const { flavours } = await getSite();
  await saveSection("stock", flavours.filter((f) => (slug === null || f.slug === slug ? out === true : f.soldOut)).map((f) => f.slug));
  updateTag("site");
}

export type OwnOrder = { customer: Customer; packs: Record<string, number>; prices: Record<string, number>; delivery: number; paidBy: string; note: string };

/** Returns what is wrong, by field, or nothing when the order is saved. */
export async function addOrderAction(raw: OwnOrder): Promise<Record<string, string>> {
  await requireAdmin();
  const { customer, errors: all } = checkCustomer(raw?.customer);
  // Only the name and phone are needed; what else was filled in has to make sense
  const errors: Record<string, string> = Object.fromEntries(Object.entries(all).filter(([key]) =>
    key === "name" || key === "phone" || (["email", "pin", "state"].includes(key) && customer[key as keyof Customer]) || (key === "address" && customer.address.length > 200)));
  const money = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 0 && (n as number) <= 100000;
  const items = (await getSite()).flavours.flatMap(({ slug, name }) => {
    const packs = raw.packs?.[slug] ?? 0, price = raw.prices?.[slug];
    if (packs === 0) return [];
    if (!Number.isInteger(packs) || packs < 0 || packs > 1000 || !money(price)) { errors.items = "Enter whole packs, and a price for each flavour you add"; return []; }
    return [{ slug, name, packs, price }];
  });
  if (!items.length && !errors.items) errors.items = "Add at least one pack";
  if (!money(raw.delivery)) errors.delivery = "Enter a whole number of rupees";
  if (!(PAID_BY as readonly string[]).includes(raw.paidBy)) errors.paidBy = "Choose how it’s paid";
  if (Object.keys(errors).length) return errors;
  const total = items.reduce((n, i) => n + i.packs * i.price, raw.delivery);
  await addOwnOrder({ customer, items, delivery: raw.delivery, total, paidBy: raw.paidBy, note: String(raw.note ?? "").trim().slice(0, 1000) });
  refresh();
  return {};
}

export async function removeAction(id: number, removed: boolean) {
  await requireAdmin();
  if (!Number.isInteger(id)) return;
  await setRemoved(id, removed === true);
  refresh();
}

export async function orderAction(id: number, _: string | undefined, form: FormData): Promise<string> {
  await requireAdmin();
  const status = String(form.get("status"));
  if (!Number.isInteger(id) || !Object.hasOwn(STATUSES, status)) return "Reload the page and try again.";
  const text = (key: string, max: number) => String(form.get(key) ?? "").trim().slice(0, max);
  await updateOrder(id, status as keyof typeof STATUSES, text("tracking", 200), text("note", 1000));
  refresh();
  return "Saved";
}

export async function recheckAction(id: number): Promise<string> {
  await requireAdmin();
  if (!Number.isInteger(id)) return "Reload the page and try again.";
  try {
    const paid = await recheck(id);
    if (paid) refresh();
    return paid ? "Paid. It’s now under To pack." : "Razorpay has no completed payment for this order.";
  } catch (error) {
    console.error("Could not check the payment.", error);
    return "Razorpay didn’t answer. Try again in a minute.";
  }
}
