import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

export const razorpayKey = () => process.env.RAZORPAY_KEY_ID ?? "";
export const isTest = () => !razorpayKey().startsWith("rzp_live_");

export async function razorpay(path: string, body?: unknown) {
  const res = await fetch(`https://api.razorpay.com/v1/${path}`, {
    method: body ? "POST" : "GET",
    headers: { "content-type": "application/json", authorization: `Basic ${Buffer.from(`${razorpayKey()}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64")}` },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15000),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Razorpay ${res.status}: ${data?.error?.description}`);
  return data;
}

/** True when `signature` was made from `text` by someone who knows `secret`. */
export function signedBy(secret: string, text: string, signature: string) {
  const expected = Buffer.from(createHmac("sha256", secret).update(text).digest("hex"));
  const given = Buffer.from(signature);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** The id of the payment that settled an order, if there is one. */
export async function capturedPayment(order: string): Promise<string | undefined> {
  const { items } = (await razorpay(`orders/${encodeURIComponent(order)}/payments`)) as { items: { id: string; status: string }[] };
  return items.find((p) => p.status === "captured")?.id;
}
