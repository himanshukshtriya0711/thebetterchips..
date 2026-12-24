"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import Lenis from "lenis";
import Image from "next/image";
import Burst from "../Burst";
import Preloader from "../Preloader";
import { createPhotoScene, floods, type PhotoScene } from "./photoScene";
import { END, ingredientTime, INGREDIENTS, OUTRO_AT, ramp, smooth, TIMING } from "./timing";
import styles from "./hero.module.css";

export default function Hero() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const outro = useRef<HTMLDivElement>(null);
  const backs = useRef<(HTMLDivElement | null)[]>([]);
  const words = useRef<(HTMLDivElement | null)[]>([]);
  const [loaded, setLoaded] = useState(0);

  useEffect(() => {
    const root = section.current!, view = stage.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let scene: PhotoScene | undefined;
    let dead = false;
    let last = -1;
    const pointer = { x: 0, y: 0 }, eased = { x: 0, y: 0 };
    const lenis = still ? undefined : new Lenis({ lerp: 0.09, anchors: { offset: 0 } });
    lenis?.stop();

    const measure = () => {
      const size = scene?.resize(view.clientWidth, view.clientHeight);
      if (size) {
        view.style.setProperty("--stage", `${size.stage}px`);
        view.style.setProperty("--pack-base", `${size.packBase}px`);
        view.style.setProperty("--bowl", `${size.bowlWidth}px`);
      }
      last = -1;
    };

    const paintText = (p: number) => {
      const wiped = floods(p), top = wiped.lastIndexOf(1);
      wiped.forEach((f, k) => {
        const el = backs.current[k]!;
        // Colours that are fully covered need no layer, and a full one needs no clipping
        el.style.display = f === 0 || k < top ? "none" : "block";
        el.style.clipPath = f === 1 ? "none" : "";
        el.style.setProperty("--wipe", `${f}`);
      });
      const out = smooth(ramp(p, 0.05, TIMING.intro * 0.58));
      intro.current!.style.opacity = `${1 - out}`;
      intro.current!.style.transform = `translateY(${-out * 12}vh)`;
      intro.current!.style.visibility = out === 1 ? "hidden" : "visible";
      const end = ramp(p, OUTRO_AT, OUTRO_AT + 0.6);
      outro.current!.style.visibility = end === 0 ? "hidden" : "visible";
      outro.current!.style.setProperty("--burst", `${smooth(ramp(end, 0, 0.6))}`);
      outro.current!.style.setProperty("--pack", `${1 - Math.pow(1 - ramp(end, 0.2, 0.9), 3)}`);
      outro.current!.style.setProperty("--say", `${smooth(ramp(end, 0.55, 1))}`);
      words.current.forEach((el, k) => {
        if (!el) return;
        const t = ingredientTime(p, k);
        const rise = smooth(ramp(t.enter, 0.4, 1));
        const split = 1 - Math.pow(1 - ramp(t.cut, 0, 0.5), 3);
        const leave = Math.pow(ramp(t.fall, 0.15, 0.75), 2);
        el.style.display = rise === 0 || leave === 1 ? "none" : "block";
        el.style.setProperty("--rise", `${1 - rise}`);
        el.style.setProperty("--split", `${split}`);
        el.style.setProperty("--leave", `${leave}`);
      });
    };

    const tick = (time: number) => {
      lenis?.raf(time * 1000);
      const h = view.clientHeight || 1;
      const p = still ? END : Math.min(END, Math.max(0, -root.getBoundingClientRect().top / h));
      if (root.getBoundingClientRect().bottom < 0) return;
      eased.x += (pointer.x - eased.x) * 0.06;
      eased.y += (pointer.y - eased.y) * 0.06;
      // Whole ingredients drift, so keep drawing until the last one is chopped
      const drifting = !still && p < TIMING.intro + TIMING.step * 4;
      if (p === last && !drifting) return;
      if (p !== last) paintText(p);
      last = p;
      scene?.render(p, still ? 0 : time, eased);
    };

    (async () => {
      try {
        const [made] = await Promise.all([
          createPhotoScene(canvas.current!, (done) => { if (!dead) setLoaded(0.1 + done * 0.8); }),
          document.fonts.ready,
        ]);
        if (dead) return;
        scene = made;
        measure();
      } catch (error) {
        // Without the photos the headline and words still work
        console.error(error);
      }
      if (!dead) setLoaded(1);
    })();

    const point = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.x = e.clientX / innerWidth - 0.5;
      pointer.y = e.clientY / innerHeight - 0.5;
    };
    window.addEventListener("pointermove", point, { passive: true });
    const opened = () => lenis?.start();
    window.addEventListener("tbc:open", opened);
    const observer = new ResizeObserver(measure);
    observer.observe(view);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      dead = true;
      window.removeEventListener("tbc:open", opened);
      window.removeEventListener("pointermove", point);
      observer.disconnect();
      gsap.ticker.remove(tick);
      lenis?.destroy();
    };
  }, []);

  return (
    <>
      <Preloader progress={loaded} onOpen={() => window.dispatchEvent(new Event("tbc:open"))} />
      <section ref={section} id="top" className={styles.hero} style={{ "--length": END + 1 } as React.CSSProperties}>
        <div ref={stage} className={styles.stage}>
          {[...INGREDIENTS.map((i) => i.back), "var(--cream)"].map((color, k) => (
            <div key={k} ref={(el) => { backs.current[k] = el; }} className={styles.back} style={{ background: color }} />
          ))}

          {INGREDIENTS.map(({ name, ink }, k) => (
            <div
              key={name}
              ref={(el) => { words.current[k] = el; }}
              className={styles.word}
              style={{ "--letters": name.length, color: ink } as React.CSSProperties}
              aria-hidden="true"
            >
              <span className={styles.left}>{name}</span>
              <span className={styles.right}>{name}</span>
            </div>
          ))}

          <div ref={intro} className={styles.intro}>
            <h1>Snack the better way</h1>
            <p>Real ingredients, no palm oil. Scroll to start chopping.</p>
          </div>

          <div ref={outro} className={styles.outro}>
            <Burst className={styles.burst} />
            <div className={styles.packSlot}>
              <Image src="/img/pack.webp" alt="Amdavadi Style banana chips pack, pepper and salt" width={836} height={1280} sizes="380px" loading="eager" />
            </div>
            <p className={styles.big}><span>No palm oil. </span><span>No compromises.</span></p>
          </div>

          <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
        </div>
      </section>
    </>
  );
}
