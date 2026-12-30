"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import type { Flavour, Theme } from "@/content";
import { isOpen, onOpen } from "../curtain";
import { onPhone, whenCalm } from "../phone";
import { placeOf } from "../place";
import { useSite } from "../SiteContext";
import { createPack, DROPS } from "./packModel";
import { SNAP } from "./timing";
import styles from "./hero.module.css";

/** Canvas size against pack height; .turn canvas in the CSS uses the same number. */
const ROOM = 1.36;
const RATIO = 836 / 1280;
/** Size of the opening under the cursor, in pack heights. */
const REACH = 0.15;

const SPICE: Record<Theme, readonly [number, number, number]> = { plum: [1, 0.8, 0.72], ocean: [1, 1, 0.95], amdavadi: [1, 1, 1], peri: [1, 0.7, 0.62], rajwadi: [0.98, 0.9, 0.7] };

/** One pack. It turns to face the cursor; with the cursor (or a finger) on it, it faces front and shows the chips inside. Left alone it sways. */
function PackTurn({ flavour, place }: { flavour: Flavour; place: number }) {
  const slot = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = slot.current!, view = canvas.current!, photo = el.querySelector("img")!;
    const intro = el.closest<HTMLElement>("[data-packs]")!.parentElement!, hero = el.closest("section")!;
    let model: Awaited<ReturnType<typeof createPack>> = null;
    let dead = false, open = false, aimed = false, inside = false, width = 0, closing = 0, opening = 0;
    const aim = { x: 0, y: 0 };
    // Starts turned away and swings round when the curtain opens
    const spot = { x: 0, y: 0 }, drops = new Float32Array(DROPS * 3);
    const now = { x: -1.25, y: 0.1 }, speed = { x: 0, y: 0 };

    const size = () => model?.resize(el.clientHeight * ROOM);
    // Asked for now: later the curtain would already be open
    const calm = whenCalm(2500);
    whenCalm(900 + Math.abs(place) * 300).then(() => (dead ? null : createPack(view, onPhone() ? photo.currentSrc || flavour.image : flavour.image, "/img/pack-inside.webp", ROOM, SPICE[flavour.theme], () => !dead, calm))).then((made) => {
      if (dead) return;
      model = made;
      size();
      if (made) el.dataset.solid = "true";
    }).catch(console.error);
    // If the graphics card gives up, the plain photo takes over
    const lost = () => { model = null; el.dataset.solid = "false"; };

    const point = (e: PointerEvent) => {
      const mouse = e.pointerType === "mouse";
      if (!mouse && !el.contains(e.target as Node)) return;
      // Packs overlap: only the one on top opens
      const over = (e.target as Element).closest?.("[data-pack]");
      window.clearTimeout(closing);
      const r = el.getBoundingClientRect(), reach = innerWidth * 0.5;
      // The front of the pouch is a little nearer than the photo was, so it looks a little bigger
      spot.x = ((e.clientX - r.left - r.width / 2) / r.width / 1.03 + 0.5) * RATIO;
      spot.y = (e.clientY - r.top - r.height / 2) / r.height / 1.03 + 0.5;
      // Slightly wider on the way out, so the edge does not flicker
      const slack = inside ? 10 : -4;
      inside = (!over || over === el) && e.clientX > r.left - slack && e.clientX < r.right + slack && e.clientY > r.top - slack && e.clientY < r.bottom + slack;
      el.dataset.front = `${inside}`;
      aim.x = gsap.utils.clamp(-1, 1, (e.clientX - r.left - r.width / 2) / reach);
      aim.y = gsap.utils.clamp(-1, 1, (r.top + r.height / 2 - e.clientY) / (innerHeight * 0.5));
      aimed = true;
    };
    const rest = () => { aimed = inside = false; el.dataset.front = "false"; };
    const lift = (e: PointerEvent) => { if (e.pointerType !== "mouse") closing = window.setTimeout(rest, 900); };
    // A chip breaking nearby makes the packs jump a little
    const flinch = () => window.setTimeout(() => { speed.y += 1.5; speed.x += place ? Math.sign(place) * 1.4 : 0.8; }, SNAP * 1000);
    const start = () => { opening = window.setTimeout(() => { open = true; }, Math.abs(place) * 160); };

    const tick = (time: number, delta: number) => {
      if (!open || intro.style.visibility === "hidden" || placeOf(hero).bottom < 0) return;
      const calm = inside ? 0.16 : 1;
      // The outer packs face the middle a little
      const tx = aimed ? aim.x * 0.72 * calm : Math.sin(time * 0.9 - place * 0.7) * (place ? 0.22 : 0.34) - place * 0.12;
      const ty = aimed ? aim.y * 0.34 * calm : Math.sin(time * 0.7 + 1 + place) * 0.07;
      // A soft spring, stepped finely so slow frames stay stable
      width = Math.max(0, width + ((inside ? 1.02 : -0.02) - width) * (1 - Math.exp(-Math.min(delta, 100) / (inside ? 130 : 170))));
      for (let left = Math.min(delta, 100) / 1000; left > 0; left -= 1 / 120) {
        const dt = Math.min(left, 1 / 120);
        speed.x += ((tx - now.x) * 46 - speed.x * 8.5) * dt;
        speed.y += ((ty - now.y) * 46 - speed.y * 8.5) * dt;
        now.x += speed.x * dt;
        now.y += speed.y * dt;
      }
      // The first drop sits under the cursor, each next one chases the one before it
      const closed = drops[2] < 0.004;
      for (let i = 0; i < DROPS; i++) {
        const k = i * 3, hold = closed ? 1 : 1 - Math.exp(-Math.min(delta, 100) / (i ? 55 : 28));
        const x = i ? drops[k - 3] : spot.x, y = i ? drops[k - 2] : spot.y;
        drops[k] += (x - drops[k]) * hold;
        drops[k + 1] += (y - drops[k + 1]) * hold;
        drops[k + 2] = REACH * width * (1 - i * 0.11);
      }
      el.style.setProperty("--yaw", now.x.toFixed(4));
      el.style.setProperty("--pitch", now.y.toFixed(4));
      model?.render(now.x, now.y, now.x * -0.07, drops, time);
    };

    const observer = new ResizeObserver(size);
    observer.observe(el);
    view.addEventListener("webglcontextlost", lost);
    const forget = onOpen(start);
    window.addEventListener("tbc:snap", flinch);
    window.addEventListener("pointermove", point, { passive: true });
    window.addEventListener("pointerdown", point, { passive: true });
    window.addEventListener("pointerup", lift);
    window.addEventListener("pointercancel", lift);
    document.documentElement.addEventListener("pointerleave", rest);
    gsap.ticker.add(tick);
    return () => {
      dead = true;
      window.clearTimeout(closing);
      window.clearTimeout(opening);
      observer.disconnect();
      view.removeEventListener("webglcontextlost", lost);
      forget();
      // The photo stands in until the model is made again
      el.dataset.solid = "false";
      window.removeEventListener("tbc:snap", flinch);
      window.removeEventListener("pointermove", point);
      window.removeEventListener("pointerdown", point);
      window.removeEventListener("pointerup", lift);
      window.removeEventListener("pointercancel", lift);
      document.documentElement.removeEventListener("pointerleave", rest);
      gsap.ticker.remove(tick);
      model = null;
    };
  }, [flavour, place]);

  return (
    <div ref={slot} className={styles.turn} data-pack data-out-of-stock={flavour.soldOut || undefined} style={{ "--place": place, "--layer": 10 - Math.round(Math.abs(place) * 2) } as React.CSSProperties}>
      {/* Behind the curtain at first, so the scripts that open it go before */}
      <Image src={flavour.image} alt={`${flavour.name} banana chips pack`} width={836} height={1280} sizes="(max-aspect-ratio: 1/1) 48vw, 22vw" loading="eager" fetchPriority="low" />
      <canvas ref={canvas} aria-hidden="true" />
      {flavour.soldOut && <strong className={styles.gone}>Out of stock</strong>}
      <Link href={`/products/${flavour.slug}`}>{flavour.name}</Link>
    </div>
  );
}

const MOST = 5;

/** The first five flavours, the first one in front in the middle. The outer ones slide out from behind when the curtain opens. */
export default function Packs() {
  const { flavours } = useSite();
  const trio = useRef<HTMLDivElement>(null);
  const packs = flavours.slice(0, MOST), wide = (packs.length - 1) / 2;
  // Places from the middle outwards, left before right, so the order in the admin panel is the order of importance
  const places = packs.map((_, i) => i - wide).sort((a, b) => Math.abs(a) - Math.abs(b) || a - b);
  // Back in reading order for keyboards
  const shown = packs.map((flavour, i) => ({ flavour, place: places[i] })).sort((a, b) => a.place - b.place);
  useEffect(() => {
    const el = trio.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!isOpen()) el.dataset.out = "false";
    const out = () => { el.dataset.out = "true"; };
    return onOpen(out);
  }, []);
  return (
    <div ref={trio} data-packs className={styles.trio} style={{ "--wide": 0.57 + 0.56 * (packs.length - 1) } as React.CSSProperties}>
      {shown.map(({ flavour, place }) => <PackTurn key={flavour.slug} flavour={flavour} place={place} />)}
    </div>
  );
}
