// Stage backgrounds: iOS-wallpaper-like soft gradients with drifting colour fields (glass needs something behind it).
import React from "react";
import { useTime } from "./scope";

export type StageVariant = "light" | "dark" | "vivid" | "dusk";
type Blob = { x: number; y: number; r: number; c: string; sx?: number; sy?: number; p?: number };
const SETS: Record<StageVariant, { base: string; blobs: Blob[]; blur: number; grain: number; shapes?: boolean }> = {
  light: {
    base: "linear-gradient(180deg, #EEF2FB 0%, #F6F1F6 55%, #EEF4F3 100%)", blur: 110, grain: 0.035,
    blobs: [
      { x: 180, y: 300, r: 420, c: "#9CC8FF", sx: 60, sy: 40, p: 13 },
      { x: 900, y: 620, r: 460, c: "#FFB8D9", sx: 50, sy: 70, p: 17 },
      { x: 260, y: 1250, r: 480, c: "#A9EEDC", sx: 70, sy: 40, p: 15 },
      { x: 880, y: 1600, r: 440, c: "#FFD3A6", sx: 40, sy: 60, p: 19 },
      { x: 560, y: 960, r: 300, c: "#C9B8FF", sx: 90, sy: 50, p: 11 },
    ],
  },
  dark: {
    base: "linear-gradient(180deg, #07070C 0%, #0B0A14 60%, #05060A 100%)", blur: 120, grain: 0.05,
    blobs: [
      { x: 160, y: 380, r: 440, c: "#3B2FB8", sx: 60, sy: 40, p: 14 },
      { x: 930, y: 760, r: 420, c: "#0E6E7E", sx: 50, sy: 70, p: 18 },
      { x: 300, y: 1400, r: 480, c: "#7A1E6C", sx: 70, sy: 40, p: 16 },
      { x: 860, y: 1700, r: 360, c: "#1B3FA0", sx: 40, sy: 60, p: 20 },
    ],
  },
  vivid: {
    base: "linear-gradient(160deg, #2C6BFF 0%, #8A4DFF 45%, #FF6FA8 100%)", blur: 60, grain: 0.04, shapes: true,
    blobs: [
      { x: 150, y: 250, r: 380, c: "#00D2E0", sx: 60, sy: 40, p: 13 },
      { x: 950, y: 700, r: 400, c: "#FFCC00", sx: 50, sy: 70, p: 17 },
      { x: 220, y: 1350, r: 420, c: "#FF383C", sx: 70, sy: 40, p: 15 },
      { x: 900, y: 1650, r: 380, c: "#34C759", sx: 40, sy: 60, p: 19 },
    ],
  },
  dusk: {
    base: "linear-gradient(180deg, #1A1440 0%, #5B2A7A 45%, #F07A5A 100%)", blur: 90, grain: 0.05,
    blobs: [
      { x: 200, y: 500, r: 420, c: "#6D7CFF", sx: 60, sy: 40, p: 13 },
      { x: 900, y: 1000, r: 460, c: "#FF6F91", sx: 50, sy: 70, p: 17 },
      { x: 400, y: 1700, r: 480, c: "#FFB067", sx: 70, sy: 40, p: 15 },
    ],
  },
};

export const AppleStage: React.FC<{ variant?: StageVariant; t?: number; w?: number; h?: number; children?: React.ReactNode }> = ({ variant = "light", t: tIn, w = 1080, h = 1920, children }) => {
  const t = useTime(tIn);
  const S = SETS[variant];
  const k = w / 1080;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, overflow: "hidden", background: S.base }}>
      {S.blobs.map((b, i) => {
        const ph = (2 * Math.PI * t) / (b.p ?? 15);
        const x = (b.x + (b.sx ?? 50) * Math.sin(ph + i)) * k, y = (b.y + (b.sy ?? 50) * Math.cos(ph * 0.8 + i * 1.7)) * k;
        const r = b.r * k * (1 + 0.04 * Math.sin(ph * 1.3 + i));
        return <div key={i} style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", background: b.c, filter: `blur(${S.blur * k}px)`, opacity: 0.9 }} />;
      })}
      {S.shapes ? <CrispShapes t={t} k={k} /> : null}
      {/* fine grain keeps big gradients from banding in h264 */}
      <svg width={w} height={h} style={{ position: "absolute", inset: 0, opacity: S.grain, mixBlendMode: "overlay" }}>
        <filter id={`apgrain-${variant}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(t * 12) % 7} /></filter>
        <rect width={w} height={h} filter={`url(#apgrain-${variant})`} />
      </svg>
      {children}
    </div>
  );
};

// Sharp-edged wallpaper forms so glass refraction/blur has edges to chew on (token sheet, glass demos)
const CrispShapes: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  const r = (a: number) => a * k;
  const rot = 8 * Math.sin(t / 5);
  return (
    <svg width={1080 * k} height={1920 * k} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="apv1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFFFFF" stopOpacity="0.9" /><stop offset="1" stopColor="#FFD600" stopOpacity="0.9" /></linearGradient>
        <linearGradient id="apv2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#00C8B3" /><stop offset="1" stopColor="#0088FF" /></linearGradient>
      </defs>
      <circle cx={820} cy={330} r={170} fill="url(#apv1)" />
      <circle cx={180} cy={900} r={120} fill="#FF8D28" />
      <rect x={560} y={1060} width={560} height={140} rx={70} fill="url(#apv2)" transform={`rotate(${-18 + rot} 840 1130)`} />
      <rect x={-80} y={1500} width={620} height={120} rx={60} fill="#FFFFFF" opacity={0.85} transform={`rotate(${14 - rot} 230 1560)`} />
      {Array.from({ length: 9 }).map((_, i) => (
        <circle key={i} cx={90 + i * 115} cy={1820} r={r(26)} fill={["#FF383C", "#FFCC00", "#34C759", "#00C0E8", "#6155F5", "#CB30E0", "#FF2D55", "#FF8D28", "#00C8B3"][i]} />
      ))}
      <path d="M0 640 C 260 560, 420 760, 1080 600" stroke="#FFFFFF" strokeOpacity={0.7} strokeWidth={22} fill="none" />
      <path d="M0 720 C 300 650, 520 860, 1080 700" stroke="#1C1C1E" strokeOpacity={0.35} strokeWidth={10} fill="none" />
    </svg>
  );
};
