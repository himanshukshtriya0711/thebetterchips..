// The chop, made from real photographs on one 2D canvas. Everything is a pure
// function of scroll progress, so it runs backwards as well as forwards.
import { clamp01, ingredientTime, INGREDIENTS, OUTRO_AT, ramp, smooth, TIMING } from "./timing";

type Sprite = ImageBitmap;
/** x, y, turn, size. "out" is in units of the ingredient's size, "bowl" in bowl widths from the middle of the rim. */
type Pose = readonly [x: number, y: number, turn: number, size: number];
interface Piece {
  photo: string;
  /** Keep only this slice of the photo: from and to, as fractions of its width. */
  slice?: readonly [number, number];
  out: Pose;
  /** Where it settles. Pieces without one fly off the screen. */
  bowl?: Pose;
}
interface Ingredient { photo: string; size: number; turn: number; pieces: Piece[] }

const CHOP: Ingredient[] = [
  {
    photo: "banana", size: 1.12, turn: -0.12,
    pieces: [
      { photo: "round-0", out: [-0.27, 0.07, -0.5, 0.2], bowl: [-0.2, -0.02, 0.2, 0.22] },
      { photo: "round-1", out: [-0.06, -0.02, 0.3, 0.2], bowl: [0.1, -0.05, -0.3, 0.22] },
      { photo: "round-0", out: [0.16, -0.05, 0.9, 0.18], bowl: [0.27, 0, 0.6, 0.2] },
      { photo: "banana", slice: [0, 0.24], out: [-0.11, 0.05, -0.16, 1], bowl: [-0.16, 0.08, -0.5, 0.62] },
      { photo: "banana", slice: [0.24, 0.46], out: [-0.035, -0.03, -0.05, 1], bowl: [-0.02, 0.1, 0.5, 0.62] },
      { photo: "banana", slice: [0.46, 0.7], out: [0.04, 0.02, 0.05, 1], bowl: [0.12, 0.12, -0.4, 0.62] },
      { photo: "banana", slice: [0.7, 1], out: [0.12, -0.05, 0.16, 1], bowl: [0.03, 0.05, 0.7, 0.62] },
      { photo: "round-1", out: [0.02, 0.18, -0.2, 0.17], bowl: [-0.04, 0.1, 0.1, 0.2] },
    ],
  },
  {
    photo: "beet", size: 1.02, turn: 0.05,
    pieces: [
      { photo: "beet", slice: [0.3, 1], out: [0.13, -0.1, 0.2, 1] },
      { photo: "beet", slice: [0, 0.3], out: [-0.12, 0.05, -0.18, 1], bowl: [0.05, 0.02, -0.5, 0.75] },
      { photo: "beet-half", out: [-0.13, -0.17, -0.4, 0.3], bowl: [-0.25, 0.01, -0.35, 0.27] },
      { photo: "beet-half", out: [0.02, 0.21, 0.3, 0.32], bowl: [0.24, 0.03, 0.4, 0.27] },
      { photo: "beet-half", out: [-0.03, -0.01, 2.6, 0.36], bowl: [-0.03, 0.09, 2.9, 0.25] },
    ],
  },
  {
    photo: "peanut", size: 0.92, turn: -0.1,
    pieces: [
      { photo: "peanut", slice: [0, 0.48], out: [-0.33, -0.12, -0.6, 0.8], bowl: [-0.23, -0.07, 0.5, 0.36] },
      { photo: "peanut", slice: [0.48, 1], out: [0.33, -0.12, 0.6, 0.8], bowl: [0.22, -0.07, -0.4, 0.36] },
      { photo: "peanut-open", out: [0, 0.03, 0.1, 0.72], bowl: [0.02, -0.07, 0.05, 0.3] },
      { photo: "kernel", out: [-0.42, 0.18, 0.7, 0.2], bowl: [-0.3, 0.08, 0.6, 0.12] },
      { photo: "kernel-peeled", out: [0.44, 0.16, -0.4, 0.2], bowl: [0.32, 0.07, -0.9, 0.12] },
      { photo: "kernel", out: [0.18, 0.3, -1.1, 0.19], bowl: [0.12, 0.12, -0.5, 0.12] },
      { photo: "kernel-peeled", out: [-0.17, 0.31, 1.5, 0.18], bowl: [-0.12, 0.12, 2.4, 0.12] },
    ],
  },
  {
    photo: "spinach", size: 0.96, turn: 0.08,
    pieces: [
      { photo: "spinach", slice: [0.58, 1], out: [0.17, 0.02, 0.22, 1] },
      { photo: "leaves", out: [0.05, 0.02, 0.3, 0.42], bowl: [-0.17, -0.07, 0.2, 0.36] },
      { photo: "leaves", out: [-0.12, 0.05, 2.2, 0.42], bowl: [0.2, -0.06, 2.4, 0.36] },
      { photo: "spinach", slice: [0.33, 0.58], out: [0.04, -0.07, 0.05, 1], bowl: [0.02, -0.02, -0.9, 0.6] },
      { photo: "spinach", slice: [0, 0.33], out: [-0.12, 0.05, -0.18, 1], bowl: [0.03, -0.12, 0.6, 0.6] },
    ],
  },
  {
    photo: "guava", size: 0.62, turn: 0,
    pieces: [
      { photo: "guava", slice: [0, 0.5], out: [-0.62, -0.05, -0.3, 0.95], bowl: [-0.28, -0.06, -1, 0.32] },
      { photo: "guava-half", out: [-0.22, 0.04, -0.2, 0.92], bowl: [-0.13, -0.09, -0.3, 0.27] },
      { photo: "guava-half", slice: [0, 0.5], out: [0.5, -0.1, 0.25, 0.92], bowl: [0.3, -0.03, 0.9, 0.29] },
      { photo: "guava-half", slice: [0.5, 1], out: [0.62, 0.1, 0.45, 0.92], bowl: [0.12, -0.06, 0.4, 0.29] },
    ],
  },
];

/** Where the whole ingredients wait around the headline: fractions of the screen, turn, width in S. */
const WAITING = {
  wide: [[0.13, 0.32, -0.5, 0.52], [0.89, 0.34, 0.25, 0.6], [0.12, 0.8, 0.4, 0.36], [0.76, 0.86, -0.15, 0.46], [0.27, 0.93, 0.2, 0.3]],
  tall: [[0.14, 0.15, -0.6, 0.72], [0.9, 0.2, 0.3, 0.74], [0.08, 0.68, 0.5, 0.5], [0.96, 0.66, -0.4, 0.62], [0.12, 0.88, 0.2, 0.42]],
} as const;

/** The TBC bowl, as fractions of its width: height, middle of the rim, and how far poses reach front to back. */
const BOWL = { ratio: 676 / 1370, rim: 0.162, depth: 0.74 };

function load(name: string) {
  const img = new Image();
  img.src = `/img/real/${name}.webp`;
  // Bitmaps stay decoded, so the first chop does not stutter
  return img.decode().then(() => createImageBitmap(img)).then((bitmap) => [name, bitmap] as const);
}

/** A slanted knife cut through a photo, kept at the photo's full size so slices line up again. */
function cutSlice(img: ImageBitmap, [a, b]: readonly [number, number]) {
  const c = document.createElement("canvas");
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext("2d")!;
  const { width: w, height: h } = c, lean = h * 0.13;
  const from = a === 0 ? -w : a * w, to = b === 1 ? w * 2 : b * w;
  g.beginPath();
  g.moveTo(from + lean, 0);
  g.lineTo(to + lean, 0);
  g.lineTo(to - lean, h);
  g.lineTo(from - lean, h);
  g.clip();
  g.drawImage(img, 0, 0);
  return createImageBitmap(c);
}

/** Slices turn around their own middle, not the middle of the photo they came from. */
const pivot = (p: Piece) => (p.slice ? (p.slice[0] + p.slice[1]) / 2 - 0.5 : 0);

export async function createPhotoScene(canvas: HTMLCanvasElement, onProgress: (p: number) => void) {
  const g = canvas.getContext("2d")!;
  const names = [...new Set(CHOP.flatMap((i) => [i.photo, ...i.pieces.map((p) => p.photo)])), "tbc-bowl", "tbc-bowl-front"];
  let done = 0;
  const photos = Object.fromEntries(
    await Promise.all(names.map((n) => load(n).then((r) => { onProgress(++done / names.length); return r; }))),
  ) as Record<string, ImageBitmap>;
  const sprites = new Map<Piece, Sprite>();
  for (const i of CHOP) for (const p of i.pieces) sprites.set(p, p.slice ? await cutSlice(photos[p.photo], p.slice) : photos[p.photo]);

  const contact = document.createElement("canvas");
  contact.width = contact.height = 64;
  const c = contact.getContext("2d")!;
  const dark = c.createRadialGradient(32, 32, 8, 32, 32, 32);
  dark.addColorStop(0, "rgba(10,8,8,.62)");
  dark.addColorStop(1, "rgba(10,8,8,0)");
  c.fillStyle = dark;
  c.fillRect(0, 0, 64, 64);

  let W = 1, H = 1, S = 1, bowlW = 1, bowlTop = 0, rimY = 0, stageY = 0, tall = false;

  /** x and y are where the pivot lands. */
  function stamp(img: Sprite, x: number, y: number, turn: number, width: number, px = 0) {
    const { width: w, height: h } = img;
    g.save();
    g.translate(x, y);
    g.rotate(turn);
    g.drawImage(img, (-0.5 - px) * width, (-0.5 * width * h) / w, width, (width * h) / w);
    g.restore();
  }

  function render(p: number, time: number, pointer: { x: number; y: number }) {
    g.clearRect(0, 0, W, H);
    const leave = Math.pow(ramp(p, 0, TIMING.intro * 0.62), 1.6);

    // Each landing nudges the bowl
    let nudge = 0;
    CHOP.forEach((_, k) => {
      const f = ingredientTime(p, k).fall;
      if (f > 0.5 && f < 1) nudge += Math.sin((f - 0.5) * 40) * (1 - f) * H * 0.012;
    });
    const bx = W / 2, by = bowlTop + nudge + (1 - smooth(ramp(p, 0.1, TIMING.intro))) * H * 0.62;

    const shade = g.createRadialGradient(0, 0, 0, 0, 0, bowlW * 0.42);
    shade.addColorStop(0, "rgba(0,0,0,.5)");
    shade.addColorStop(1, "rgba(0,0,0,0)");
    g.save();
    g.translate(bx, by + bowlW * BOWL.ratio * 0.985);
    g.scale(1, 0.13);
    g.fillStyle = shade;
    g.fillRect(-bowlW, -bowlW, bowlW * 2, bowlW * 2);
    g.restore();
    g.drawImage(photos["tbc-bowl"], bx - bowlW / 2, by, bowlW, bowlW * BOWL.ratio);

    const flying: (() => void)[] = [];
    CHOP.forEach((item, k) => {
      const t = ingredientTime(p, k);
      const size = S * item.size;
      if (t.cut === 0) {
        if (leave < 1) {
          const [wx, wy, turn, w] = WAITING[tall ? "tall" : "wide"][k];
          const depth = 0.6 + w, side = wx < 0.5 ? -1 : 1;
          flying.push(() => stamp(
            photos[item.photo],
            W * wx + side * leave * W * 0.55 + pointer.x * 26 * depth,
            H * wy + Math.sin(time * 0.8 + k * 1.7) * H * 0.012 - leave * H * 0.1 + pointer.y * 20 * depth,
            turn + Math.sin(time * 0.5 + k) * 0.05 + side * leave * 0.8,
            S * w,
          ));
        }
        if (t.enter > 0) {
          // Drops in and overshoots a little
          const e = t.enter, y = 1 - Math.pow(1 - e, 3) * Math.cos(e * 4.6);
          const drift = Math.sin(time * 1.3) * e;
          flying.push(() => stamp(photos[item.photo], W / 2, stageY - (1 - y) * H * 0.95 + drift * H * 0.008, item.turn + (1 - e) * 0.9 + drift * 0.02, size));
        }
        return;
      }
      const open = 1 - Math.pow(1 - t.cut, 3);
      item.pieces.forEach((piece, i) => {
        const [ox, oy, oturn, osize] = piece.out;
        const late = (i / item.pieces.length) * 0.3;
        const f = ramp(t.fall, late, late + 0.62);
        const px = pivot(piece), whole = !!piece.slice && piece.photo === item.photo;
        const base = whole ? px : 0;
        // Slices start exactly where the whole photo was; the rest pop out from inside
        const cx = Math.cos(item.turn) * base * size, cy = Math.sin(item.turn) * base * size;
        const x0 = W / 2 + cx + ox * size * open, y0 = stageY + cy + oy * size * open;
        const turn0 = item.turn + (oturn - (whole ? 0 : item.turn)) * open;
        const w0 = size * (whole ? 1 + (osize - 1) * open : osize * (0.35 + 0.65 * open));
        let x = x0, y = y0, turn = turn0, w = w0;
        if (!piece.bowl) {
          const q = f * f;
          x += (ox >= 0 ? 1 : -1) * W * 1.1 * f;
          y += H * (0.5 * q - 0.25 * f);
          turn += f * 2.4 * Math.sign(ox);
          if (f === 1) return;
        } else if (f > 0) {
          const [tx, ty, tturn, tw] = piece.bowl;
          const spread = smooth(f);
          const x1 = bx + tx * bowlW, y1 = by + (BOWL.rim + ty * BOWL.depth) * bowlW;
          x = x0 + (x1 - x0) * spread;
          y = y0 + (y1 - y0) * f * f - H * 0.09 * 4 * f * (1 - f) * (1 - f);
          turn = turn0 + (tturn - turn0) * spread;
          w = w0 + (tw * bowlW - w0) * spread;
        }
        const draw = () => {
          if (piece.bowl && f > 0.85) {
            // A soft contact shadow, so pieces sit on each other instead of floating
            const r = w * (piece.slice ? piece.slice[1] - piece.slice[0] : 1) * 0.72;
            g.globalAlpha = (f - 0.85) / 0.15;
            g.drawImage(contact, x - r, y - r * 0.62, r * 2, r * 1.5);
            g.globalAlpha = 1;
          }
          stamp(sprites.get(piece)!, x, y, turn, w, px);
        };
        // Settled pieces go straight down, the ones in the air stay above them
        if (f === 1) draw();
        else flying.push(draw);
      });
    });

    flying.forEach((draw) => draw());
    g.drawImage(photos["tbc-bowl-front"], bx - bowlW / 2, by, bowlW, bowlW * BOWL.ratio);

    // The knife: one white stroke per ingredient
    CHOP.forEach((_, k) => {
      const c = ingredientTime(p, k).cut;
      if (c <= 0 || c >= 0.7) return;
      const s = c / 0.7, long = Math.hypot(W, H) * 0.62 * Math.sin(Math.PI * Math.min(1, s + 0.2)), thick = H * 0.013 * Math.sin(Math.PI * s);
      g.save();
      g.translate(W / 2, stageY);
      g.rotate(-1.18);
      g.fillStyle = "#fff";
      g.beginPath();
      g.moveTo(-long, 0);
      g.lineTo(long * 0.2, -thick);
      g.lineTo(long, 0);
      g.lineTo(long * 0.2, thick);
      g.fill();
      g.restore();
    });
  }

  return {
    render,
    resize(width: number, height: number) {
      W = width;
      H = height;
      tall = W < H;
      const ratio = Math.min(devicePixelRatio, 1.5);
      canvas.width = Math.round(W * ratio);
      canvas.height = Math.round(H * ratio);
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      g.imageSmoothingQuality = "medium";
      S = tall ? Math.min(W * 0.86, H * 0.5) : Math.min(W * 0.56, H * 0.84);
      bowlW = tall ? Math.min(W * 0.92, H * 0.56) : Math.min(W * 0.54, H * 0.86);
      bowlTop = H * 0.965 - bowlW * BOWL.ratio;
      rimY = bowlTop + BOWL.rim * bowlW;
      stageY = tall ? H * 0.38 : (rimY - bowlW * 0.1) * 0.5 + H * 0.06;
      return { stage: stageY, packBase: rimY + bowlW * 0.08, bowlWidth: bowlW };
    },
  };
}
export type PhotoScene = Awaited<ReturnType<typeof createPhotoScene>>;

/** How far each backdrop has been wiped across, 0 to 1. The last one is the finale. */
export function floods(p: number) {
  return [...INGREDIENTS.map((_, k) => smooth(ingredientTime(p, k).enter)), smooth(clamp01((p - OUTRO_AT + 0.12) / 0.4))];
}
