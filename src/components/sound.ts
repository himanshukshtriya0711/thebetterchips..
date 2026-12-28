let sound: AudioContext | undefined;
const TOUCHES = ["pointerdown", "touchend", "click", "keydown"] as const;

/**
 * Browsers keep the speakers shut until the first click, and opening them can take two seconds.
 * So the first click or key anywhere on the page opens them, before a sound is needed.
 */
export function readySound() {
  if (sound) return;
  try { sound = new AudioContext(); } catch { return; /* no sound on this device */ }
  const at = sound;
  const wake = () => void at.resume().then(() => TOUCHES.forEach((t) => window.removeEventListener(t, wake, true)));
  TOUCHES.forEach((t) => window.addEventListener(t, wake, { capture: true, passive: true }));
}

/** Plays what `make` returns for the device's sample rate, `wait` seconds from now. Returns a way to cut it short. */
export function play(make: (rate: number) => Float32Array<ArrayBuffer>, wait = 0): (() => void) | undefined {
  readySound();
  if (!sound) return;
  const at = sound, asked = performance.now(), samples = make(at.sampleRate);
  const buffer = at.createBuffer(1, samples.length, at.sampleRate), source = at.createBufferSource(), level = at.createGain();
  buffer.copyToChannel(samples, 0);
  source.buffer = buffer;
  source.connect(level).connect(at.destination);
  const start = () => {
    const left = wait - (performance.now() - asked) / 1000;
    // The speakers opened too late for this one: better silent than long after what it belongs to
    if (left > -0.35) source.start(at.currentTime + Math.max(0, left));
  };
  if (at.state === "running") start();
  else at.resume().then(start, () => { /* no sound; everything else still works */ });
  return () => level.gain.setTargetAtTime(0, at.currentTime, 0.02);
}

/** Adds one tick of noise ringing through a short, hard resonance. Times in seconds, tone in hertz. */
export function crack(out: Float32Array, rate: number, at: number, loud: number, fade: number, tone: number, ring: number) {
  const w = (2 * Math.PI * tone) / rate, r = Math.exp((-Math.PI * tone) / ring / rate);
  let y1 = 0, y2 = 0;
  for (let i = Math.floor(at * rate), n = 0; i < out.length && n < fade * 9 * rate; i++, n++) {
    const x = (Math.random() * 2 - 1) * Math.exp(-n / rate / fade), y = x * (1 - r) * 2.4 + 2 * r * Math.cos(w) * y1 - r * r * y2;
    y2 = y1; y1 = y;
    out[i] += (y + x * 0.22) * loud;
  }
}

/** Rounds off the peaks, fades the end and sets the loudest point to `peak`. */
export function finish(out: Float32Array<ArrayBuffer>, rate: number, peak: number) {
  let top = 0;
  for (let i = 0; i < out.length; i++) { out[i] = Math.tanh(out[i] * 1.3) * Math.min(1, (out.length - i) / (rate * 0.03)); top = Math.max(top, Math.abs(out[i])); }
  for (let i = 0; i < out.length; i++) out[i] *= peak / top;
  return out;
}
