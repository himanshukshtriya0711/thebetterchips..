// Real cut-out chips travelling from step to step, drawn on a canvas over the photos. Positions are percentages of the scene.
export type Point = readonly [number, number];
export interface FlowMap {
  bunch: Point;
  raw: Point;
  oil: Point;
  bowl: Point;
  salt: Point;
  pepper: Point;
  /** Width of the oil surface and length of one chip, in % of scene width. */
  oilWidth: number;
  chip: number;
}
export type Station = "raw" | "kadhai" | "spiced";

const load = (name: string) => {
  const img = new Image();
  img.src = `/img/real/${name}.webp`;
  return img;
};
const between = (a: number, b: number) => a + Math.random() * (b - a);

interface Flyer {
  img: HTMLImageElement;
  from: Point;
  to: Point;
  lift: number;
  born: number;
  life: number;
  turn: number;
  spin: number;
  size: number;
  onLand?: () => void;
}
interface Speck { x: number; y: number; vx: number; vy: number; end: number; size: number; color: string }
interface Puff { x: number; y: number; vx: number; vy: number; born: number; life: number; size: number }

export function createFlow(
  canvas: HTMLCanvasElement,
  isOn: (s: Station) => boolean,
  setLevel: (s: Station, level: number) => void,
) {
  const f = canvas.getContext("2d")!;
  const rawChips = ["raw-0"].map(load);
  const goldChips = ["chip-0", "chip-1", "chip-2"].map(load);
  let map: FlowMap, w = 1, h = 1, ratio = 1;
  let flyers: Flyer[] = [], specks: Speck[] = [], steam: Puff[] = [];
  let landed = { raw: 0, kadhai: 0, spiced: 0 };
  const next = { cut: 0, toPan: 0, toBowl: 0, hop: 0, steam: 0, spice: 0 };
  let slash = -1, last = 0;

  const land = (s: Station, steps: [number, number]) => () => {
    landed[s]++;
    if (landed[s] === steps[0]) setLevel(s, 1);
    if (landed[s] === steps[1]) setLevel(s, 2);
  };
  const near = (p: Point, dx: number, dy = 0): Point => [p[0] + between(-dx, dx), p[1] + between(-dy, dy)];
  const fly = (now: number, imgs: HTMLImageElement[], from: Point, to: Point, lift: number, life: number, onLand?: () => void, delay = 0) =>
    flyers.push({
      img: imgs[Math.floor(Math.random() * imgs.length)], from, to, lift, born: now + delay, life: life * between(0.9, 1.12),
      turn: between(-0.7, 0.7), spin: between(-5, 5), size: between(0.8, 1.1), onLand,
    });

  function spawn(now: number) {
    const c = map.chip;
    if (isOn("raw") && now > next.cut) {
      // One knife stroke lets a few long slices go
      next.cut = now + (landed.raw < 12 ? 0.75 : 1.9);
      slash = now;
      for (let i = 0; i < 4; i++) fly(now, rawChips, near(map.bunch, c * 0.7, 1.2), near(map.raw, c * 0.6), 0.6, 0.85, land("raw", [3, 9]), 0.08 + i * 0.09);
    }
    if (isOn("kadhai") && landed.raw >= 5) {
      if (now > next.toPan) {
        next.toPan = now + (landed.kadhai < 8 ? 0.24 : 0.75);
        fly(now, rawChips, near(map.raw, c * 0.4), near(map.oil, map.oilWidth * 0.22), 5, 0.95, land("kadhai", [4, 999]));
      }
      if (now > next.steam) {
        next.steam = now + 0.22;
        steam.push({ x: map.oil[0] + between(-0.3, 0.3) * map.oilWidth, y: map.oil[1] - 1, vx: between(-0.6, 0.6), vy: -between(3, 5), born: now, life: 2.2, size: map.oilWidth * 0.13 });
      }
    }
    if (landed.kadhai >= 4) {
      if (now > next.hop) {
        next.hop = now + 0.3;
        fly(now, goldChips, near(map.oil, map.oilWidth * 0.2), near(map.oil, map.oilWidth * 0.24), 3.4, 0.6);
      }
      if (isOn("spiced") && now > next.toBowl) {
        next.toBowl = now + (landed.spiced < 12 ? 0.22 : 0.7);
        fly(now, goldChips, near(map.oil, map.oilWidth * 0.15), near(map.bowl, c * 0.6), 6, 1.15, land("spiced", [3, 10]));
      }
    }
    if (landed.spiced >= 3 && now > next.spice) {
      next.spice = now + 0.03;
      for (const [p, color] of [[map.salt, Math.random() < 0.7 ? "#fffdf6" : "#cdc3b2"], [map.pepper, "#2a1a0d"]] as const)
        specks.push({ x: p[0] + between(-0.5, 0.5), y: p[1], vx: between(-1, 1) + (map.bowl[0] - p[0]) * 0.7, vy: between(1, 4), end: map.bowl[1] + between(-1, 1), size: between(0.0009, 0.002) * (c / 7), color });
    }
  }

  const X = (x: number) => (x / 100) * w;
  const Y = (y: number) => (y / 100) * h;

  function draw(now: number) {
    const dt = Math.min(0.05, now - last);
    last = now;
    spawn(now);
    f.clearRect(0, 0, w, h);

    const len = X(map.chip);
    flyers = flyers.filter((p) => {
      const t = (now - p.born) / p.life;
      if (t < 0) return true;
      if (t >= 1) { p.onLand?.(); return false; }
      const x = p.from[0] + (p.to[0] - p.from[0]) * t;
      // Falls under gravity between the two ends, with `lift` as the hop
      const y = p.from[1] + (p.to[1] - p.from[1]) * (t * t * 0.45 + t * 0.55) - p.lift * 4 * t * (1 - t);
      const s = len * p.size * Math.min(1, t * 8, (1 - t) * 9 + 0.35);
      f.save();
      f.translate(X(x), Y(y));
      f.rotate(p.turn + p.spin * t);
      f.scale(1, 0.55 + 0.6 * Math.abs(Math.cos(p.spin * t * 1.6)));
      if (p.img.naturalWidth) f.drawImage(p.img, -s / 2, (-s * p.img.naturalHeight) / p.img.naturalWidth / 2, s, (s * p.img.naturalHeight) / p.img.naturalWidth);
      f.restore();
      return true;
    });

    specks = specks.filter((p) => p.y < p.end);
    for (const p of specks) {
      p.vy += 42 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      f.fillStyle = p.color;
      f.beginPath();
      f.arc(X(p.x), Y(p.y), Math.max(1, p.size * w), 0, 7);
      f.fill();
    }

    steam = steam.filter((p) => now - p.born < p.life);
    for (const p of steam) {
      const t = (now - p.born) / p.life, r = X(p.size) * (0.6 + t * 1.3);
      const x = X(p.x + p.vx * t * 2 + Math.sin(now * 2 + p.x) * 0.4), y = Y(p.y + p.vy * t * 1.6);
      const s = f.createRadialGradient(x, y, 0, x, y, r);
      s.addColorStop(0, `rgba(255,255,255,${0.5 * Math.sin(Math.PI * t)})`);
      s.addColorStop(1, "rgba(255,255,255,0)");
      f.fillStyle = s;
      f.fillRect(x - r, y - r, r * 2, r * 2);
    }

    // The knife stroke through the bunch, the same one as in the hero
    const k = (now - slash) / 0.24;
    if (slash > 0 && k < 1) {
      const long = len * 3.4 * Math.sin(Math.PI * Math.min(1, k * 0.9 + 0.1)), thick = len * 0.07 * Math.sin(Math.PI * k);
      f.save();
      f.translate(X(map.bunch[0]) + (k - 0.5) * len * 0.8, Y(map.bunch[1]) - (k - 0.5) * len * 0.5);
      f.rotate(-0.55);
      f.fillStyle = "#fff";
      f.beginPath();
      f.moveTo(-long / 2, 0);
      f.lineTo(long * 0.1, -thick);
      f.lineTo(long / 2, 0);
      f.lineTo(long * 0.1, thick);
      f.fill();
      f.restore();
    }
  }

  return {
    draw,
    resize(width: number, height: number, m: FlowMap) {
      map = m;
      w = width;
      h = height;
      ratio = Math.min(devicePixelRatio, 1.5);
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      f.setTransform(ratio, 0, 0, ratio, 0, 0);
    },
    /** Empties the vessels so the story starts over on the next visit. */
    reset() {
      flyers = [];
      specks = [];
      landed = { raw: 0, kadhai: 0, spiced: 0 };
      (Object.keys(landed) as Station[]).forEach((s) => setLevel(s, 0));
    },
  };
}
