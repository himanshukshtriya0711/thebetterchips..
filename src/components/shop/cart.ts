import { useMemo, useSyncExternalStore } from "react";
import { useSite } from "@/components/SiteContext";
import { type Cart, checkCart, countOf, MAX_PACKS } from "@/shop";
import { playRustle } from "./rustle";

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
export function useCart() {
  const { flavours } = useSite(), stored = useSyncExternalStore<Cart | null>(subscribe, read, () => null);
  // A flavour that was taken off the site leaves the cart too
  return useMemo<Cart | null>(() => stored && Object.fromEntries(Object.entries(stored).filter(([slug]) => flavours.some((f) => f.slug === slug))), [stored, flavours]);
}
/** Call from a click. Adding a pack rustles. */
export function setPacks(cart: Cart, slug: string, packs: number) {
  const { [slug]: before = 0, ...others } = cart;
  const room = MAX_PACKS - countOf(others);
  const n = Math.min(packs, room);
  if (n > before) playRustle();
  if (n !== before) save(n > 0 ? { ...others, [slug]: n } : others);
}
export const clearCart = () => save({});
