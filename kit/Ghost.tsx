// Ghost: crisp ghost-copy trail for fast moves (2-3 crisp copies one frame apart, never a blur). Everything is a pure
// function of time, so a trail is the same render at t - 1 f and t - 2 f. PARTS and OPAQUE cards only: the copies carry
// an opacity wrapper, and opacity on an ancestor kills a Glass's backdrop blur. For a glass card, ghost an opaque stand-in.
import React from "react";
import { FPS } from "./motion";

export type GhostProps = {
  t: number;
  /** draw the subject at time tt (the same JSX you would write with t) */
  render: (tt: number) => React.ReactNode;
  /** copies behind the subject (2) */
  copies?: number;
  /** frames between copies (1) */
  gap?: number;
  /** opacity of each copy, nearest first (.45, .25, .15) */
  ops?: number[];
  /** copies show only inside [t0, t1] (the fast move) ... */
  when?: [number, number];
  /** ... and/or only while the subject's position moves at least minSpeed px/frame (8) */
  pos?: (tt: number) => [number, number];
  minSpeed?: number;
};

/** Subject plus `copies` crisp copies at t - gap, t - 2 gap frames, drawn behind it. */
export const Ghost: React.FC<GhostProps> = ({ t, render, copies = 2, gap = 1, ops = [0.45, 0.25, 0.15], when, pos, minSpeed = 8 }) => {
  let on = true;
  if (when) on = t >= when[0] && t <= when[1];
  if (on && pos) {
    const a = pos(t), b = pos(t - 1 / FPS);
    on = Math.hypot(a[0] - b[0], a[1] - b[1]) >= minSpeed;
  }
  const ghosts: React.ReactNode[] = [];
  if (on) {
    for (let i = copies; i >= 1; i--) {
      ghosts.push(
        <div key={i} data-role="ghost" style={{ position: "absolute", inset: 0, opacity: ops[i - 1] ?? ops[ops.length - 1], pointerEvents: "none" }}>
          {render(t - (i * gap) / FPS)}
        </div>,
      );
    }
  }
  return <>{ghosts}{render(t)}</>;
};
