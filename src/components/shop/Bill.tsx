import { useSite } from "@/components/SiteContext";
import { billFor, type Cart, linesOf, priceOf, rupees, trialFor } from "@/shop";
import styles from "./shop.module.css";

export default function Bill({ cart }: { cart: Cart }) {
  const site = useSite(), bill = billFor(site, cart);
  return (
    <>
      <dl className={styles.bill}>
        {linesOf(site, cart).map(({ flavour, packs }) => {
          const price = priceOf(flavour);
          return <div key={flavour.slug}><dt>{flavour.name} × {packs}</dt><dd>{price !== null && rupees(price * packs)}</dd></div>;
        })}
        {bill && <div><dt>Delivery</dt><dd>{bill.delivery ? rupees(bill.delivery) : "Free"}</dd></div>}
        {bill && <div className={styles.total}><dt>Total</dt><dd>{rupees(bill.total)}</dd></div>}
      </dl>
      {!bill && <p className={styles.note}>We’ll confirm the price and delivery charge when you order.</p>}
      {trialFor(site) && <p className={styles.trial}>Test prices, not the real ones</p>}
    </>
  );
}
