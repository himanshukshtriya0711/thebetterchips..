"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./reel.module.css";

/** A clip from the brand's Instagram. Plays silently while on screen; tapping it turns the sound on. */
export default function Reel({ name, label, sound = true, className = "" }: { name: string; label: string; sound?: boolean; className?: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [loud, setLoud] = useState(false);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = video.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (!still) el.play().catch(() => { /* the poster stays up if the browser blocks autoplay */ });
      } else {
        el.pause();
        el.muted = true;
        setLoud(false);
      }
    }, { threshold: 0.35 });
    io.observe(el);
    // Browsers load the still picture of every video at once, so it is only named when the reader gets close
    const soon = new IntersectionObserver((seen) => { if (seen.some((e) => e.isIntersecting)) { setNear(true); soon.disconnect(); } }, { rootMargin: "120% 60%" });
    soon.observe(el);
    // Only one clip talks at a time
    const hush = (e: Event) => {
      if ((e as CustomEvent).detail === el) return;
      el.muted = true;
      setLoud(false);
    };
    window.addEventListener("tbc:sound", hush);
    return () => {
      // The page may only be hidden, not gone: the sound would go on
      el.pause();
      el.muted = true;
      setLoud(false);
      io.disconnect(); soon.disconnect(); window.removeEventListener("tbc:sound", hush); };
  }, []);

  const toggle = () => {
    const el = video.current!;
    const on = el.muted;
    if (on) {
      window.dispatchEvent(new CustomEvent("tbc:sound", { detail: el }));
      el.currentTime = 0;
    }
    el.muted = !on;
    setLoud(on);
    el.play().catch(() => {});
  };

  const clip = <video ref={video} src={`/video/${name}.mp4`} poster={near ? `/video/${name}.webp` : undefined} muted loop playsInline preload="none" aria-label={sound ? undefined : label} />;
  if (!sound) return <div className={`${styles.reel} ${className}`}>{clip}</div>;
  return (
    <button type="button" className={`${styles.reel} ${className}`} onClick={toggle} aria-pressed={loud} aria-label={`${label}. Sound ${loud ? "on" : "off"}`}>
      {clip}
      <span className={styles.sound} aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 9v6h4l5 4V5L8 9H4Z" fill="currentColor" />
          {loud ? <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /> : <path d="m17 9.5 5 5m0-5-5 5" />}
        </svg>
      </span>
    </button>
  );
}
