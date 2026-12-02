// iPhone-like frame (our own drawing: titanium rim, black bezel, 55 pt screen corners, status bar, island, home
// indicator). Hosts any content: children render inside an AppleScope whose pt factor = screen width / 402 pt and
// whose frame = the screen, so every kit component placed inside lays out in phone points automatically.
import React from "react";
import { Mode, RADII } from "./tokens";
import { AppleScope, useApple, useTime } from "./scope";
import { AppleStage, StageVariant } from "./Stage";

export const SCREEN_PT = { w: 402, h: 874 };

export const StatusBar: React.FC<{ time?: string; mode?: Mode; battery?: number }> = ({ time = "9:41", mode, battery = 0.82 }) => {
  const A = useApple({ mode });
  const ink = A.dark ? "#fff" : "#000";
  const cy = A.p(29.5);
  const p = A.p;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: A.frame.w, height: p(54), zIndex: 400, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: p(30), width: p(76), top: cy - p(11), height: p(22), textAlign: "center", fontSize: p(17), lineHeight: `${p(22)}px`, fontWeight: 600, letterSpacing: "-0.02em", color: ink }}>{time}</div>
      <svg width={p(80)} height={p(14)} viewBox="0 0 80 14" style={{ position: "absolute", left: A.frame.w - p(30) - p(80), top: cy - p(7) }}>
        {/* cellular */}
        {[0, 1, 2, 3].map((i) => <rect key={i} x={i * 4.6} y={9 - i * 2.6} width={3} height={3.4 + i * 2.6} rx={0.9} fill={ink} />)}
        {/* wifi */}
        <g transform="translate(26.5 1)" fill={ink}>
          <path d="M7.7 11.6l2.1-2.2a3 3 0 0 0-4.2 0z" />
          <path d="M3.9 7.8l1.2 1.2a3.7 3.7 0 0 1 5.2 0l1.2-1.2a5.4 5.4 0 0 0-7.6 0z" />
          <path d="M1.4 5.3l1.2 1.2a7.2 7.2 0 0 1 10.2 0l1.2-1.2a8.9 8.9 0 0 0-12.6 0z" />
          <path d="M-1 2.8l1.2 1.2a10.6 10.6 0 0 1 15 0L16.4 2.8a12.3 12.3 0 0 0-17.4 0z" />
        </g>
        {/* battery */}
        <g transform="translate(50 1)">
          <rect x={0.5} y={0.5} width={24} height={12} rx={3.8} fill="none" stroke={ink} strokeOpacity={0.4} />
          <rect x={2.2} y={2.2} width={20.6 * battery} height={8.6} rx={2.4} fill={ink} />
          <path d="M26 4.6v4a2.2 2.2 0 0 0 0-4z" fill={ink} fillOpacity={0.45} />
        </g>
      </svg>
    </div>
  );
};

export const Phone: React.FC<{
  x: number; y: number; width?: number; mode?: Mode; wallpaper?: StageVariant | string | React.ReactNode; time?: string; t?: number;
  island?: React.ReactNode | false; statusBar?: boolean; homeIndicator?: boolean; children?: React.ReactNode; rotate?: number; scale?: number; shadow?: boolean;
}> = ({ x, y, width = 760, mode = "light", wallpaper = "light", time = "9:41", t: tIn, island, statusBar = true, homeIndicator = true, children, rotate = 0, scale = 1, shadow = true }) => {
  const t = useTime(tIn);
  const rim = width * 0.012, bezel = width * 0.022;
  const sw = width - 2 * (rim + bezel);
  const pt = sw / SCREEN_PT.w;
  const sh = SCREEN_PT.h * pt;
  const H = sh + 2 * (rim + bezel);
  const sr = RADII.phoneScreen * pt;
  const or = sr + rim + bezel;
  const isStage = typeof wallpaper === "string" && ["light", "dark", "vivid", "dusk"].indexOf(wallpaper) >= 0;
  const btn = (side: "l" | "r", top: number, len: number) => (
    <div style={{ position: "absolute", [side === "l" ? "left" : "right"]: -width * 0.006, top: top * pt, width: width * 0.01, height: len * pt, borderRadius: width * 0.004,
      background: "linear-gradient(90deg, #3a3b3f, #8d8f95 50%, #3a3b3f)" } as React.CSSProperties} />
  );
  return (
    <div style={{ position: "absolute", left: x, top: y, width, height: H, transform: `rotate(${rotate}deg) scale(${scale})`, transformOrigin: "50% 50%" }}>
      {btn("l", 118, 32)}{btn("l", 175, 62)}{btn("l", 252, 62)}{btn("r", 205, 96)}
      {shadow ? <div style={{ position: "absolute", inset: 0, borderRadius: or, boxShadow: `0 ${width * 0.05}px ${width * 0.12}px rgba(0,0,0,.28), 0 ${width * 0.01}px ${width * 0.025}px rgba(0,0,0,.2)` }} /> : null}
      {/* titanium rim */}
      <div style={{ position: "absolute", inset: 0, borderRadius: or, background: "linear-gradient(135deg, #9a9ca1 0%, #4a4c51 22%, #2b2c30 50%, #55575c 78%, #a4a6ab 100%)" }} />
      <div style={{ position: "absolute", inset: rim * 0.45, borderRadius: or - rim * 0.45, background: "linear-gradient(135deg, #2c2d31, #17181b 50%, #2c2d31)" }} />
      {/* bezel */}
      <div style={{ position: "absolute", inset: rim, borderRadius: or - rim, background: "#050506" }} />
      {/* screen */}
      <div style={{ position: "absolute", left: rim + bezel, top: rim + bezel, width: sw, height: sh, borderRadius: sr, overflow: "hidden", background: !isStage && typeof wallpaper === "string" ? wallpaper : "#000", isolation: "isolate" }}>
        <AppleScope mode={mode} pt={pt} frame={{ w: sw, h: sh }}>
          {isStage ? <AppleStage variant={wallpaper as StageVariant} t={t} w={sw} h={sh} /> : typeof wallpaper === "string" ? null : wallpaper}
          {children}
          {statusBar ? <StatusBar time={time} mode={mode} /> : null}
          {island === false ? null : island ?? <div style={{ position: "absolute", left: (sw - 126 * pt) / 2, top: 11 * pt, width: 126 * pt, height: 37 * pt, borderRadius: 18.5 * pt, background: "#000", zIndex: 500 }} />}
          {homeIndicator ? <div style={{ position: "absolute", left: (sw - 134 * pt) / 2, bottom: 8 * pt, width: 134 * pt, height: 5 * pt, borderRadius: 2.5 * pt, background: mode === "dark" ? "rgba(255,255,255,.85)" : "rgba(0,0,0,.85)", zIndex: 450 }} /> : null}
        </AppleScope>
        {/* glass reflection on the cover glass */}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, rgba(255,255,255,.07) 0%, rgba(255,255,255,0) 38%)", pointerEvents: "none", zIndex: 600 }} />
      </div>
    </div>
  );
};
