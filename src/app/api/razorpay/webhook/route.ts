import { markPaid } from "@/server/orders";
import { signedBy } from "@/server/razorpay";

/** Razorpay calls this when a payment goes through, also when the customer closed the page too early to tell us. */
export async function POST(request: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return new Response("Not set up", { status: 503 });
  if (Number(request.headers.get("content-length")) > 500_000) return new Response("Too large", { status: 413 });
  const text = await request.text();
  if (!signedBy(secret, text, request.headers.get("x-razorpay-signature") ?? "")) return new Response("Wrong signature", { status: 400 });

  let event;
  try { event = JSON.parse(text); } catch { return new Response("Not JSON", { status: 400 }); }
  const payment = event?.payload?.payment?.entity;
  // If saving fails this answers 500, and Razorpay tries again later
  if ((event?.event === "order.paid" || event.event === "payment.captured") && payment?.order_id) await markPaid(payment.order_id, payment.id);
  return new Response("OK");
}
