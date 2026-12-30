"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { onPhone } from "../phone";
import { placeOf } from "../place";
import { useSite } from "../SiteContext";
import styles from "./process.module.css";

/** Shown instead of the 3D scene where WebGL isn't available. */
const STILLS = [["/img/real/bunch.webp", 1000, 690], ["/img/real/raw-0.webp", 500, 195], ["/img/real/pile.webp", 1300, 587]] as const;

/** From the banana to the pack in one 3D scene that stays on screen while the steps scroll past it. */
export default function Process() {
  const { steps, flavours } = useSite();
  const root = useRef<HTMLElement>(null);
  const holder = useRef<HTMLDivElement>(null);
  const [flat, setFlat] = useState(false);
  const front = flavours[0].image;

  useEffect(() => {
    const el = root.current!;
    // A new canvas every time: a used one keeps the settings of the old scene, and going back to this page starts a new scene
    const view = document.createElement("canvas");
    holder.current!.append(view);
    const items = [...el.querySelectorAll("li")], still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let scene: Awaited<ReturnType<typeof import("./processScene").createProcess>> | undefined, gone = false, now = NaN;

    const layers = [...el.querySelectorAll<HTMLElement>("[data-layer]")];
    // Writing a value that is already there still restyles the section
    const put = (to: HTMLElement, name: string, value: number) => { const v = value.toFixed(3); if (to.style.getPropertyValue(name) !== v) to.style.setProperty(name, v); };

    const measure = () => {
      const w = view.clientWidth, h = view.clientHeight;
      if (!w || !h) return;
      // Beside the text, or under it on a phone
      if (matchMedia("(max-width: 900px)").matches) scene?.resize(w, h, 0.5, 0.66, 0.86, 0.56);
      else scene?.resize(w, h, 0.72, 0.53, 0.42, 0.8);
    };
    const tick = (time: number, delta: number) => {
      const r = placeOf(el), h = r.view;
      if (r.bottom < 0 || r.top > h) { now = NaN; return; }
      // 0 when the first step is in the middle of the screen, 1 for the second, and so on
      const s = ((h / 2 - r.top) / r.height) * items.length - 0.5;
      now = still ? Math.min(items.length - 1, Math.max(0, Math.round(s))) : Number.isNaN(now) ? s : now + (s - now) * (1 - Math.exp(-delta / 90));
      items.forEach((li, i) => {
        const shown = (n: number) => (n === 0 ? 1 : Math.min(1, Math.max(0, (now - n + 0.62) / 0.3)));
        put(el, `--s${i}`, shown(i));
        // A colour that is fully covered, or not there yet, isn't painted at all
        const seen = shown(i) > 0 && (i === items.length - 1 || shown(i + 1) < 1) ? "visible" : "hidden";
        if (layers[i].style.visibility !== seen) layers[i].style.visibility = seen;
        // On a phone: in once the words have reached their place, out before the next ones
        const off = now - i;
        put(li, "--near", Math.min(1, Math.max(0, off < 0 && i ? (off + 0.29) / 0.1 : (0.44 - off) / 0.14)));
      });
      scene?.draw(Math.min(3.4, now), still ? 0 : time);
    };

    // The scene is only downloaded when the reader gets close
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      import("./processScene").then((m) => m.createProcess(view, front, onPhone())).then((made) => {
        if (gone) return made.dispose();
        scene = made;
        measure();
        view.dataset.ready = "true";
      }).catch((error) => { console.warn(error); if (!gone) setFlat(true); });
    }, { rootMargin: "150% 0px" });
    near.observe(el);
    const size = new ResizeObserver(measure);
    size.observe(view);
    gsap.ticker.add(tick);
    return () => { gone = true; near.disconnect(); size.disconnect(); gsap.ticker.remove(tick); scene?.dispose(); view.remove(); };
  }, [front]);

  return (
    <section ref={root} id="process" className={styles.process} style={{ "--count": steps.length } as React.CSSProperties}>
      <h2 className={styles.hidden}>From farm to pack</h2>
      <div className={styles.stage} aria-hidden="true">
        {steps.map((s, i) => <i key={s.title} data-layer style={{ opacity: `var(--s${i}, ${i ? 0 : 1})` }} />)}
        <div ref={holder} />
        {flat && [...STILLS, [front, 836, 1280] as const].map(([src, w, h], i) => (
          <Image key={src} src={src} alt="" width={w} height={h} sizes="(max-width: 900px) 80vw, 40vw" style={{ opacity: `calc(var(--s${i}, 0) - var(--s${i + 1}, 0))` }} />
        ))}
      </div>
      <ol>
        {steps.map((s) => <li key={s.title}><div><h3>{s.title}</h3><p>{s.text}</p></div></li>)}
      </ol>
    </section>
  );
}
