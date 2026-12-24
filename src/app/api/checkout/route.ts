import { randomBytes } from "node:crypto";
import { billFor, checkCart, checkCustomer, describe, TRIAL } from "@/shop";

/** Creates a Razorpay order. The customer's details travel in its notes, so every order can be read in the Razorpay dashboard. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const { customer, errors } = checkCustomer(body?.customer);
  const cart = checkCart(body?.cart);
  if (!cart || Object.keys(errors).length) return Response.json({ error: "invalid", errors }, { status: 400 });

  const bill = billFor(cart);
  const key = process.env.RAZORPAY_KEY_ID, secret = process.env.RAZORPAY_KEY_SECRET;
  // Made-up prices must never reach a live account
  if (!bill || !key || !secret || (TRIAL && !key.startsWith("rzp_test_"))) return Response.json({ error: "unavailable" }, { status: 503 });

  const receipt = `TBC-${Date.now().toString(36)}${randomBytes(2).toString("hex")}`.toUpperCase();
  try {
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Basic ${Buffer.from(`${key}:${secret}`).toString("base64")}` },
      body: JSON.stringify({
        amount: Math.round(bill.total * 100),
        currency: "INR",
        receipt,
        notes: { items: describe(cart), ...customer },
      }),
      signal: AbortSignal.timeout(15000),
    });
    const order = await res.json();
    if (!res.ok) throw new Error(`Razorpay ${res.status}: ${order?.error?.description}`);
    return Response.json({ key, orderId: order.id, amount: order.amount, receipt });
  } catch (error) {
    console.error("Could not create the order.", error);
    return Response.json({ error: "gateway" }, { status: 502 });
  }
}
