// Chapter transitions: a full-stage cover on a sentence boundary, 9-15 frames: cover in fast, full for 1-2 frames, clear
// slower, the next hero already moving underneath. Easiest use: <ChapterLayer> (camera.tsx).
// Kinds:
//   tiles  9 x 16 squircles (120 px pitch), Blue to indigo by row, each scaling in with a diagonal phase from `origin`,
//          then shrinking away the same way. Opaque, no shadows. 6 + 1 + 8 = 15 f.
//   whip   the scene layer leaves left and the next arrives from the right, a Blue edge band with 2 ghost bands at the
//          seam. 4 + 1 + 4 = 9 f.
//   zoom   the scene layer pushes into `origin` while the wallpaper blooms out of it with a Blue rim; the next scene
//          settles from 1.12 under the clear. 5 + 1 + 6 = 12 f.
//   sweep  one tall Liquid Glass slab with a 60 px Blue lead edge crosses right to left; old scene ahead, new behind.
//          5 + 1 + 6 = 12 f.
// The light -> dark act turn is RadialTurn (fx.tsx); it is never a chapter transition.
import React from "react";
import { sys, Mode } from "./tokens";
import { clamp, mix } from "./scope";
import { Glass } from "./primitives";
import { AppleStage, StageVariant } from "./Stage";
import { easeI, easeO } from "./motion";

export type TransitionKind = "tiles" | "whip" | "zoom" | "sweep";
export type TransitionSpec = {
  t: number; kind: TransitionKind; origin?: [number, number] | string; frames?: number; inFrames?: number; hold?: number;
  label?: string; step?: number; color?: string;
};
/** a transition with its resolved times (s): t (first cover frame), full (first full-cover frame), clear (first clearing
 *  frame), end (cover gone) */
export type TransitionWin = TransitionSpec & { origin: [number, number]; inF: number; holdF: number; outF: number; full: number; clear: number; end: number };

const DEF: Record<TransitionKind, [number, number, number]> = { tiles: [6, 1, 8], whip: [4, 1, 4], zoom: [5, 1, 6], sweep: [5, 1, 6] };
const ORIGIN: Record<TransitionKind, [number, number]> = { tiles: [96, 300], whip: [540, 960], zoom: [540, 900], sweep: [1080, 960] };
// measured coverage (measured dot-wipe curve): in 3, 17, 44, 75, 94, 99 % then full; out 82 ... 1 %
const COVER_IN = [0.03, 0.17, 0.44, 0.75, 0.94, 0.99, 1];
const COVER_OUT = [1, 0.82, 0.68, 0.51, 0.34, 0.19, 0.09, 0.03, 0.01, 0];
const sample = (a: number[], u: number) => {
  const x = clamp(u) * (a.length - 1), i = Math.min(a.length - 2, Math.floor(x));
  return a[i] + (a[i + 1] - a[i]) * (x - i);
};

/** resolve {transitions: [...]} (sorted, frame counts and times filled in). origin: [x, y] frame px, else the kind's default. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const transitionWindows = (spec: any, fps = 30): TransitionWin[] =>
  ((spec?.transitions ?? []) as TransitionSpec[]).filter((x) => typeof x.t === "number" && DEF[x.kind]).map((x) => {
    const [i0, h0, o0] = DEF[x.kind];
    const inF = x.inFrames ?? i0, holdF = x.hold ?? h0;
    const outF = Math.max(3, x.frames != null ? x.frames - inF - holdF : o0);
    const full = x.t + inF / fps, clear = full + holdF / fps, end = clear + outF / fps;
    const origin = Array.isArray(x.origin) ? x.origin : ORIGIN[x.kind];
    return { ...x, origin, inF, holdF, outF, full, clear, end };
  }).sort((a, b) => a.t - b.t);

/** coverage 0..1 of a transition at t, with its phase; null outside [t, end) */
export const coverAt = (w: TransitionWin, t: number) => {
  if (t < w.t - 1e-6 || t >= w.end - 1e-6) return null;
  if (t < w.full) { const u = (t - w.t) / (w.full - w.t); return { phase: "in" as const, c: sample(COVER_IN, u), u }; }
  if (t < w.clear) return { phase: "full" as const, c: 1, u: 1 };
  const u = (t - w.clear) / (w.end - w.clear);
  return { phase: "out" as const, c: sample(COVER_OUT, u), u };
};
export const activeTransition = (ws: TransitionWin[], t: number) => {
  for (const w of ws) { const c = coverAt(w, t); if (c) return { w, ...c }; }
  return null;
};

/** start time for a hero's entrance so it is already moving when the cover clears: `lead` frames before the clear */
export const underCover = (w: Pick<TransitionWin, "clear">, lead = 4, fps = 30) => w.clear - lead / fps;

/** caption groups re-timed so the group change lands on the full-cover frame: a group starting inside [t, clear) starts
 *  at `full` instead, and the group before it holds until then */
export const snapCaptions = <G extends { start: number; end: number }>(caps: G[], ws: TransitionWin[]): G[] => {
  if (!ws.length) return caps;
  const out = caps.map((c) => ({ ...c }));
  for (const w of ws) {
    for (let i = 0; i < out.length; i++) {
      const g = out[i];
      if (g.start >= w.t - 1e-3 && g.start < w.clear + 0.05 && Math.abs(g.start - w.full) > 1e-3) {
        g.start = w.full;
        if (i > 0 && out[i - 1].end > w.t - 0.3) out[i - 1].end = w.full;
      }
    }
  }
  return out;
};

/** scene-layer transform for whip / zoom (null otherwise). Transform only. */
export const transitionStageTf = (ws: TransitionWin[], t: number): React.CSSProperties | null => {
  const a = activeTransition(ws, t);
  if (!a) return null;
  const { w, phase, c } = a;
  if (w.kind === "whip") {
    const x = phase === "out" ? 1080 * c : -1080 * c;
    return { transform: `translateX(${x.toFixed(1)}px)` };
  }
  if (w.kind === "zoom") {
    const [ox, oy] = w.origin;
    const s = phase === "out" ? 1 + 0.12 * easeO(c) : 1 + 2.6 * easeI(c);
    return { transform: `scale(${s.toFixed(4)})`, transformOrigin: `${ox}px ${oy}px` };
  }
  return null;
};

const tileCol = (row: number, mode: Mode) => {
  const a = sys("blue", mode), b = sys("indigo", mode);
  const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const A = h(a), B = h(b), u = row / 15;
  return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], u))).join(",")})`;
};

/** the cover itself (tiles / whip band / zoom bloom / sweep slab), frame space, z 3. `stage` = the wallpaper at the
 *  full-cover frame (zoom's ground). */
export const TransitionCover: React.FC<{ ws: TransitionWin[]; t: number; mode: Mode; stage: (t: number) => StageVariant }> = ({ ws, t, mode, stage }) => {
  const a = activeTransition(ws, t);
  if (!a) return null;
  const { w, phase, c } = a;
  const blue = w.color ?? sys("blue", mode);
  const wrap = (child: React.ReactNode) => <div style={{ position: "absolute", inset: 0, zIndex: 3, pointerEvents: "none", overflow: "hidden" }}>{child}</div>;
  if (w.kind === "tiles") {
    const P = 120, [ox, oy] = w.origin, sp = 0.8;
    const far = Math.max(...[[0, 0], [1080, 0], [0, 1920], [1080, 1920]].map(([x, y]) => Math.hypot(x - ox, y - oy)));
    const tiles: React.ReactNode[] = [];
    for (let r = 0; r < 16; r++) for (let q = 0; q < 9; q++) {
      const cx = q * P + P / 2, cy = r * P + P / 2;
      const d = Math.hypot(cx - ox, cy - oy) / far;
      const p = phase === "out" ? clamp(c * (1 + sp) - (1 - d) * sp) : clamp(c * (1 + sp) - d * sp);
      if (p <= 0.002) continue;
      const s = P * 1.2 * (phase === "out" ? easeO(p) : easeO(p) * 1.0);
      tiles.push(<div key={r * 9 + q} style={{ position: "absolute", left: cx - s / 2, top: cy - s / 2, width: s, height: s, borderRadius: s * 0.24, background: tileCol(r, mode) }} />);
    }
    return wrap(tiles);
  }
  if (w.kind === "whip") {
    // the seam between the leaving scene (moving left) and the arriving one (from the right)
    const xe = phase === "out" ? 1080 * c : 1080 * (1 - c);
    const dir = phase === "out" ? -1 : 1; // ghosts trail the motion
    return wrap(<>
      {[0.25, 0.45].map((op, i) => (
        <div key={i} style={{ position: "absolute", top: 0, bottom: 0, left: xe - 22 + dir * (i === 0 ? 120 : 64), width: 44, background: blue, opacity: op }} />
      ))}
      <div style={{ position: "absolute", top: 0, bottom: 0, left: xe - 22, width: 44, background: blue }} />
    </>);
  }
  if (w.kind === "zoom") {
    if (phase === "out") return null;
    const [ox, oy] = w.origin;
    const far = Math.max(...[[0, 0], [1080, 0], [0, 1920], [1080, 1920]].map(([x, y]) => Math.hypot(x - ox, y - oy)));
    const r = mix(0, far + 30, c);
    return wrap(<>
      <div style={{ position: "absolute", inset: 0, clipPath: `circle(${r.toFixed(1)}px at ${ox}px ${oy}px)` }}>
        <AppleStage variant={stage(w.full + 1e-3)} t={t} />
      </div>
      <div style={{ position: "absolute", left: ox - r, top: oy - r, width: 2 * r, height: 2 * r, borderRadius: "50%", boxShadow: `inset 0 0 0 6px ${blue}` }} />
    </>);
  }
  // sweep: slab 1140 wide (1080 + its 60 px lead edge) moving right to left
  const W = 1140;
  const xL = phase === "out" ? 1080 * c - W : 1080 - c * W;
  return wrap(
    <div style={{ position: "absolute", left: xL, top: 0, width: W, height: 1920 }}>
      <Glass w={W} h={1920} r={0} material="thick" continuous={false} shadow={false} edge={false} sheen={0.5} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 60, height: 1920, background: `linear-gradient(90deg, ${blue}, ${blue}00)` }} />
    </div>,
  );
};
