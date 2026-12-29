import { hasDb } from "@/server/db";
import { slowDown, smallJson, tooMany } from "@/server/limit";
import { addOrder, newReceipt } from "@/server/orders";
import { isTest, razorpay, razorpayKey } from "@/server/razorpay";
import { getSite } from "@/server/site";
import { billFor, checkCart, checkCustomer, describe, goneFrom, linesOf, priceOf, trialFor } from "@/shop";

/** Creates a Razorpay order and saves it. The customer's details also travel in its notes, so it can be read in the Razorpay dashboard. */
export async function POST(request: Request) {
  if (await tooMany("checkout", 30, 10)) return slowDown(10);
  const body = await smallJson(request);
  const { customer, errors } = checkCustomer(body?.customer);
  const cart = checkCart(body?.cart);
  if (!cart || Object.keys(errors).length) return Response.json({ error: "invalid", errors }, { status: 400 });

  try {
    const site = await getSite();
    const bill = billFor(site, cart), key = razorpayKey();
    // Made-up prices must never reach a live account, and an order we can't save must not be paid for
    if (!bill || !key || !process.env.RAZORPAY_KEY_SECRET || !hasDb() || (trialFor(site) && !isTest())) return Response.json({ error: "unavailable" }, { status: 503 });
    // The customer pays what they saw, or is asked to look again
    if (body.total !== bill.total || goneFrom(site, cart).length || linesOf(site, cart).length !== Object.keys(cart).length) return Response.json({ error: "changed" }, { status: 409 });

    const receipt = newReceipt();
    const order = await razorpay("orders", {
      amount: Math.round(bill.total * 100),
      currency: "INR",
      receipt,
      // Razorpay allows 256 characters per note
      notes: { items: describe(site, cart).slice(0, 250), ...customer },
    });
    await addOrder({
      receipt,
      razorpayOrder: order.id,
      items: linesOf(site, cart).map(({ flavour, packs }) => ({ slug: flavour.slug, name: flavour.name, packs, price: priceOf(flavour)! })),
      delivery: bill.delivery,
      total: bill.total,
      customer,
      test: isTest(),
    });
    return Response.json({ key, orderId: order.id, amount: order.amount, receipt });
  } catch (error) {
    console.error("Could not create the order.", error);
    return Response.json({ error: "gateway" }, { status: 502 });
  }
}
