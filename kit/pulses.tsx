// Pulses and landings. A pulse is 8 frames or fewer on something already on screen, on a landing or a focus word.
//   Pulse      ring / glow / burst at a frame point (punch needs no component: impact(t, at, {dx: 0, rot: 0, s: 0.08}))
//   microKick  the stage kick curve (one-frame attack, ~4-frame decay); StageCamera (camera.tsx) applies it
//   StampIn    a stamp-like slam: 1.6x at 20%, 60%, contact at 1.25x, home in 3 f (opaque content only)
//   hookIn     frame-0 hero oversize (1.13x) settling in 4 frames, no fade-up
//   Drift      transform-only wrapper adding the landed-element drift (scope gain; see driftAt in scope.tsx)
import React from "react";
import { sys } from "./tokens";
import { clamp, mix, useApple, driftAt } from "./scope";

export type PulseKind = "kick" | "punch" | "ring" | "glow" | "burst";
export type PulseSpec = { t: number; kind: PulseKind; el?: string; level?: "micro" | "payoff"; peak?: number; xy?: [number, number]; color?: string; with?: string; r?: number; n?: number };

const seq = (a: number[], f: number) => {
  if (f <= 0) return a[0];
  if (f >= a.length - 1) return a[a.length - 1];
  const i = Math.floor(f), u = f - i;
  return a[i] + (a[i + 1] - a[i]) * u;
};
const rnd = (seed: number) => { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const colorOf = (c: string | undefined, mode: "light" | "dark", dflt = "blue") => {
  const n = c ?? dflt;
  return n.startsWith("#") || n.startsWith("rgb") ? n : sys(n as Parameters<typeof sys>[0], mode);
};

/** stage micro kick: scale step at t for kicks [{t, peak}] (one-frame attack, ~4-frame decay to 20%) */
export const MICRO_TAU = (4 / 30) / Math.log(5);
export const microKick = (kicks: { t: number; peak?: number; pivotXY?: [number, number] }[], t: number, fps = 30) => {
  let v = 0, pivot: [number, number] | undefined;
  for (const k of kicks) {
    const dt = t - (k.t - 1 / fps);
    if (dt < 0 || dt > 0.5) continue;
    const peak = k.peak ?? 0.02;
    const x = dt < 1 / fps ? peak * dt * fps : peak * Math.exp(-(dt - 1 / fps) / MICRO_TAU);
    if (x > v) { v = x; pivot = k.pivotXY; }
  }
  return { step: v, pivot };
};

/** ring / glow / burst at (x, y), frame (or parent) px. color: a system colour name or css; color2 for burst. */
export const Pulse: React.FC<{
  kind: "ring" | "glow" | "burst"; x: number; y: number; t: number; at: number;
  color?: string; color2?: string; r?: number; w?: number; h?: number; n?: number; seed?: number; z?: number; mode?: "light" | "dark";
}> = ({ kind, x, y, t, at, color, color2, r = 70, w, h, n = 12, seed = 1, z, mode }) => {
  const A = useApple({ mode });
  const f = (t - at) * 30;
  const c1 = colorOf(color, A.mode), c2 = colorOf(color2, A.mode, "indigo");
  if (kind === "ring") {
    if (f < 0 || f > 12) return null;
    const u = f / 12, rr = r * mix(1, 2.2, 1 - Math.pow(1 - u, 2.4));
    return <div style={{ position: "absolute", left: x - rr, top: y - rr, width: 2 * rr, height: 2 * rr, borderRadius: "50%", border: `4px solid ${c1}`, opacity: 1 - u, zIndex: z, pointerEvents: "none" }} />;
  }
  if (kind === "glow") {
    if (f < 0 || f > 16) return null;
    const a = f < 6 ? f / 6 : 1 - (f - 6) / 10;
    const W = w ?? 2 * r, H = h ?? 2 * r;
    return <div style={{ position: "absolute", left: x - W / 2, top: y - H / 2, width: W, height: H, borderRadius: Math.min(W, H) * 0.24, zIndex: z, pointerEvents: "none",
      boxShadow: `0 0 ${(40 * a).toFixed(1)}px ${(14 * a).toFixed(1)}px ${c1}` , opacity: clamp(a * 1.2) }} />;
  }
  // burst: 8-14 squircles + four-point glints flying out with gravity over 18 f
  const D = 18;
  if (f < 0 || f > D) return null;
  const N = Math.max(8, Math.min(14, n)), s = f / 30, u = f / D;
  const parts: React.ReactNode[] = [];
  for (let i = 0; i < N; i++) {
    const ang = (i / N) * Math.PI * 2 + (rnd(seed + i) - 0.5) * 0.6 - Math.PI / 2;
    const v = 520 + 420 * rnd(seed * 3 + i);
    const px = x + Math.cos(ang) * v * s * (1 - 0.35 * u), py = y + Math.sin(ang) * v * s * (1 - 0.35 * u) + 0.5 * 2200 * s * s;
    const sz = (12 + 10 * rnd(seed * 7 + i)) * (1 - Math.pow(u, 1.6));
    const col = i % 2 ? c2 : c1;
    const rot = (rnd(seed + i * 5) * 360 + f * 18) % 360;
    parts.push(i % 3 === 2 ? (
      <svg key={i} width={sz * 2} height={sz * 2} viewBox="-10 -10 20 20" style={{ position: "absolute", left: px - sz, top: py - sz, transform: `rotate(${rot}deg)` }}>
        <path d="M0 -10 C1.2 -1.2 1.2 -1.2 10 0 C1.2 1.2 1.2 1.2 0 10 C-1.2 1.2 -1.2 1.2 -10 0 C-1.2 -1.2 -1.2 -1.2 0 -10Z" fill={col} />
      </svg>
    ) : (
      <div key={i} style={{ position: "absolute", left: px - sz / 2, top: py - sz / 2, width: sz, height: sz, borderRadius: sz * 0.3, background: col, transform: `rotate(${rot}deg)` }} />
    ));
  }
  return <div style={{ position: "absolute", left: 0, top: 0, zIndex: z, pointerEvents: "none" }}>{parts}</div>;
};

/** stamp slam without the stamp: {s, o} (scale, opacity) at t for a landing at `at` (contact frame = at + 2 f) */
const STAMP_S = [1.6, 1.42, 1.25, 0.97, 1.015, 1], STAMP_O = [0.2, 0.6, 1];
export const stampIn = (t: number, at: number) => {
  const f = (t - at) * 30;
  if (f < 0) return { s: 1.6, o: 0, contact: at + 2 / 30 };
  return { s: seq(STAMP_S, f), o: seq(STAMP_O, f), contact: at + 2 / 30 };
};
/** StampIn wrapper (opaque content only: it sets opacity). Children positioned inside a w x h box at (x, y) top-left. */
export const StampIn: React.FC<{ t: number; at: number; x: number; y: number; w: number; h: number; z?: number; children: React.ReactNode }> = ({ t, at, x, y, w, h, z, children }) => {
  if (t < at) return null;
  const { s, o } = stampIn(t, at);
  return <div style={{ position: "absolute", left: x, top: y, width: w, height: h, zIndex: z, opacity: o, transform: `scale(${s.toFixed(4)})`, transformOrigin: "50% 50%" }}>{children}</div>;
};

/** hook slam: the frame-0 hero is oversize and settles in 4 frames (scale factor; 1 after) */
const HOOK_S = [1.13, 1.045, 1.017, 1.004, 1];
export const hookIn = (t: number, at = 0) => seq(HOOK_S, (t - at) * 30);

/** landed-element drift wrapper (transform only, safe around Glass). gain defaults to the scope's drift gain
 *  (<AppleScope drift>), so it is inert until drift is turned on. `since` = when the entrance has settled. */
export const Drift: React.FC<{ t: number; seed?: number; since?: number; gain?: number; cx?: number; cy?: number; children: React.ReactNode }> = ({ t, seed = 0, since = -99, gain, cx = 540, cy = 960, children }) => {
  const A = useApple();
  const g = gain ?? A.drift;
  if (!g) return <>{children}</>;
  const d = driftAt(t, seed, g, since);
  return <div style={{ position: "absolute", inset: 0, transform: `translate(${d.dx.toFixed(2)}px, ${d.dy.toFixed(2)}px) rotate(${d.rot.toFixed(3)}deg)`, transformOrigin: `${cx}px ${cy}px` }}>{children}</div>;
};
