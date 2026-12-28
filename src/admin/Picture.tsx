"use client";

import { useState } from "react";
import styles from "./admin.module.css";

/** Packs and cut-outs keep their transparency and fit inside the frame. The others fill it. */
const SIZES = {
  pack: { w: 836, h: 1280, type: "image/webp", fit: Math.min },
  cutout: { w: 1400, h: 790, type: "image/webp", fit: Math.min },
  wide: { w: 2000, h: 1250, type: "image/jpeg", fit: Math.max },
  share: { w: 1200, h: 630, type: "image/jpeg", fit: Math.max },
} as const;

async function resize(file: File, use: keyof typeof SIZES) {
  const { w, h, type, fit } = SIZES[use];
  const img = await createImageBitmap(file);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  if (type === "image/jpeg") { g.fillStyle = "#ffc20e"; g.fillRect(0, 0, w, h); }
  g.imageSmoothingQuality = "high";
  const scale = fit(w / img.width, h / img.height), iw = img.width * scale, ih = img.height * scale;
  // Packs stand on the bottom edge
  g.drawImage(img, (w - iw) / 2, use === "pack" ? h - ih : (h - ih) / 2, iw, ih);
  const solid = type === "image/webp" && g.getImageData(Math.ceil((w - iw) / 2) + 1, Math.ceil(use === "pack" ? h - ih : (h - ih) / 2) + 1, 1, 1).data[3] > 250;
  const blob = await new Promise<Blob | null>((done) => c.toBlob(done, type, 0.9));
  if (!blob) throw new Error("no picture");
  return { blob, solid };
}

export default function Picture({ use, src, onChange, ...rest }: { use: keyof typeof SIZES; src: string; onChange: (src: string) => void } & React.InputHTMLAttributes<HTMLInputElement>) {
  const [message, setMessage] = useState("");
  const pick = async (file?: File) => {
    if (!file) return;
    setMessage("Uploading…");
    try {
      const { blob, solid } = await resize(file, use);
      const res = await fetch("/api/admin/media", { method: "POST", body: blob });
      const answer = await res.json();
      if (!res.ok) return setMessage(answer.error);
      onChange(answer.src);
      setMessage(solid ? "Uploaded, but this photo has a background. Only a cut-out looks right here." : "Uploaded. Save to use it.");
    } catch {
      setMessage("That picture couldn’t be opened. Use a PNG, JPG or WebP.");
    }
  };
  return (
    <div className={styles.picture} data-use={use}>
      {/* eslint-disable-next-line @next/next/no-img-element -- shown as it is stored */}
      {src && <img src={src} alt="" />}
      <div>
        <input {...rest} type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
        <p role="status">{message}</p>
      </div>
    </div>
  );
}
