"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useSite } from "../SiteContext";
import Reel from "../Reel";
import { createFlow, type FlowMap, type Station } from "./processFlow";
import styles from "./process.module.css";

const WIDE: FlowMap = { bunch: [50, 10], raw: [57, 28], oil: [67, 46.2], bowl: [83.5, 88.6], salt: [75.6, 78], pepper: [92, 78], oilWidth: 16.8, chip: 6.4 };
const TALL: FlowMap = { bunch: [24, 7], raw: [66, 23], oil: [65, 44.4], bowl: [69, 86], salt: [51.2, 77.8], pepper: [88, 77.8], oilWidth: 42, chip: 15 };

const LEVELS: Record<Station, number> = { raw: 3, kadhai: 2, spiced: 3 };

function Vessel({ name, photo, w, h, children }: { name: Station; photo: string; w: number; h: number; children?: ReactNode }) {
  return (
    <div className={`${styles.thing} ${styles[name]}`} data-thing={name} data-level="0">
      {Array.from({ length: LEVELS[name] }, (_, i) => (
        <Image key={i} data-fill={i} src={`/img/real/${photo}-${i}.webp`} alt="" width={w} height={h} sizes="(max-width: 900px) 62vw, 26vw" />
      ))}
      {children}
    </div>
  );
}

export default function Process() {
  const { steps, flavours } = useSite();
  const scene = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = scene.current!;
    const things = [...root.querySelectorAll<HTMLElement>("[data-thing]")];
    const vessel = (s: Station) => root.querySelector<HTMLElement>(`[data-thing="${s}"]`)!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      things.forEach((t) => { t.dataset.on = "true"; });
      (Object.keys(LEVELS) as Station[]).forEach((s) => { vessel(s).dataset.level = `${LEVELS[s] - 1}`; });
      return;
    }

    const flow = createFlow(canvas.current!, (s) => vessel(s).dataset.on === "true", (s, level) => {
      vessel(s).dataset.level = `${Math.min(level, LEVELS[s] - 1)}`;
    });
    const measure = () => flow.resize(root.clientWidth, root.clientHeight, matchMedia("(max-width: 900px)").matches ? TALL : WIDE);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);

    let inside = false;
    const tick = (time: number) => {
      const r = root.getBoundingClientRect(), h = innerHeight;
      const visible = r.bottom > 0 && r.top < h;
      if (!visible) {
        if (inside) {
          flow.reset();
          things.forEach((t) => { t.dataset.on = "false"; });
          root.style.setProperty("--p", "0");
        }
        inside = false;
        return;
      }
      inside = true;
      root.style.setProperty("--p", `${gsap.utils.clamp(0, 1, (h * 0.86 - r.top) / r.height).toFixed(4)}`);
      things.forEach((t) => {
        // offsetTop ignores the entrance transform, so a thing cannot flicker on its own edge
        if (t.dataset.on !== "true" && r.top + t.offsetTop + t.offsetHeight * 0.45 < h * 0.9) t.dataset.on = "true";
      });
      flow.draw(time);
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      observer.disconnect();
    };
  }, []);

  return (
    <section id="process" className={styles.process}>
      <div className={styles.title}>
        <h2>From farm to pack</h2>
      </div>
      <div ref={scene} className={styles.scene}>
        <svg className={`${styles.ribbon} ${styles.wide}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M47 7 C40 19 56 20 57 31 S62 43 67 52 S68 78 84 94" />
        </svg>
        <svg className={`${styles.ribbon} ${styles.tall}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M20 4 C10 16 64 14 64 25 S30 36 65 49 S30 68 69 90" />
        </svg>

        <div className={`${styles.thing} ${styles.bunch}`} data-thing="bunch">
          <Image src="/img/real/bunch.webp" alt="" width={1000} height={690} sizes="(max-width: 900px) 42vw, 20vw" />
        </div>
        <div className={`${styles.thing} ${styles.raw}`} data-thing="raw" data-level="0">
          <Reel name="cut-long" label="A knife cutting a peeled banana into long slices" sound={false} className={styles.board} />
        </div>
        <Vessel name="kadhai" photo="chulha" w={1080} h={780}>
          {/* Photos of one burning log, blended into each other */}
          {Array.from({ length: 6 }, (_, i) => (
            <Image key={i} data-flame={i} style={{ animationDelay: `${i * -0.19}s` }} src={`/img/real/flame-${i}.webp`} alt="" width={720} height={520} sizes="(max-width: 900px) 66vw, 26vw" />
          ))}
        </Vessel>
        <div className={`${styles.thing} ${styles.pack}`} data-thing="pack">
          <Image src={flavours[0].image} alt="" width={836} height={1280} sizes="(max-width: 900px) 36vw, 14vw" />
        </div>
        <Vessel name="spiced" photo="tbc-chips" w={900} h={715} />
        <div className={`${styles.thing} ${styles.salt}`} data-thing="salt">
          <Image src="/img/real/hand-salt.webp" alt="" width={640} height={571} sizes="(max-width: 900px) 30vw, 15vw" />
        </div>
        <div className={`${styles.thing} ${styles.pepper}`} data-thing="pepper">
          <Image src="/img/real/hand-pepper.webp" alt="" width={640} height={571} sizes="(max-width: 900px) 30vw, 15vw" />
        </div>
        <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />

        <ol>
          {steps.map((s, i) => (
            <li key={s.title} data-thing={`step-${i + 1}`}>
              <span className={styles.number}>{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
