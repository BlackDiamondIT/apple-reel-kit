// The one light -> dark act turn. Pure function of t (seconds), same clock as the rest of the kit.
// Chapter covers live in transitions.tsx / camera.tsx; ring, glow and burst pulses in pulses.tsx.
import React from "react";
import { sys } from "./tokens";
import { useTime, clamp } from "./scope";

// ---------- the turn: one light -> dark act change ----------
// A dark scene blooms as a circle out of an on-screen object at (cx, cy): radius 0 to full cover in 6 frames with a
// soft 60 px Blue-to-indigo edge, then the edge relaxes over 9 frames. Use it ONCE per reel, right before the payoff.
// Note: the dark scene is clipped (clip-path) only during the 6 growing frames, so Glass inside it shows no blur for
// those frames; after that the clip is removed and the glass is normal.
export const RadialTurn: React.FC<{ at: number; t?: number; cx: number; cy: number; light: React.ReactNode; dark: React.ReactNode; w?: number; h?: number }> = ({
  at, t: tIn, cx, cy, light, dark, w = 1080, h = 1920,
}) => {
  const t = useTime(tIn);
  const f = (t - at) * 30;
  if (f <= 0) return <>{light}</>;
  const full = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) + 80;
  const grow = clamp(f / 6);
  const r = full * (1 - Math.pow(1 - grow, 2));
  const edge = grow < 1 ? 1 : 1 - clamp((f - 6) / 9);
  const covering = grow < 1;
  return (
    <>
      {covering ? light : null}
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, clipPath: covering ? `circle(${r.toFixed(1)}px at ${cx}px ${cy}px)` : undefined }}>{dark}</div>
      {edge > 0.01 ? (
        <div style={{ position: "absolute", left: cx - r - 30, top: cy - r - 30, width: 2 * r + 60, height: 2 * r + 60, borderRadius: "50%", pointerEvents: "none", zIndex: 800,
          boxShadow: `0 0 60px 30px ${sys("blue", "dark")}, inset 0 0 60px 20px ${sys("indigo", "dark")}`, opacity: edge }} />
      ) : null}
    </>
  );
};
