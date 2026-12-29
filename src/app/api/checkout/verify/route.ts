import { slowDown, smallJson, tooMany } from "@/server/limit";
import { markPaid } from "@/server/orders";
import { signedBy } from "@/server/razorpay";

/** Only Razorpay and this server know the secret, so a matching signature proves the payment belongs to the order. */
export async function POST(request: Request) {
  if (await tooMany("verify", 30, 10)) return slowDown(10);
  const body = await smallJson(request);
  const { razorpay_order_id: order, razorpay_payment_id: payment, razorpay_signature: signature } = body ?? {};
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return Response.json({ paid: false }, { status: 503 });
  if (![order, payment, signature].every((v) => typeof v === "string" && v)) return Response.json({ paid: false }, { status: 400 });
  if (!signedBy(secret, `${order}|${payment}`, signature)) return Response.json({ paid: false }, { status: 400 });
  // The payment is real even if saving fails here. The webhook, or "Check with Razorpay" in the admin panel, saves it later.
  await markPaid(order, payment).catch((error) => console.error("Could not save the payment.", order, payment, error));
  return Response.json({ paid: true });
}
