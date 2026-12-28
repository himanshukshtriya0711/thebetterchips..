import { crack, finish, play } from "../sound";

/** A plastic pouch being picked up and set down, made from scratch: hundreds of tiny crackles in two squeezes, with a soft landing. */
export function rustle(rate: number) {
  const out = new Float32Array(Math.ceil(rate * 0.62)), any = Math.random, pitch = 0.9 + any() * 0.2, land = 0.27 + any() * 0.04;
  // How hard the plastic is being squeezed: once in the hand, once more as it lands
  const squeeze = (t: number) => Math.exp(-(((t - 0.09) / 0.065) ** 2)) + 0.85 * (t > land - 0.02 ? Math.exp(-(t - land + 0.02) / 0.085) : 0) + 0.1 * Math.exp(-t * 4);
  for (let i = 0; i < 620; i++) {
    const t = any() * 0.56, hard = squeeze(t);
    if (any() > hard) continue;
    // Mostly faint ticks and now and then a loud fold
    const loud = any() < 0.07 ? 0.8 + any() * 0.6 : 0.06 + any() ** 3 * 0.5;
    crack(out, rate, t, loud * (0.4 + 0.6 * hard), 0.0003 + any() * 0.0012, (2600 + any() * 6400) * pitch, 1.5 + any() * 2.5);
  }
  // Thin film sliding over itself
  let low = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / rate, x = any() * 2 - 1;
    low += (x - low) * 0.35;
    out[i] += (x - low) * 0.035 * squeeze(t);
    if (t > land) out[i] += 0.32 * Math.sin(2 * Math.PI * 118 * (t - land)) * Math.exp(-(t - land) / 0.028);
  }
  return finish(out, rate, 0.62);
}

let hush: (() => void) | undefined;
/** Pressing quickly cuts the last one short instead of piling them up. */
export function playRustle() {
  hush?.();
  hush = play(rustle);
}
