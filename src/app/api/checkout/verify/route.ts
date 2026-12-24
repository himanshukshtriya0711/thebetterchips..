import { createHmac, timingSafeEqual } from "node:crypto";

/** Only Razorpay and this server know the secret, so a matching signature proves the payment belongs to the order. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const { razorpay_order_id: order, razorpay_payment_id: payment, razorpay_signature: signature } = body ?? {};
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return Response.json({ paid: false }, { status: 503 });
  if (![order, payment, signature].every((v) => typeof v === "string" && v)) return Response.json({ paid: false }, { status: 400 });
  const expected = Buffer.from(createHmac("sha256", secret).update(`${order}|${payment}`).digest("hex"));
  const given = Buffer.from(signature);
  const paid = given.length === expected.length && timingSafeEqual(given, expected);
  return Response.json({ paid }, { status: paid ? 200 : 400 });
}
