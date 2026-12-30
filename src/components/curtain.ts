// Whether the loading curtain has opened. Next.js keeps a page you leave and shows it again when you go back: its effects
// start anew, but the curtain is already gone and won't open a second time. So "has it opened?" must be asked, not only waited for.
let open = false;
const waiting = new Set<() => void>();

export function setCurtain(isOpen: boolean) {
  open = isOpen;
  if (!open) return;
  const all = [...waiting];
  waiting.clear();
  all.forEach((fn) => fn());
}
export const isOpen = () => open;

/** Runs `fn` when the curtain opens, or right away when it already has. Returns how to call it off. */
export function onOpen(fn: () => void) {
  if (open) fn();
  else waiting.add(fn);
  return () => { waiting.delete(fn); };
}
