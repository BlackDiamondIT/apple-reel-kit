// Motion helpers for the rule book: snappy hero pops, receiver punches, landing settles, exits, typing, and the
// Instagram Reels safe zones. Everything is a pure function of time t (seconds), so every frame renders the same way
// every time. Authoring is in 30 fps frames; a 60 fps composition just samples finer.
import { springAt, clamp, mix, easeInOut } from "./scope";

export const FPS = 30;
/** n frames at 30 fps, in seconds */
export const fr = (n: number, fps = FPS) => n / fps;
/** 0..1 linear progress of t over [a, b] */
export const pr = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
/** cubic eases on 0..1 */
export const ease = easeInOut;
export const easeO = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const easeI = (x: number) => Math.pow(clamp(x), 3);
/** squash / stretch from a landing spring value s (overshoot past 1 = squash) */
export const squashOf = (s: number, k = 0.06) => { const q = clamp((s - 1) * 0.6, 0, k); return { sx: 1 + q * 0.6, sy: 1 - q }; };
/** integer count from `from` to `to` over [at, at + dur] (rounds toward `from`) */
export const countAt = (t: number, from: number, to: number, at: number, dur: number, curve: (x: number) => number = easeO) => {
  const v = mix(from, to, curve(clamp((t - at) / dur)));
  return to >= from ? Math.floor(v + 1e-6) : Math.ceil(v - 1e-6);
};
let _ctx: CanvasRenderingContext2D | null = null;
/** width (px) of `s` in InterV at `px` (canvas measure; needs useInterReady() first). Falls back to 0.56 em per char. */
export const textW = (s: string, px: number, weight = 600, tracking = 0) => {
  try {
    if (!_ctx) _ctx = document.createElement("canvas").getContext("2d");
    if (_ctx) { _ctx.font = `${weight} ${px}px InterV`; return _ctx.measureText(s).width + tracking * px * s.length; }
  } catch { /* fall through */ }
  return s.length * px * 0.56;
};
const easeOQ = (x: number) => 1 - (1 - x) * (1 - x);

// ---------- authored pops ----------
// The iOS springs (snappy / bouncy, 0.5 s) peak near frame 10: perfect for secondary UI, but a hero landing on them
// reads as float. Hero entrances use an authored overshoot instead: peak in `peak` frames at 1 + over, home in `home`.
export type PopShape = { peak: number; over: number; home: number; under?: number };
export const POPS = {
  /** hero / card entrance: peak at frame 3 at +8%, home by frame 10 */
  pop: { peak: 3, over: 0.08, home: 7 },
  /** cut-in or receiver punch: +32% at frame 3, a 5% dip, settled by ~frame 11 */
  kickPop: { peak: 3, over: 0.32, home: 8, under: 0.05 },
  /** chips and small parts: +4% at frame 4, home by frame 12 */
  popSoft: { peak: 4, over: 0.04, home: 8 },
} satisfies Record<string, PopShape>;
export type PopName = keyof typeof POPS;

/** 0 -> 1 + over -> (1 - under) -> 1; dt = seconds since the trigger; 0 before it. Use as a scale. */
export const popAt = (dt: number, shape: PopName | PopShape = "pop") => {
  if (dt <= 0) return 0;
  const P: PopShape = typeof shape === "string" ? POPS[shape] : shape;
  const f = dt * FPS, top = 1 + P.over;
  if (f <= P.peak) return top * easeOQ(f / P.peak);
  const q = (f - P.peak) / P.home;
  if (q >= 1) return 1;
  if (!P.under) return 1 + P.over * (1 - easeInOut(q));
  return q < 0.6 ? mix(top, 1 - P.under, easeInOut(q / 0.6)) : mix(1 - P.under, 1, easeO((q - 0.6) / 0.4));
};
/** any named curve: a pop shape or an iOS spring name */
export type MotionName = PopName | "smooth" | "snappy" | "bouncy" | "sheet" | "gentle" | "quick";
export const motionAt = (dt: number, name: MotionName) => (name in POPS ? popAt(dt, name as PopName) : springAt(dt, name as "smooth"));

// ---------- landings and hits ----------
/** damped swing after something lands on a pin, hook or pivot (deg or px; 0 before `at`); gone in ~20 frames */
export const settle = (t: number, at: number, { amp = 3, period = 0.47, decay = 4.5 }: { amp?: number; period?: number; decay?: number } = {}) => {
  const d = t - at;
  if (d <= 0 || d * decay > 7) return 0;
  return amp * Math.exp(-decay * d) * Math.sin((2 * Math.PI * d) / period);
};
/** a hit at `at` knocks the receiver: 1-frame attack, then a damped settle (~10 frames).
 *  Receiver punch ("pulse: punch"): impact(t, at, { dx: 0, rot: 0, s: 0.08 }). Returns offsets and a scale multiplier. */
export const impact = (t: number, at: number, { dx = 23, dy = 0, rot = -3.4, s = 0, tau = 0.09, period = 0.36 }: { dx?: number; dy?: number; rot?: number; s?: number; tau?: number; period?: number } = {}) => {
  const d = t - at, f1 = 1 / FPS;
  let k = 0;
  if (d > 0 && d < f1) k = d / f1;
  else if (d >= f1 && d < f1 + tau * 8) k = Math.exp(-(d - f1) / tau) * Math.cos((2 * Math.PI * (d - f1)) / period);
  return { dx: dx * k, dy: dy * k, rot: rot * k, s: 1 + s * k, k };
};
/** child follows its parent's curve `frames` late at `gain` x its displacement (follow-through) */
export const lag = (f: (t: number) => number, t: number, frames = 2, gain = 1.3, rest = 0) => rest + gain * (f(t - frames / FPS) - rest);

// ---------- entrances and exits ----------
/** secondary UI entry: scale .94 -> 1 plus `travel` px rise on an iOS spring */
export const uiIn = (t: number, at: number, travel = 50, name: "snappy" | "bouncy" | "smooth" = "snappy") => {
  const e = springAt(t - at, name);
  return { e, s: mix(0.94, 1, e), dy: (1 - e) * travel, o: clamp(e * 2) };
};
/** standard exit: scale to .85 and fade over `frames` (6) from `out` */
export const exitAt = (t: number, out?: number, frames = 6) => {
  if (out == null || t < out) return { s: 1, o: 1, gone: false };
  const p = clamp((t - out) / fr(frames));
  return { s: mix(1, 0.85, easeO(p)), o: 1 - p, gone: p >= 1 };
};

// ---------- step machines (life inside the hero) ----------
/** characters of `text` typed by time t at `cps` characters per second from `at` */
export const typed = (text: string, t: number, at: number, cps: number) => text.slice(0, clamp(Math.floor((t - at) * cps), 0, text.length));
/** 0..1..0 hump at `at` over `dur` seconds (glows, flashes) */
export const bump = (t: number, at: number, dur = 0.25) => (t < at || t > at + dur ? 0 : Math.sin((Math.PI * (t - at)) / dur));
/** caret blink: solid while typing, then 1 s blink */
export const caretOn = (t: number, typingEndsAt: number) => t < typingEndsAt || Math.floor((t - typingEndsAt) * 2) % 2 === 0;

// ---------- Instagram Reels safe zones (1080x1920) ----------
// Text, card edges and UI panels stay inside x 96-984. Nothing readable in y 0-108 or 176-250 (the app's top row).
// Eyebrow ink y 112-166. Caption at x 96, y 256, w 888 (cap top >= 266), two lines at most. Below y 960 no text right
// of x 888 (the like/comment rail). No text below y 1680 (caption and audio overlay). Only wallpaper and bleeding
// parts may sit at x < 51 or x > 1029 (side crop on some phones).
export const SAFE = {
  frame: { w: 1080, h: 1920 },
  x0: 96, x1: 984,
  sideCrop: [51, 1029] as [number, number],
  topRow: [176, 250] as [number, number],
  statusBar: [0, 108] as [number, number],
  eyebrow: { y0: 112, y1: 166 },
  caption: { x: 96, y: 256, w: 888, capTopMin: 266 },
  rightRail: { x0: 888, y0: 960 },
  bottomOverlayY: 1680,
  minTextPx: 28,
} as const;
/** clamp a box's left edge and width into the safe side margins */
export const fitX = (x: number, w: number) => { const x0 = Math.max(SAFE.x0, x); return { x: x0, w: Math.min(w, SAFE.x1 - x0) }; };
