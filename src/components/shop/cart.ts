import { useSyncExternalStore } from "react";
import { type Cart, checkCart, countOf, MAX_PACKS, type Slug } from "@/shop";

const KEY = "tbc-cart";
const EMPTY: Cart = {};
const listeners = new Set<() => void>();
let blocked = ""; // used when the browser blocks storage
let seen = { text: "", cart: EMPTY };

const read = (): Cart => {
  let text = blocked;
  try { text = localStorage.getItem(KEY) ?? ""; } catch { /* storage blocked */ }
  if (text !== seen.text) {
    let cart: Cart | null = null;
    try { cart = checkCart(JSON.parse(text)); } catch { /* not a cart */ }
    seen = { text, cart: cart ?? EMPTY };
  }
  return seen.cart;
};
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  window.addEventListener("storage", fn);
  return () => { listeners.delete(fn); window.removeEventListener("storage", fn); };
};
const save = (cart: Cart) => {
  blocked = JSON.stringify(cart);
  try { localStorage.setItem(KEY, blocked); } catch { /* storage blocked */ }
  listeners.forEach((fn) => fn());
};

/** The cart, kept on this device. Null until the browser has read it. */
export const useCart = () => useSyncExternalStore<Cart | null>(subscribe, read, () => null);
export function setPacks(slug: Slug, packs: number) {
  const { [slug]: before = 0, ...others } = read();
  const room = MAX_PACKS - countOf(others);
  const n = Math.min(packs, room);
  if (n !== before) save(n > 0 ? { ...others, [slug]: n } : others);
}
export const clearCart = () => save({});
