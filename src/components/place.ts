import gsap from "gsap";

// Asking the browser where something is makes it lay the page out again. With a dozen moving sections that happened
// many times per frame, which phones can't keep up with. Here everything is measured once and only the scroll is read, once per frame.
let known = new WeakMap<Element, { top: number; height: number }>();
let frame = -1, scroll = 0, view = 0, watching = false;

/** Call this after the scroll position was changed inside a frame. */
export function noteScroll() {
  frame = gsap.ticker.frame;
  scroll = window.scrollY;
  view = window.innerHeight;
}

/** Top and height on the screen, for things that aren't sticky and don't move by themselves. */
export function placeOf(el: Element) {
  if (!watching) {
    watching = true;
    const forget = () => { known = new WeakMap(); };
    new ResizeObserver(forget).observe(document.body);
    window.addEventListener("resize", forget);
  }
  if (gsap.ticker.frame !== frame) noteScroll();
  let at = known.get(el);
  if (!at) {
    const r = el.getBoundingClientRect();
    at = { top: r.top + window.scrollY, height: r.height };
    // Nothing to remember while its page is hidden
    if (r.height) known.set(el, at);
  }
  return { top: at.top - scroll, bottom: at.top - scroll + at.height, height: at.height, view };
}
