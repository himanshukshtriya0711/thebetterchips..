import "server-only";
import { randomBytes } from "node:crypto";
import type { Order, Status, View } from "@/admin/orders";
import type { Customer } from "@/shop";
import { query } from "./db";
import { capturedPayment, isTest } from "./razorpay";

export const newReceipt = () => `TBC-${Date.now().toString(36)}${randomBytes(2).toString("hex")}`.toUpperCase();

/** An order taken by phone, on WhatsApp or in person. It counts as paid, in the way the owner chose. */
export async function addOwnOrder(order: Pick<Order, "items" | "delivery" | "total" | "customer" | "note"> & { paidBy: string }) {
  await query(
    "insert into orders (receipt, items, delivery, total, customer, test, status, paid_by, note, paid_at) values ($1, $2::text::jsonb, $3::int, $4::int, $5::text::jsonb, false, 'paid', $6, $7, now())",
    [newReceipt(), JSON.stringify(order.items), order.delivery, order.total, JSON.stringify(order.customer), order.paidBy, order.note],
  );
}

export async function addOrder(order: { receipt: string; razorpayOrder: string; items: Order["items"]; delivery: number; total: number; customer: Customer; test: boolean }) {
  await query(
    "insert into orders (receipt, razorpay_order, items, delivery, total, customer, test) values ($1, $2, $3::text::jsonb, $4::int, $5::int, $6::text::jsonb, $7::boolean)",
    [order.receipt, order.razorpayOrder, JSON.stringify(order.items), order.delivery, order.total, JSON.stringify(order.customer), order.test],
  );
}

/** Safe to call more than once: the browser and Razorpay's webhook both report the same payment. */
export async function markPaid(razorpayOrder: string, payment: string) {
  await query(
    "update orders set status = case when status = 'unpaid' then 'paid' else status end, razorpay_payment = $2, removed_at = case when paid_at is null then null else removed_at end, paid_at = coalesce(paid_at, now()) where razorpay_order = $1",
    [razorpayOrder, payment],
  );
}

const PAGE = 40;
const WHERE: Record<Exclude<View, "removed">, string> = {
  all: "paid_at is not null",
  paid: "paid_at is not null and status = 'paid'",
  packed: "paid_at is not null and status = 'packed'",
  shipped: "paid_at is not null and status = 'shipped'",
  delivered: "paid_at is not null and status = 'delivered'",
  cancelled: "paid_at is not null and status = 'cancelled'",
  unpaid: "paid_at is null",
};

/** Newest first. `before` is the id of the last order on the previous page. */
export async function listOrders(view: View, search: string, before: number | null) {
  const rows = await query<Order>(
    `select id, receipt, razorpay_order, razorpay_payment, status, items, delivery, total, customer, test, tracking, note, paid_by, created_at::text, paid_at::text, removed_at::text
     from orders
     where ${view === "removed" ? "removed_at is not null" : `removed_at is null and ${WHERE[view]}`}
       and ($1::text = '' or position(lower($1::text) in lower(concat_ws(' ', receipt, razorpay_payment, tracking, customer->>'name', customer->>'phone', customer->>'email', customer->>'city'))) > 0)
       and ($2::int is null or id < $2::int)
     order by id desc limit ${PAGE + 1}`,
    [search, before],
  );
  return { orders: rows.slice(0, PAGE), more: rows.length > PAGE };
}

/** Test payments only count while the site itself still runs on test keys. Orders the owner added always count. */
export async function summary() {
  const [row] = await query<{ to_pack: number; to_ship: number; on_way: number; orders: number; sales: number }>(
    `select (count(*) filter (where status = 'paid'))::int as to_pack,
            (count(*) filter (where status = 'packed'))::int as to_ship,
            (count(*) filter (where status = 'shipped'))::int as on_way,
            (count(*) filter (where status <> 'cancelled' and this_month))::int as orders,
            (coalesce(sum(total) filter (where status <> 'cancelled' and this_month), 0))::int as sales
     from (select status, total, (paid_at at time zone 'Asia/Kolkata') >= date_trunc('month', now() at time zone 'Asia/Kolkata') as this_month
           from orders where paid_at is not null and removed_at is null and (test = $1::boolean or paid_by <> '')) o`,
    [isTest()],
  );
  return row;
}

export async function updateOrder(id: number, status: Exclude<Status, "unpaid">, tracking: string, note: string) {
  await query("update orders set status = $2, tracking = $3, note = $4 where id = $1::int and paid_at is not null", [id, status, tracking, note]);
}

/** Removed orders stay in the database, under "Removed", and can be put back. */
export async function setRemoved(id: number, removed: boolean) {
  await query("update orders set removed_at = case when $2::boolean then now() end where id = $1::int", [id, removed]);
}

/** Asks Razorpay whether an unfinished order was paid after all. */
export async function recheck(id: number) {
  const [order] = await query<{ razorpay_order: string | null }>("select razorpay_order from orders where id = $1::int", [id]);
  if (!order?.razorpay_order) return false;
  const payment = await capturedPayment(order.razorpay_order);
  if (payment) await markPaid(order.razorpay_order, payment);
  return Boolean(payment);
}
