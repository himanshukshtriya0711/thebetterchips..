"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { type Draw, createChips, type Turn } from "./chipModel";
import { fit, whenCalm } from "../phone";
import { placeOf } from "../place";
import { play } from "../sound";
import { crunch } from "./crunch";
import { clamp01, ramp, smooth, SNAP } from "./timing";
import styles from "./hero.module.css";

const CHIPS = 15, CRUMBS = 16;
const GOLDEN = 2.39996, NONE: Turn = [0, 0, 0];
/** The same "random" number for the same chip every time. */
const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

interface Chip { angle: number; speed: number; out: number; high: number; long: number; wide: number; curl: number; twist: number; seed: number; row: number; spin: Turn; from: Turn; born: number; snap?: { at: number; x: number; y: number; z: number; turn: Turn; side: number } }

const makeChip = (i: number): Chip => ({
  angle: i * GOLDEN,
  speed: 0.2 + rnd(i, 1) * 0.12,
  out: 0.84 + rnd(i, 2) * 0.32,
  high: rnd(i, 3) - 0.5,
  long: i % 4 === 3 ? 0.13 + rnd(i, 4) * 0.06 : 0.27 + rnd(i, 4) * 0.17,
  wide: 0.062 + rnd(i, 5) * 0.03,
  curl: (0.5 + rnd(i, 6) * 1.1) * (i % 2 ? 1 : -1),
  twist: (0.6 + rnd(i, 7) * 2) * (rnd(i, 8) > 0.5 ? 1 : -1),
  seed: rnd(i, 9) * 40,
  row: i % 3,
  spin: [0.25 + rnd(i, 10) * 0.45, 0.35 + rnd(i, 11) * 0.5, (rnd(i, 12) - 0.5) * 0.5],
  from: [rnd(i, 13) * 6, rnd(i, 14) * 6, rnd(i, 15) * 6],
  born: 0,
});

/** Long chips circling the packs. "tbc:snap" picks one, brings it up close and breaks it; a tap on a chip does the same. */
export default function ChipRing() {
  const behind = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const far = behind.current!, near = front.current!, intro = near.parentElement!, packs = intro.querySelector<HTMLElement>("[data-packs]")!, hero = intro.closest("section")!;
    const chips = Array.from({ length: CHIPS }, (_, i) => makeChip(i));
    let views: NonNullable<Awaited<ReturnType<typeof createChips>>>[] = [];
    let dead = false, opened = false, openAt = 0, clock = 0, h = 1, hubX = 0, hubY = 0, reachX = 1, reachZ = 1, count = 0;
    const places = chips.map(() => ({ x: 0, y: 0, z: 0, turn: NONE }));

    const measure = () => {
      h = packs.offsetHeight;
      hubX = packs.offsetLeft + packs.offsetWidth / 2;
      hubY = packs.offsetTop + h / 2;
      reachX = Math.max(packs.offsetWidth / 2 + h * 0.2, h * 0.72);
      reachZ = Math.min(reachX, h * 0.8) * 0.62;
      for (const v of views) v.resize(intro.clientWidth, intro.clientHeight, hubX, hubY);
    };

    // They burst out once the curtain is open and they are ready, whichever comes last
    const begin = () => { if (!opened || !views.length) return; openAt = clock + 0.35; for (const c of chips) c.born = openAt; };
    (async () => {
      await whenCalm(500);
      const skin = Object.assign(new Image(), { src: fit("/img/real/chip-strips.webp", 640) });
      await skin.decode();
      if (dead) return;
      const made = [await createChips(far, skin), await createChips(near, skin)];
      if (dead || !made[0] || !made[1]) return;
      views = [made[0], made[1]];
      measure();
      begin();
    })().catch(console.error);

    const whole = (c: Chip) => !c.snap && c.long > 0.2 && clock - c.born > 0.5;
    const nearest = () => chips.reduce((best, c, i) => (whole(c) && (best < 0 || places[i].z > places[best].z) ? i : best), -1);
    const snap = (e: Event) => {
      if (!views.length || !openAt) return;
      const picked = (e as CustomEvent<number | undefined>).detail, i = picked ?? nearest();
      if (i < 0) return;
      const side = count++ % 2 ? 1 : -1;
      chips[i].snap = { at: clock, ...places[i], side };
    };
    const tap = (e: MouseEvent) => {
      if ((e.target as Element).closest("a, button")) return;
      const r = intro.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      let hit = -1;
      chips.forEach((c, i) => { if (places[i].z > 0 && whole(c) && Math.hypot(places[i].x - x, places[i].y - y) < Math.max(26, c.long * h * 0.36) && (hit < 0 || places[i].z > places[hit].z)) hit = i; });
      if (hit >= 0) window.dispatchEvent(new CustomEvent("tbc:snap", { detail: hit }));
    };
    const start = () => { opened = true; begin(); };

    const draw = (view: number, d: Partial<Draw> & Pick<Draw, "x" | "y" | "z" | "long" | "wide" | "curl" | "twist" | "turn" | "seed" | "row">) =>
      views[view].draw({ part: 0, tear: NONE, dx: 0, dy: 0, dz: 0, ...d });

    const broken = (c: Chip, i: number) => {
      const s = c.snap!, t = clock - s.at, up = smooth(clamp01(t / (SNAP * 0.72))), bend = ramp(t, SNAP * 0.6, SNAP), after = t - SNAP;
      if (after > 1.5) { c.snap = undefined; c.born = clock; c.angle += 2; return; }
      const mix = (a: number, b: number) => a + (b - a) * up;
      // Breaks just in front of the packs, lying across the view
      const x = mix(s.x, hubX + s.side * h * 0.2), y = mix(s.y, hubY - h * 0.06), z = mix(s.z, h * 0.62), long = mix(c.long, 0.62) * h;
      const near = (a: number, b: number) => a + (Math.atan2(Math.sin(b - a), Math.cos(b - a))) * up;
      const turn: Turn = [near(s.turn[0], 0.12 * s.side), near(s.turn[1], 0.55), near(s.turn[2], -0.3 * s.side)];
      const shape = { long, wide: mix(c.wide, 0.078), twist: mix(c.twist, 0.5 * s.side), seed: c.seed, row: c.row, turn, x, y, z };
      const curl = mix(c.curl, 0.35) + bend * bend * 1.15;
      if (after < 0) { draw(1, { ...shape, curl }); return; }
      // The bend springs back as the halves jump apart
      const eased = 0.35 + 1.15 * Math.exp(-after * 26), kick = 1 - Math.exp(-after * 9);
      for (const part of [-1, 1] as const) {
        draw(1, {
          ...shape, curl: eased, part,
          tear: [part * -(0.35 * kick + after * 1.3), after * (part > 0 ? 3.4 : -2.6), part * (0.3 * kick + after * 2.1)],
          dx: part * h * (0.1 * kick + 0.34 * after), dy: h * (-0.62 * after + 2.1 * after * after), dz: h * 0.12 * after,
        });
      }
      for (let k = 0; k < CRUMBS; k++) {
        const a = rnd(k, i + 20) * Math.PI * 2, fast = 0.25 + rnd(k, i + 21) * 0.95, size = 0.012 + rnd(k, i + 22) ** 3 * 0.05;
        const run = (1 - Math.exp(-after * 3.2)) / 3.2;
        draw(1, {
          x, y, z, long: h * size, wide: 0.24 + rnd(k, 23) * 0.12, curl: 0.6, twist: 0.8, seed: k * 3, row: k % 3,
          turn: [after * 9 * (rnd(k, 24) - 0.5) + k, after * 11 * (rnd(k, 25) - 0.5) + k * 2, k],
          dx: Math.cos(a) * fast * run * h * 1.5, dy: h * (Math.sin(a) * fast * run - 0.28 * after + 1.7 * after * after), dz: h * 0.3 * (rnd(k, 26) - 0.4) * after,
        });
      }
    };

    const tick = (_: number, delta: number) => {
      clock += Math.min(delta, 100) / 1000;
      if (!views.length || !openAt || intro.style.visibility === "hidden" || placeOf(hero).bottom < 0) return;
      for (const v of views) v.clear();
      chips.forEach((c, i) => {
        if (c.snap) return broken(c, i);
        const age = clock - c.born;
        if (age < 0) return;
        // Bursts out from behind the packs, then circles
        const grow = 1 - Math.pow(1 - clamp01(age / 1.5), 4), t = clock - openAt, a = c.angle - t * c.speed;
        const at = places[i], sin = Math.sin(a), out = c.out * grow;
        at.x = hubX + Math.cos(a) * reachX * out;
        // The ring leans towards us: low in front, high at the back
        at.y = hubY + h * (0.23 * sin * grow + c.high * 0.62 * out + 0.02 * Math.sin(t * 1.1 + c.seed));
        at.z = sin * reachZ * c.out;
        at.turn = [c.from[0] + t * c.spin[0], c.from[1] + t * c.spin[1], c.from[2] + t * c.spin[2]];
        draw(at.z > 0 ? 1 : 0, { ...c, ...at, long: c.long * h * clamp01(age / 0.5) });
      });
    };

    const observer = new ResizeObserver(measure);
    observer.observe(packs);
    observer.observe(intro);
    const lost = () => { views = []; };
    far.addEventListener("webglcontextlost", lost);
    near.addEventListener("webglcontextlost", lost);
    window.addEventListener("tbc:open", start);
    window.addEventListener("tbc:snap", snap);
    intro.addEventListener("click", tap);
    gsap.ticker.add(tick);
    return () => {
      dead = true;
      views = [];
      observer.disconnect();
      far.removeEventListener("webglcontextlost", lost);
      near.removeEventListener("webglcontextlost", lost);
      window.removeEventListener("tbc:open", start);
      window.removeEventListener("tbc:snap", snap);
      intro.removeEventListener("click", tap);
      gsap.ticker.remove(tick);
    };
  }, []);

  return (
    <>
      <canvas ref={behind} className={styles.ring} aria-hidden="true" />
      <canvas ref={front} className={styles.ring} data-near="true" aria-hidden="true" />
    </>
  );
}

export function SnapButton({ text }: { text: string }) {
  const [snapped, setSnapped] = useState(0);
  useEffect(() => {
    const heard = () => { play(crunch, SNAP); window.setTimeout(() => setSnapped((n) => n + 1), SNAP * 1000); };
    window.addEventListener("tbc:snap", heard);
    return () => window.removeEventListener("tbc:snap", heard);
  }, []);
  return (
    <div className={styles.snap}>
      <button type="button" onClick={() => window.dispatchEvent(new CustomEvent("tbc:snap"))}>{snapped ? "Snap another" : text}</button>
      <p aria-live="polite">{snapped > 0 && `${snapped} ${snapped === 1 ? "chip" : "chips"} snapped`}</p>
    </div>
  );
}
