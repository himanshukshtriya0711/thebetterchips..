import { Suspense } from "react";
import Link from "next/link";
import styles from "@/admin/admin.module.css";
import AddOrder from "@/admin/AddOrder";
import OrderCard from "@/admin/OrderCard";
import { type View, VIEWS } from "@/admin/orders";
import Skeleton from "@/admin/Skeleton";
import { requireAdmin } from "@/server/auth";
import { listOrders, summary } from "@/server/orders";
import { razorpayKey } from "@/server/razorpay";
import { getSite } from "@/server/site";
import { rupees } from "@/shop";

type Props = PageProps<"/admin">;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

async function Orders({ searchParams }: Pick<Props, "searchParams">) {
  await requireAdmin();
  const params = await searchParams;
  const view = (one(params.view) in VIEWS ? one(params.view) : "all") as View;
  const search = one(params.q).trim().slice(0, 80);
  const before = Number.parseInt(one(params.before), 10);
  const [site, { orders, more }, now] = await Promise.all([getSite(), listOrders(view, search, before > 0 && before < 2 ** 31 ? before : null), summary()]);
  const link = (next: Record<string, string>) => `/admin?${new URLSearchParams(Object.entries({ view, q: search, ...next }).filter(([, v]) => v))}`;

  return (
    <>
      {!razorpayKey().startsWith("rzp_live_") && (
        <p className={styles.notice}>{razorpayKey() ? "Razorpay is in test mode. No real money is taken." : "Razorpay keys aren’t set yet, so customers can’t pay online."}</p>
      )}
      <dl className={styles.numbers}>
        <div><dt>To pack</dt><dd>{now.to_pack}</dd></div>
        <div><dt>To ship</dt><dd>{now.to_ship}</dd></div>
        <div><dt>On the way</dt><dd>{now.on_way}</dd></div>
        <div><dt>This month, {now.orders} {now.orders === 1 ? "order" : "orders"}</dt><dd>{rupees(now.sales)}</dd></div>
      </dl>
      <AddOrder flavours={site.flavours.map(({ slug, name, price }) => ({ slug, name, price }))} delivery={site.shop.delivery} />
      <div className={styles.filters}>
        <nav aria-label="Order status">
          {Object.entries(VIEWS).map(([key, label]) => <Link key={key} prefetch={false} href={link({ view: key })} aria-current={key === view ? "page" : undefined}>{label}</Link>)}
        </nav>
        <form action="/admin">
          <input type="hidden" name="view" value={view} />
          <input key={search} type="search" name="q" defaultValue={search} aria-label="Search orders" placeholder="Name, phone, city or order number" />
          <button>Search</button>
        </form>
      </div>
      {orders.length ? orders.map((o) => <OrderCard key={o.id} order={o} />) : (
        <p className={styles.none}>{search ? `No orders match “${search}” here.` : view === "all" ? "No orders yet. They show up here as soon as someone pays." : "Nothing here right now."}</p>
      )}
      <p className={styles.pages}>
        {before > 0 && <Link prefetch={false} href={link({})}>Newest orders</Link>}
        {more && <Link prefetch={false} href={link({ before: `${orders.at(-1)!.id}` })}>Older orders</Link>}
      </p>
    </>
  );
}

export default function OrdersPage({ searchParams }: Props) {
  return (
    <>
      <h1>Orders</h1>
      <Suspense fallback={<Skeleton of="orders" />}><Orders searchParams={searchParams} /></Suspense>
    </>
  );
}
