// 3D turns under a shared perspective (1100 px; tilt-in rotY -15 deg, exit rotX 25-35 deg, hop rotY 35-45 deg).
// Glass-safe by construction: no `perspective`, `transform-style: preserve-3d`, `backface-visibility`, opacity or filter
// on any wrapper. The shared vanishing point is folded into each element's own transform
// (translate(V - c) perspective(P) translate(c - V) rotate...), so siblings share one perspective without a 3D parent,
// and a Flip swaps front / back content at 90 deg (edge-on) instead of relying on backface culling.
// Limits: nested 3D must compose angles in one transform (no preserve-3d); overlap follows DOM order / z, not depth.
import React, { createContext, useContext } from "react";
import { clamp, mix } from "./scope";
import { FPS, pr, ease, easeO, motionAt } from "./motion";
import type { MotionName } from "./motion";

type Persp = { p: number; v: [number, number] | null };
const PCtx = createContext<Persp>({ p: 1100, v: null });
/** Shared perspective for every Flip / Tilt3D inside: distance `p` px (1100) and vanishing point `v` in FRAME px
 *  (default: each element's own centre). Adds no wrapper element. */
export const Perspective: React.FC<{ p?: number; v?: [number, number]; children: React.ReactNode }> = ({ p = 1100, v, children }) => (
  <PCtx.Provider value={{ p, v: v ?? null }}>{children}</PCtx.Provider>
);

type Box = { x: number; y: number; w: number; h: number };
/** CSS transform for a box (frame px) rotated rx / ry / rz deg (+ scale) about its centre under perspective P */
export const persp3d = (b: Box, rx: number, ry: number, rz = 0, s = 1, P: Persp = { p: 1100, v: null }) => {
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  const [vx, vy] = P.v ?? [cx, cy];
  const dx = vx - cx, dy = vy - cy;
  return `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) perspective(${P.p}px) translate(${(-dx).toFixed(2)}px, ${(-dy).toFixed(2)}px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg) rotateZ(${rz.toFixed(3)}deg) scale(${s.toFixed(4)})`;
};

export type FlipProps = Box & {
  t: number;
  /** flip start (s) */ at: number;
  /** frames for the half-turn (9) */ frames?: number;
  /** "y" = turn about the vertical axis (card / window flip), "x" = tumble */ axis?: "x" | "y";
  /** direction: 1 or -1 */ dir?: 1 | -1;
  /** content drawn at (0,0,w,h) before / after the turn */ front: React.ReactNode; back: React.ReactNode;
  /** scale dip at edge-on (0.06) so the turn reads as depth */ dip?: number;
  z?: number;
};
/** 180 deg card flip, front -> back, swapping content at 90 deg. */
export const Flip: React.FC<FlipProps> = ({ t, at, frames = 9, axis = "y", dir = 1, front, back, dip = 0.06, z, ...b }) => {
  const P = useContext(PCtx);
  const p = ease(pr(t, at, at + frames / FPS));
  const showBack = p >= 0.5;
  const ang = (showBack ? 180 * p - 180 : 180 * p) * dir;
  const s = 1 - dip * Math.sin(Math.PI * p);
  const tf = axis === "y" ? persp3d(b, 0, ang, 0, s, P) : persp3d(b, ang, 0, 0, s, P);
  return (
    <div data-role="flip" style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, zIndex: z, transform: tf, transformOrigin: "50% 50%" }}>
      {showBack ? back : front}
    </div>
  );
};

export type Tilt3DProps = Box & {
  t: number;
  /** entry (s); nothing is drawn before it */ at?: number;
  /** entry curve ("pop" peaks in 3 frames) */ spring?: MotionName;
  /** entry starts from this tilt / offset (default tilt-in: ry -15) */ from?: { rx?: number; ry?: number; rz?: number; dy?: number; s?: number };
  /** resting tilt (0) */ rest?: { rx?: number; ry?: number; rz?: number };
  /** exit: tips away to `outTo` (default exit rx 30) over outFrames (6) */ out?: number; outFrames?: number;
  outTo?: { rx?: number; ry?: number; dy?: number; s?: number };
  /** held turns [t, rx, ry] eased over turnFrames (8), e.g. a doc hop [[2.1, 0, 40], [2.6, 0, 0]] */
  turns?: [number, number, number][]; turnFrames?: number;
  z?: number;
  /** children, or a function of the entry/exit opacity `o` (pass it to Glass's own `opacity`; never to a wrapper) */
  children: React.ReactNode | ((s: { e: number; o: number }) => React.ReactNode);
};
/** Tilt-in / held turns / tip-out under the shared perspective. Never applies opacity itself (Glass-safe). */
export const Tilt3D: React.FC<Tilt3DProps> = ({ t, at = -99, spring = "pop", from = { ry: -15, dy: 40, s: 0.94 }, rest = {}, out, outFrames = 6, outTo = { rx: 30, dy: 60, s: 0.9 },
  turns = [], turnFrames = 8, z, children, ...b }) => {
  const P = useContext(PCtx);
  if (t < at) return null;
  const e = motionAt(t - at, spring);
  let rx = mix(from.rx ?? 0, rest.rx ?? 0, e), ry = mix(from.ry ?? 0, rest.ry ?? 0, e);
  const rz = mix(from.rz ?? 0, rest.rz ?? 0, e);
  let dy = (1 - e) * (from.dy ?? 0), s = mix(from.s ?? 1, 1, e), o = clamp(e * 3);
  let px = rest.rx ?? 0, py = rest.ry ?? 0;
  for (const k of turns) {
    const q = easeO(pr(t, k[0], k[0] + turnFrames / FPS));
    rx += (k[1] - px) * q; ry += (k[2] - py) * q; px = k[1]; py = k[2];
  }
  if (out != null && t >= out) {
    const q = ease(pr(t, out, out + outFrames / FPS));
    if (q >= 1) return null;
    rx += (outTo.rx ?? 0) * q; ry += (outTo.ry ?? 0) * q; dy += (outTo.dy ?? 0) * q; s *= mix(1, outTo.s ?? 1, q); o *= 1 - q;
  }
  const body = typeof children === "function" ? children({ e, o }) : children;
  return (
    <div data-role="tilt3d" style={{ position: "absolute", left: b.x, top: b.y + dy, width: b.w, height: b.h, zIndex: z, transform: persp3d({ ...b, y: b.y + dy }, rx, ry, rz, s, P), transformOrigin: "50% 50%" }}>
      {body}
    </div>
  );
};
