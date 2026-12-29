"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import Lenis from "lenis";
import Burst from "../Burst";
import Buttons from "../Buttons";
import Preloader from "../Preloader";
import { whenCalm } from "../phone";
import { noteScroll, placeOf } from "../place";
import { useSite } from "../SiteContext";
import ChipRing, { SnapButton } from "./Chips";
import Packs from "./PackTurn";
import { createPhotoScene, type PhotoScene } from "./photoScene";
import { END, OUTRO_AT, ramp, smooth, TIMING } from "./timing";
import styles from "./hero.module.css";

export default function Hero() {
  const { hero, flavours, labels } = useSite(), pack = flavours[0].image;
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const outro = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLDivElement>(null);
  const real = useRef<HTMLParagraphElement>(null);
  const [loaded, setLoaded] = useState(0);

  useEffect(() => {
    const root = section.current!, view = stage.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let scene: PhotoScene | undefined;
    let dead = false;
    let last = -1, high = 1;
    const lenis = still ? undefined : new Lenis({ lerp: 0.09, anchors: { offset: 0 } });
    lenis?.stop();

    const measure = () => {
      high = view.clientHeight || 1;
      const words = outro.current!.lastElementChild as HTMLElement;
      const size = scene?.resize(view.clientWidth, view.clientHeight, words.offsetTop + words.offsetHeight);
      if (size) {
        view.style.setProperty("--pack-x", `${size.packX}px`);
        view.style.setProperty("--pack-y", `${size.packY}px`);
        view.style.setProperty("--w", `${size.packWidth}px`);
        view.style.setProperty("--bowl", `${size.bowlWidth}px`);
      }
      last = -1;
    };

    const paintText = (p: number) => {
      const wipe = smooth(ramp(p, TIMING.enter, TIMING.enter + 0.45));
      back.current!.style.display = wipe === 0 ? "none" : "block";
      back.current!.style.clipPath = wipe === 1 ? "none" : "";
      back.current!.style.setProperty("--wipe", `${wipe}`);
      const say = smooth(ramp(p, 0.7, 1.05)) * (1 - smooth(ramp(p, 1.75, 2.1)));
      real.current!.style.visibility = say === 0 ? "hidden" : "visible";
      real.current!.style.setProperty("--say", `${say}`);
      const out = smooth(ramp(p, 0.05, TIMING.intro * 0.58));
      intro.current!.style.opacity = `${1 - out}`;
      intro.current!.style.transform = `translateY(${-out * 12}vh)`;
      intro.current!.style.visibility = out === 1 ? "hidden" : "visible";
      const end = ramp(p, OUTRO_AT, OUTRO_AT + 0.75);
      outro.current!.style.visibility = end === 0 ? "hidden" : "visible";
      outro.current!.style.setProperty("--burst", `${smooth(ramp(end, 0.4, 0.85))}`);
      outro.current!.style.setProperty("--say", `${smooth(ramp(end, 0.5, 1))}`);
    };

    const tick = (time: number) => {
      if (!back.current) return; // leaving the page
      lenis?.raf(time * 1000);
      noteScroll();
      const { top, bottom } = placeOf(root), p = still ? END : Math.min(END, Math.max(0, -top / high));
      if (bottom < 0) return;
      // Whole ingredients drift, so keep drawing until they are chopped
      const drifting = !still && p > TIMING.enter && p < TIMING.cut + 0.1;
      if (p === last && !drifting) return;
      if (p !== last) paintText(p);
      last = p;
      scene?.render(p, still ? 0 : time);
    };

    (async () => {
      try {
        await whenCalm(1600);
        if (dead) return;
        const made = await createPhotoScene(canvas.current!, pack);
        if (dead) return;
        scene = made;
        measure();
      } catch (error) {
        // Without the photos the headline and words still work
        console.error(error);
      }
    })();
    // Open as soon as the first screen is complete: the letters and the packs. The rest loads behind it.
    const first = [document.fonts.ready, ...[...intro.current!.querySelectorAll("img")].map((i) => i.decode().catch(() => {}))];
    let done = 0;
    for (const one of first) one.then(() => { done++; if (!dead) setLoaded(done === first.length ? 1 : 0.1 + (0.8 * done) / first.length); });
    // A slow picture must not keep anyone waiting
    const enough = window.setTimeout(() => setLoaded(1), 6000);

    const opened = () => lenis?.start();
    window.addEventListener("tbc:open", opened);
    const observer = new ResizeObserver(measure);
    observer.observe(view);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      dead = true;
      window.clearTimeout(enough);
      window.removeEventListener("tbc:open", opened);
      observer.disconnect();
      gsap.ticker.remove(tick);
      lenis?.destroy();
    };
  }, [pack]);

  return (
    <>
      <Preloader progress={loaded} onOpen={() => window.dispatchEvent(new Event("tbc:open"))} />
      <section ref={section} id="top" className={styles.hero} style={{ "--length": END + 1 } as React.CSSProperties}>
        <div ref={stage} className={styles.stage}>
          <div ref={back} className={styles.back} />
          <p ref={real} className={`${styles.big} ${styles.real}`}><span>Real </span><span>ingredients.</span></p>

          <div ref={intro} className={styles.intro}>
            <div className={styles.words}>
              <h1>{hero.title}</h1>
              <p>{hero.text}</p>
              <SnapButton text={labels.snap} />
              <Buttons place="hero" />
            </div>
            <Packs />
            <ChipRing />
          </div>

          <div ref={outro} className={styles.outro}>
            <Burst className={styles.burst} />
            <div className={styles.say}>
              <h2>{hero.endTitle}</h2>
              <p>{hero.endText}</p>
              <Link href="/products">{labels.flavour}</Link>
            </div>
          </div>

          <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
        </div>
      </section>
    </>
  );
}
