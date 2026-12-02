// Dynamic Island: idle pill (126x37 pt) -> compact live activity (lead | island | trail) -> expanded (371 x 84-160 pt),
// shape morphs on Apple's bouncy spring; content cross-fades with a small blur so it reads as one liquid object.
import React from "react";
import { RADII } from "./tokens";
import { useApple, useTime, springAt, mix, clamp } from "./scope";

const IDLE = { w: 126, h: 37 };
const COMPACT_SIDE = 52.33;

export const DynamicIsland: React.FC<{
  t?: number; cx?: number; y?: number; compactAt?: number; expandAt?: number; collapseAt?: number; endAt?: number;
  lead?: React.ReactNode; trail?: React.ReactNode; expanded?: React.ReactNode; expandedW?: number; expandedH?: number; rim?: boolean;
}> = ({ t: tIn, cx, y, compactAt, expandAt, collapseAt, endAt, lead, trail, expanded, expandedW = 371, expandedH = 160, rim = false }) => {
  const A = useApple();
  const t = useTime(tIn);
  const sp = (at?: number) => (at == null ? 0 : springAt(t - at, "bouncy"));
  const a = sp(compactAt) - sp(endAt); // compact amount
  const b = sp(expandAt) - sp(collapseAt); // expanded amount
  const compactW = IDLE.w + 2 * COMPACT_SIDE;
  const wPt = IDLE.w + (compactW - IDLE.w) * a + (expandedW - compactW) * b;
  // slight vertical squash while it stretches sideways (liquid feel), then height grows to expanded
  const squash = 1 - 0.06 * Math.max(0, Math.sin(Math.PI * clamp(a)) * (1 - clamp(b)));
  const hPt = (IDLE.h + (expandedH - IDLE.h) * b) * squash;
  const rPt = Math.min(hPt / 2, mix(IDLE.h / 2, RADII.islandExpanded, clamp(b)));
  const W = A.p(wPt), H = A.p(hPt), R = A.p(rPt);
  const X = (cx ?? A.frame.w / 2) - W / 2;
  const Y = y ?? A.p(11);
  const compactO = clamp(a * 1.6 - 0.5) * clamp(1 - b * 3);
  const expO = clamp((b - 0.45) / 0.45);
  return (
    <div style={{ position: "absolute", left: X, top: Y, width: W, height: H, borderRadius: R, background: "#000", overflow: "hidden", zIndex: 500,
      boxShadow: rim ? `inset 0 0 0 ${Math.max(1, A.p(0.6))}px rgba(255,255,255,.10), 0 ${A.p(6)}px ${A.p(24)}px rgba(0,0,0,.25)` : undefined }}>
      {compactO > 0.01 ? (
        <>
          <div style={{ position: "absolute", left: A.p(10), top: 0, height: H, display: "flex", alignItems: "center", opacity: compactO }}>{lead}</div>
          <div style={{ position: "absolute", right: A.p(12), top: 0, height: H, display: "flex", alignItems: "center", opacity: compactO }}>{trail}</div>
        </>
      ) : null}
      {expO > 0.01 ? (
        <div style={{ position: "absolute", left: 0, top: 0, width: A.p(expandedW), height: A.p(expandedH), opacity: expO, filter: expO < 0.98 ? `blur(${(1 - expO) * A.p(4)}px)` : undefined,
          transform: `translateX(${(W - A.p(expandedW)) / 2}px) scale(${mix(0.94, 1, expO)})`, transformOrigin: "50% 0%" } as React.CSSProperties}>
          {expanded}
        </div>
      ) : null}
    </div>
  );
};
