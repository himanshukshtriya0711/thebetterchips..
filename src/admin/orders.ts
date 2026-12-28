import type { Customer } from "@/shop";

export const STATUSES = { paid: "To pack", packed: "Packed", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled" } as const;
export type Status = keyof typeof STATUSES | "unpaid";
export const VIEWS = { all: "All", ...STATUSES, unpaid: "Not paid", removed: "Removed" } as const;
export const PAID_BY = ["UPI", "Cash", "Bank transfer", "Cash on delivery"] as const;
export type View = keyof typeof VIEWS;

export type Order = {
  id: number;
  receipt: string;
  razorpay_order: string | null;
  razorpay_payment: string | null;
  status: Status;
  items: { slug: string; name: string; packs: number; price: number }[];
  delivery: number;
  total: number;
  customer: Customer;
  test: boolean;
  tracking: string;
  note: string;
  /** Only for orders the owner added. */
  paid_by: string;
  created_at: string;
  paid_at: string | null;
  removed_at: string | null;
};
