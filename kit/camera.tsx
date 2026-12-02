// Camera and chapter layers. The wallpaper holds still; the camera feel comes from the STAGE layer only:
//   StageCamera   stage kicks (micro +1.5-2.5% on hero landings, payoff +3-5%) and plane nudges (the whole scene shifts
//                 3-18 px in 4-11 frames, then holds). Transform only, so Glass inside keeps its blur.
//   ChapterLayer  scenes + chapter transition covers (tiles / whip / zoom / sweep) in one wrapper.
// Put AppleStage OUTSIDE these, and captions / the chapter chip ABOVE them (they stay put).
import React from "react";
import { Mode } from "./tokens";
import { clamp } from "./scope";
import { SAFE } from "./motion";
import { microKick } from "./pulses";
import { StageVariant } from "./Stage";
import { TransitionSpec, transitionWindows, transitionStageTf, TransitionCover } from "./transitions";

export type Kick = { t: number; peak?: number; pivot?: [number, number] };
export type Nudge = { t: number; dx: number; dy: number; zoom?: number; dur?: number };

/** largest uniform kick step (scale - 1) about pivot x that keeps content at x 96 / 984 inside the side crop (51 / 1029) */
export const kickCap = (px: number) => (SAFE.x0 - SAFE.sideCrop[0]) / Math.max(1, px - SAFE.x0, SAFE.x1 - px);
/** quick out, soft settle, then a dead hold */
export const nudgeEase = (u: number) => { const v = clamp(u); return 1 - Math.pow(1 - v, 4) * (1 + 4 * v); };
/** accumulated plane offset at t from explicit nudges */
export const nudgeAt = (track: Nudge[], t: number) => {
  let x = 0, y = 0, s = 1;
  for (const n of track) {
    if (t <= n.t) break;
    const p = nudgeEase((t - n.t) / (n.dur ?? 0.2));
    x += n.dx * p; y += n.dy * p; s *= 1 + (n.zoom ?? 0) * p;
  }
  return { x, y, s };
};

/** Kicks: peak = scale step (0.02 micro, 0.035-0.05 payoff), pivot = the landing point (default 540, 900).
 *  Nudges: keep held offsets within about +-14 px / +-2.5%, never during a transition or within 0.25 s of a kick. */
export const StageCamera: React.FC<{ t: number; kicks?: Kick[]; nudges?: Nudge[]; children: React.ReactNode }> = ({ t, kicks = [], nudges = [], children }) => {
  const k = microKick(kicks.map((q) => ({ t: q.t, peak: q.peak, pivotXY: q.pivot })), t);
  const pv = k.pivot ?? [540, 900];
  const step = Math.min(k.step, kickCap(pv[0]));
  const n = nudgeAt([...nudges].sort((a, b) => a.t - b.t), t);
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${n.x.toFixed(2)}px, ${n.y.toFixed(2)}px) scale(${n.s.toFixed(5)})`, transformOrigin: "540px 900px" }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${(1 + step).toFixed(5)})`, transformOrigin: `${pv[0]}px ${pv[1]}px` }}>{children}</div>
    </div>
  );
};

/** Scenes plus their chapter covers. `transitions[].t` = first cover frame (s); swap scenes at that window's `full` time
 *  (transitionWindows({transitions})[i].full) and start the next hero ~4 frames before `clear` (underCover). */
export const ChapterLayer: React.FC<{ t: number; transitions: TransitionSpec[]; mode?: Mode; stage?: (t: number) => StageVariant; children: React.ReactNode }> = ({
  t, transitions, mode = "light", stage = () => (mode === "dark" ? "dusk" : "light"), children,
}) => {
  const ws = transitionWindows({ transitions });
  const tf = transitionStageTf(ws, t);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, ...(tf ?? {}) }}>{children}</div>
      <TransitionCover ws={ws} t={t} mode={mode} stage={stage} />
    </>
  );
};
