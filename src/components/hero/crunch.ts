import { crack, finish } from "../sound";

/** The sound of a chip breaking, made from scratch: one sharp crack, then a spray of tiny ones, over a short dull knock. Every call sounds a little different. */
export function crunch(rate: number) {
  const out = new Float32Array(Math.ceil(rate * 0.34)), any = Math.random, pitch = 0.88 + any() * 0.26;
  crack(out, rate, 0, 1.5, 0.0045, 2300 * pitch, 2.2);
  crack(out, rate, 0.004, 1.1, 0.003, 4600 * pitch, 3);
  crack(out, rate, 0.021 + any() * 0.008, 0.95, 0.004, 1700 * pitch, 2.5);
  for (let i = 0; i < 46; i++) {
    const t = Math.pow(any(), 1.35);
    crack(out, rate, 0.012 + t * 0.23, (0.15 + any() * any() * 0.85) * Math.pow(1 - t, 0.8), 0.0008 + any() * 0.003, (1300 + any() * 5200) * pitch, 2 + any() * 4);
  }
  for (let i = 0; i < rate * 0.06; i++) {
    const t = i / rate;
    out[i] += 0.3 * Math.sin(2 * Math.PI * (170 * t + 2.2 * (1 - Math.exp(-t * 60)))) * Math.exp(-t / 0.013);
  }
  return finish(out, rate, 0.8);
}
