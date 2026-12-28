// The chop, made from generated cut-outs on one 2D canvas. Everything is a pure
// function of scroll progress, so it runs backwards as well as forwards.
import { ingredientTime, OUTRO_AT, ramp, smooth, TIMING } from "./timing";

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
interface Ingredient { photo: string; size: number; turn: number; juice: string; pieces: Piece[] }

const CHOP: Ingredient[] = [
  {
    photo: "beet", size: 1.02, turn: 0.05, juice: "#d3206c",
    pieces: [
      { photo: "beet", slice: [0.3, 1], out: [0.13, -0.1, 0.2, 1] },
      { photo: "beet", slice: [0, 0.3], out: [-0.12, 0.05, -0.18, 1], bowl: [0.05, 0.02, -0.5, 0.75] },
      { photo: "beet-half", out: [-0.13, -0.17, -0.4, 0.3], bowl: [-0.25, 0.01, -0.35, 0.27] },
      { photo: "beet-half", out: [0.02, 0.21, 0.3, 0.32], bowl: [0.24, 0.03, 0.4, 0.27] },
      { photo: "beet-half", out: [-0.03, -0.01, 2.6, 0.36], bowl: [-0.03, 0.09, 2.9, 0.25] },
    ],
  },
  {
    photo: "peanut", size: 0.92, turn: -0.1, juice: "#ecd0a0",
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
    photo: "spinach", size: 0.96, turn: 0.08, juice: "#3f8f35",
    pieces: [
      { photo: "spinach", slice: [0.58, 1], out: [0.17, 0.02, 0.22, 1] },
      { photo: "leaves", out: [0.05, 0.02, 0.3, 0.42], bowl: [-0.17, -0.07, 0.2, 0.36] },
      { photo: "leaves", out: [-0.12, 0.05, 2.2, 0.42], bowl: [0.2, -0.06, 2.4, 0.36] },
      { photo: "spinach", slice: [0.33, 0.58], out: [0.04, -0.07, 0.05, 1], bowl: [0.02, -0.02, -0.9, 0.6] },
      { photo: "spinach", slice: [0, 0.33], out: [-0.12, 0.05, -0.18, 1], bowl: [0.03, -0.12, 0.6, 0.6] },
    ],
  },
  {
    photo: "guava", size: 0.62, turn: 0, juice: "#ff8f8f",
    pieces: [
      { photo: "guava", slice: [0, 0.5], out: [-0.62, -0.05, -0.3, 0.95], bowl: [-0.28, -0.06, -1, 0.32] },
      { photo: "guava-half", out: [-0.22, 0.04, -0.2, 0.92], bowl: [-0.13, -0.09, -0.3, 0.27] },
      { photo: "guava-half", slice: [0, 0.5], out: [0.5, -0.1, 0.25, 0.92], bowl: [0.3, -0.03, 0.9, 0.29] },
      { photo: "guava-half", slice: [0.5, 1], out: [0.62, 0.1, 0.45, 0.92], bowl: [0.12, -0.06, 0.4, 0.29] },
    ],
  },
  // Last in the list, so the long slices land on top of everything else
  {
    photo: "banana", size: 1, turn: -0.12, juice: "#fff0b8",
    pieces: [
      { photo: "banana", slice: [0, 0.24], out: [-0.11, 0.05, -0.16, 1], bowl: [-0.3, 0.03, -0.5, 0.62] },
      { photo: "banana", slice: [0.24, 0.46], out: [-0.035, -0.03, -0.05, 1], bowl: [0.33, 0.02, 0.5, 0.62] },
      { photo: "banana", slice: [0.46, 0.7], out: [0.04, 0.02, 0.05, 1], bowl: [-0.02, 0.1, -0.4, 0.62] },
      { photo: "banana", slice: [0.7, 1], out: [0.12, -0.05, 0.16, 1], bowl: [0.2, 0.08, 0.7, 0.62] },
      { photo: "banana-long", out: [-0.1, -0.2, -0.3, 0.72], bowl: [-0.15, -0.09, -0.2, 0.5] },
      { photo: "banana-long", out: [0.12, 0.21, 0.35, 0.72], bowl: [0.17, -0.08, 0.3, 0.5] },
      { photo: "banana-long", out: [0, 0.02, 0.02, 0.78], bowl: [0.03, 0.02, 0, 0.52] },
    ],
  },
];

/** Where each ingredient of CHOP hangs before the cut, as fractions of the screen. */
const PLACES = {
  wide: [[0.31, 0.32], [0.88, 0.43], [0.7, 0.33], [0.5, 0.28], [0.13, 0.41]],
  tall: [[0.75, 0.325], [0.24, 0.52], [0.78, 0.54], [0.49, 0.455], [0.29, 0.335]],
} as const;

/** The TBC bowl, as fractions of its width: height, middle of the rim, and how far poses reach front to back. */
const BOWL = { ratio: 676 / 1370, rim: 0.162, depth: 0.74 };

function load(name: string, pack: string) {
  const img = new Image();
  img.src = name === "pack" ? pack : `/img/${name.startsWith("tbc-") ? "real" : "fruit"}/${name}.webp`;
  // Bitmaps stay decoded, so the first chop does not stutter
  return img.decode().then(() => createImageBitmap(img)).then((bitmap) => [name, bitmap] as const);
}

/** A slanted knife cut through a photo, kept at the photo's full size so slices line up again. */
function cutSlice(img: ImageBitmap, [a, b]: readonly [number, number], flesh: string) {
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
  // A thin edge of flesh where the knife went through
  g.globalCompositeOperation = "source-atop";
  g.strokeStyle = flesh;
  g.lineWidth = w * 0.022;
  for (const [x, inner] of [[from, a !== 0], [to, b !== 1]] as const) {
    if (!inner) continue;
    g.beginPath();
    g.moveTo(x + lean, 0);
    g.lineTo(x - lean, h);
    g.stroke();
  }
  return createImageBitmap(c);
}

/** Slices turn around their own middle, not the middle of the photo they came from. */
const pivot = (p: Piece) => (p.slice ? (p.slice[0] + p.slice[1]) / 2 - 0.5 : 0);

export async function createPhotoScene(canvas: HTMLCanvasElement, pack: string, onProgress: (p: number) => void) {
  const g = canvas.getContext("2d")!;
  const names = [...new Set(CHOP.flatMap((i) => [i.photo, ...i.pieces.map((p) => p.photo)])), "tbc-bowl", "tbc-bowl-front", "pack"];
  let done = 0;
  const photos = Object.fromEntries(
    await Promise.all(names.map((n) => load(n, pack).then((r) => { onProgress(++done / names.length); return r; }))),
  ) as Record<string, ImageBitmap>;
  const sprites = new Map<Piece, Sprite>();
  for (const i of CHOP) for (const p of i.pieces) sprites.set(p, p.slice ? await cutSlice(photos[p.photo], p.slice, i.juice) : photos[p.photo]);

  const contact = document.createElement("canvas");
  contact.width = contact.height = 64;
  const c = contact.getContext("2d")!;
  const dark = c.createRadialGradient(32, 32, 8, 32, 32, 32);
  dark.addColorStop(0, "rgba(10,8,8,.62)");
  dark.addColorStop(1, "rgba(10,8,8,0)");
  c.fillStyle = dark;
  c.fillRect(0, 0, 64, 64);

  let W = 1, H = 1, S = 1, bowlW = 1, bowlTop = 0, floor = 0, packBase = 0, packW = 1, tall = false;
  /** Where the pack and the bowl end up: middle of each, and how much the bowl shrinks. */
  let packX = 0, bowlX = 0, bowlScale = 1;

  /** x and y are where the pivot lands. `squash` below 1 flattens, above 1 stretches. */
  function stamp(img: Sprite, x: number, y: number, turn: number, width: number, px = 0, squash = 1) {
    const { width: w, height: h } = img;
    g.save();
    g.translate(x, y);
    if (squash !== 1) g.scale(2 - squash, squash);
    g.rotate(turn);
    g.drawImage(img, (-0.5 - px) * width, (-0.5 * width * h) / w, width, (width * h) / w);
    g.restore();
  }

  function render(p: number, time: number) {
    g.clearRect(0, 0, W, H);

    // Finale: the pack leaps out of the bowl, the bowl moves aside, and the pack lands in front of it
    const end = ramp(p, OUTRO_AT, OUTRO_AT + 0.72), leap = ramp(end, 0, 0.5), drop = ramp(end, 0.5, 0.93), aside = smooth(ramp(end, 0.15, 0.85));
    const midX = W / 2 + (bowlX - W / 2) * aside, scale = 1 + (bowlScale - 1) * aside;
    const packRatio = photos.pack.height / photos.pack.width, leapW = Math.min(packW, bowlW * 0.78);
    const apex = bowlTop + (BOWL.rim - 0.32) * bowlW;
    g.save();
    g.translate(midX, floor);
    g.scale(scale, scale);
    g.translate(-W / 2, -floor);

    // Each landing nudges the bowl
    let nudge = 0;
    CHOP.forEach((_, k) => {
      const f = ingredientTime(p, k).fall;
      if (f > 0.5 && f < 1) nudge += Math.sin((f - 0.5) * 40) * (1 - f) * H * 0.006;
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

    // On its way up the pack is over the bowl's back wall, under the food and the front rim
    if (leap > 0 && drop === 0) {
      const w = leapW / scale, h = w * packRatio, up = 1 - (1 - leap) * (1 - leap);
      g.save();
      g.beginPath();
      g.rect(-W, -H * 2, W * 3, H * 2 + packBase);
      g.clip();
      stamp(photos.pack, bx, packBase + h * 1.05 + (apex - packBase - h * 1.05) * up - h / 2, 0.1 - 0.2 * up, w);
      g.restore();
    }

    // Juice and crumbs fly out from behind the pieces
    CHOP.forEach((item, k) => {
      const s = ingredientTime(p, k).splash;
      if (s <= 0 || s >= 1) return;
      const [px, py] = PLACES[tall ? "tall" : "wide"][k];
      const reach = S * (1 - Math.pow(1 - s, 2.5));
      g.fillStyle = item.juice;
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + k * 0.7, far = 0.42 + ((i * 37) % 11) / 32, r = S * (0.008 + ((i * 53) % 7) / 420) * (1 - s * s);
        g.beginPath();
        g.arc(W * px + Math.cos(a) * reach * far, H * py + Math.sin(a) * reach * far * 0.8 + S * 0.55 * s * s, r, 0, Math.PI * 2);
        g.fill();
      }
    });

    // Always painted in the same order, so nothing jumps in front when it lands
    CHOP.forEach((item, k) => {
      const t = ingredientTime(p, k), size = S * item.size;
      const [px, py] = PLACES[tall ? "tall" : "wide"][k];
      const homeX = W * px, homeY = H * py;
      if (t.enter === 0) return;
      if (t.cut === 0) {
        // Swings in from its own side and overshoots a little
        const away = Math.pow(1 - t.enter, 3) * Math.cos(t.enter * 4.6);
        const drift = Math.sin(time * 1.3 + k * 1.7) * t.enter;
        stamp(photos[item.photo], homeX + (px - 0.5) * W * 1.3 * away, homeY - H * 0.85 * away + drift * H * 0.008, item.turn + (1 - t.enter) * 0.9 + drift * 0.05, size, 0, 1 + Math.sin(time * 4.2 + k * 1.3) * 0.01 * t.enter + away * 0.06);
        return;
      }
      const open = 1 - Math.pow(1 - t.cut, 3);
      item.pieces.forEach((piece, i) => {
        const [ox, oy, oturn, osize] = piece.out;
        const late = (i / item.pieces.length) * 0.3;
        const f = ramp(t.fall, late, late + 0.7);
        const mid = pivot(piece), whole = !!piece.slice && piece.photo === item.photo;
        const base = whole ? mid : 0;
        // Slices start exactly where the whole photo was; the rest pop out from inside
        const cx = Math.cos(item.turn) * base * size, cy = Math.sin(item.turn) * base * size;
        const x0 = homeX + cx + ox * size * open, y0 = homeY + cy + oy * size * open;
        const turn0 = item.turn + (oturn - (whole ? 0 : item.turn)) * open;
        const w0 = size * (whole ? 1 + (osize - 1) * open : osize * (0.35 + 0.65 * open));
        let x = x0, y = y0, turn = turn0, w = w0;
        if (!piece.bowl) {
          // Stalks and tops are thrown out to the nearest side
          const side = px < 0.5 ? -1 : 1;
          x += side * W * 0.8 * f;
          y += H * (0.6 * f * f - 0.3 * f);
          turn += f * 2.4 * side;
          if (f === 1) return;
        } else if (f > 0) {
          const [tx, ty, tturn, tw] = piece.bowl;
          const spread = smooth(f);
          const x1 = bx + tx * bowlW, y1 = by + (BOWL.rim + ty * BOWL.depth) * bowlW;
          x = x0 + (x1 - x0) * spread;
          y = y0 + (y1 - y0) * f * f - H * 0.12 * 4 * f * (1 - f) * (1 - f);
          turn = turn0 + (tturn - turn0) * spread;
          w = w0 + (tw * bowlW - w0) * spread;
        }
        if (piece.bowl && f > 0.85) {
          // A soft contact shadow, so pieces sit on each other instead of floating
          const r = Math.min(bowlW * 0.17, w * (piece.slice ? piece.slice[1] - piece.slice[0] : 1) * 0.72);
          g.globalAlpha = (f - 0.85) / 0.15;
          g.drawImage(contact, x - r, y - r * 0.62, r * 2, r * 1.5);
          g.globalAlpha = 1;
        }
        // Pieces flatten for a moment as they hit the bowl
        const land = piece.bowl ? ramp(f, 0.8, 1) : 0;
        stamp(sprites.get(piece)!, x, y, turn, w, mid, 1 - 0.07 * Math.sin(Math.PI * land));
      });
    });

    g.drawImage(photos["tbc-bowl-front"], bx - bowlW / 2, by, bowlW, bowlW * BOWL.ratio);
    g.restore();

    if (drop > 0) {
      const fall = drop * drop, w = leapW + (packW - leapW) * drop, x = midX + (packX - midX) * smooth(drop);
      const from = floor + (apex - floor) * scale, foot = from + (H * 0.975 - from) * fall;
      g.save();
      g.globalAlpha = fall;
      g.translate(x, H * 0.972);
      g.scale(1, 0.07);
      const under = g.createRadialGradient(0, 0, 0, 0, 0, w * 0.62);
      under.addColorStop(0.55, "rgba(0,0,0,.5)");
      under.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = under;
      g.fillRect(-w, -w, w * 2, w * 2);
      g.restore();
      // It gives a little as it lands, keeping its foot on the floor
      const squash = 1 - 0.05 * Math.sin(Math.PI * ramp(end, 0.92, 1));
      stamp(photos.pack, x, foot - (w * packRatio * squash) / 2, -0.1 * (1 - smooth(drop)), w, 0, squash);
    }

    // The knife: one white stroke through every ingredient
    CHOP.forEach((item, k) => {
      const c = ingredientTime(p, k).cut;
      if (c <= 0 || c >= 0.7) return;
      const [px, py] = PLACES[tall ? "tall" : "wide"][k];
      const s = c / 0.7, long = S * 0.78 * Math.sin(Math.PI * Math.min(1, s + 0.2)), thick = S * 0.028 * Math.sin(Math.PI * s);
      g.save();
      g.translate(W * px, H * py);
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
    /** `words` is where the closing text ends on a tall screen; the pack stands below it. */
    resize(width: number, height: number, words: number) {
      W = width;
      H = height;
      tall = W < H;
      const ratio = Math.min(devicePixelRatio, 1.5);
      canvas.width = Math.round(W * ratio);
      canvas.height = Math.round(H * ratio);
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      g.imageSmoothingQuality = "medium";
      S = tall ? Math.min(W * 0.46, H * 0.24) : Math.min(W * 0.18, H * 0.42);
      bowlW = tall ? Math.min(W * 0.84, H * 0.42) : Math.min(W * 0.42, H * 0.58);
      floor = H * 0.965;
      bowlTop = floor - bowlW * BOWL.ratio;
      packBase = bowlTop + (BOWL.rim + 0.1) * bowlW;
      // The whole pack shows, from under the menu (or the words, on a phone) down to the floor
      const top = tall ? Math.max(H * 0.515, words + 14) : Math.max(104, H * 0.13);
      packW = Math.min(W * (tall ? 0.64 : 0.27), ((H * 0.975 - top) * photos.pack.width) / photos.pack.height);
      bowlScale = tall ? 0.8 : 1;
      packX = W * (tall ? 0.38 : 0.64);
      bowlX = tall ? W * 0.97 - (bowlW * bowlScale) / 2 : Math.min(W * 0.84, W * 0.98 - bowlW / 2);
      return { packX, packY: H * 0.975 - (packW * photos.pack.height) / photos.pack.width / 2, packWidth: packW, bowlWidth: bowlW };
    },
  };
}
export type PhotoScene = Awaited<ReturnType<typeof createPhotoScene>>;
