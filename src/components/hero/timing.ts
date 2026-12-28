// The whole hero runs on one number: progress, measured in screen heights scrolled.
// All ingredients arrive together, are cut in one go and drop into the bowl, then the pack rises out of it.
export const TIMING = { intro: 0.75, enter: 0.36, cut: 1.2, fall: 1.42 };
export const OUTRO_AT = 2.3;
export const END = 3.25;
/** Seconds between the press and the crunch: the chip flies up and bends first. */
export const SNAP = 0.3;

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const ramp = (x: number, a: number, b: number) => clamp01((x - a) / (b - a));
export const smooth = (x: number) => x * x * (3 - 2 * x);

/** `k` only adds a small ripple, so five cuts read as one quick run of the knife. */
export function ingredientTime(progress: number, k: number) {
  const enter = TIMING.enter + k * 0.04, cut = TIMING.cut + k * 0.01, fall = TIMING.fall + k * 0.05;
  return {
    enter: ramp(progress, enter, enter + 0.5),
    cut: ramp(progress, cut, cut + 0.22),
    splash: ramp(progress, cut + 0.03, cut + 0.5),
    fall: ramp(progress, fall, fall + 0.8),
  };
}
