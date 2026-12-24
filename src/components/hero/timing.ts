// The whole hero runs on one number: progress, measured in screen heights scrolled.
/** Each ingredient takes over the screen with its own backdrop. */
export const INGREDIENTS = [
  { name: "Banana", back: "#f3eadc", ink: "#141212" },
  { name: "Beetroot", back: "#ff8fab", ink: "#5c0b2b" },
  { name: "Peanuts", back: "#f39a1c", ink: "#4a1d0c" },
  { name: "Spinach", back: "#d8ec7c", ink: "#17502a" },
  { name: "Guava", back: "#0f5a43", ink: "#ff8f7a" },
];

export const TIMING = {
  intro: 0.75,
  /** From one ingredient's entrance to the next. */
  step: 1.35,
  enter: 0.45,
  hold: 0.12,
  cut: 0.22,
  fall: 0.85,
  outro: 1,
};

const { intro, step, enter, hold, cut, fall, outro } = TIMING;
export const END = intro + step * 4 + hold + cut + fall + outro;
export const OUTRO_AT = intro + step * 4 + hold + cut + fall * 0.75;

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const ramp = (x: number, a: number, b: number) => clamp01((x - a) / (b - a));
export const smooth = (x: number) => x * x * (3 - 2 * x);

export function ingredientTime(progress: number, k: number) {
  const start = intro - enter + k * step;
  const cutAt = start + enter + hold;
  return {
    enter: ramp(progress, start, start + enter),
    cut: ramp(progress, cutAt, cutAt + cut),
    fall: ramp(progress, cutAt + cut, cutAt + cut + fall),
  };
}
