// iOS 26 / Liquid Glass style design tokens for 1080x1920 reels.
// Value sources: published iOS colour/type values [HIG], Framework7 iOS theme (MIT) [Framework7], SwiftUI Spring
// maths [SwiftUI Spring]. (approx) = estimated. Facts and numbers only; no Apple text or code. See LICENSES.md.
// Units: everything Apple specifies in points (pt). PT is the default px-per-pt factor for a component drawn at
// "full phone width" in a 1080 px wide reel (a 393-402 pt iPhone screen spans ~1080 px -> 1 pt ~ 2.75 px).
// Inside <Phone/> the factor is recomputed from the phone's screen width (see scope.tsx).
import type React from "react";

export const PT = 2.75;
export const FRAME = { w: 1080, h: 1920 } as const;

export type Mode = "light" | "dark";

// ---------- color [HIG iOS 26 system colors, light / dark] ----------
export const SYSTEM = {
  red: ["#FF383C", "#FF4245"],
  orange: ["#FF8D28", "#FF9230"],
  yellow: ["#FFCC00", "#FFD600"],
  green: ["#34C759", "#30D158"],
  mint: ["#00C8B3", "#00DAC3"],
  teal: ["#00C3D0", "#00D2E0"],
  cyan: ["#00C0E8", "#3CD3FE"],
  blue: ["#0088FF", "#0091FF"],
  indigo: ["#6155F5", "#6D7CFF"],
  purple: ["#CB30E0", "#DB34F2"],
  pink: ["#FF2D55", "#FF375F"],
  brown: ["#AC7F5E", "#B78A66"],
} as const;
export type SystemColor = keyof typeof SYSTEM;
export const SYSTEM_NAMES = Object.keys(SYSTEM) as SystemColor[];

export const GRAYS = {
  gray: ["#8E8E93", "#8E8E93"],
  gray2: ["#AEAEB2", "#636366"],
  gray3: ["#C7C7CC", "#48484A"],
  gray4: ["#D1D1D6", "#3A3A3C"],
  gray5: ["#E5E5EA", "#2C2C2E"],
  gray6: ["#F2F2F7", "#1C1C1E"],
} as const;
export type GrayColor = keyof typeof GRAYS;

export type Palette = Record<SystemColor | GrayColor, string> & {
  label: string; secondaryLabel: string; tertiaryLabel: string; quaternaryLabel: string;
  separator: string; opaqueSeparator: string; fill: string; secondaryFill: string; tertiaryFill: string;
  background: string; secondaryBackground: string; groupedBackground: string; groupedCell: string;
  chevron: string; toggleOff: string; grabber: string; dim: string; tint: string;
};

const build = (i: 0 | 1): Palette => {
  const p = {} as Palette;
  for (const k of SYSTEM_NAMES) (p as Record<string, string>)[k] = SYSTEM[k][i];
  for (const k of Object.keys(GRAYS) as GrayColor[]) (p as Record<string, string>)[k] = GRAYS[k][i];
  const L = i === 0;
  // semantic [UIKit]
  p.label = L ? "#000000" : "#FFFFFF";
  p.secondaryLabel = L ? "rgba(60,60,67,0.6)" : "rgba(235,235,245,0.6)";
  p.tertiaryLabel = L ? "rgba(60,60,67,0.3)" : "rgba(235,235,245,0.3)";
  p.quaternaryLabel = L ? "rgba(60,60,67,0.18)" : "rgba(235,235,245,0.18)";
  p.separator = L ? "rgba(60,60,67,0.29)" : "rgba(84,84,88,0.6)";
  p.opaqueSeparator = L ? "#C6C6C8" : "#38383A";
  p.fill = L ? "rgba(120,120,128,0.2)" : "rgba(120,120,128,0.36)";
  p.secondaryFill = L ? "rgba(120,120,128,0.16)" : "rgba(120,120,128,0.32)";
  p.tertiaryFill = L ? "rgba(118,118,128,0.12)" : "rgba(118,118,128,0.24)";
  p.background = L ? "#FFFFFF" : "#000000";
  p.secondaryBackground = L ? "#F2F2F7" : "#1C1C1E";
  p.groupedBackground = L ? "#F2F2F7" : "#000000";
  p.groupedCell = L ? "#FFFFFF" : "#1C1C1E";
  p.chevron = L ? "rgba(60,60,67,0.3)" : "rgba(235,235,245,0.3)";
  p.toggleOff = L ? "rgba(120,120,128,0.16)" : "rgba(120,120,128,0.32)"; // [Framework7]
  p.grabber = "rgba(127,127,127,0.4)"; // sheet grabber (approx)
  p.dim = "rgba(0,0,0,0.35)"; // Apple's 35% black dim over media
  p.tint = SYSTEM.blue[i];
  return p;
};
export const COLORS: Record<Mode, Palette> = { light: build(0), dark: build(1) };
export const sys = (name: SystemColor, mode: Mode = "light") => SYSTEM[name][mode === "light" ? 0 : 1];

// hex -> rgba helper (tints, tracks)
export const alpha = (hex: string, a: number) => {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

// ---------- type [HIG ramp, pt size / leading / SF tracking pt] ----------
// Inter is a touch wider than SF; tracking is Apple's published tracking x 0.8 (approx), expressed in em.
export const FONT = {
  family: '"InterV", "Inter", system-ui, sans-serif',
  rounded: '"InterV", "Inter", system-ui, sans-serif', // no Nunito shipped; Inter stands in
  mono: '"JBM", ui-monospace, monospace',
};
type Ramp = { size: number; leading: number; weight: number; trackingPt: number };
export const TYPE_PT: Record<string, Ramp> = {
  largeTitle: { size: 34, leading: 41, weight: 700, trackingPt: 0.4 },
  title1: { size: 28, leading: 34, weight: 700, trackingPt: 0.38 },
  title2: { size: 22, leading: 28, weight: 700, trackingPt: -0.26 },
  title3: { size: 20, leading: 25, weight: 600, trackingPt: -0.45 },
  headline: { size: 17, leading: 22, weight: 600, trackingPt: -0.43 },
  body: { size: 17, leading: 22, weight: 400, trackingPt: -0.43 },
  callout: { size: 16, leading: 21, weight: 400, trackingPt: -0.31 },
  subhead: { size: 15, leading: 20, weight: 400, trackingPt: -0.23 },
  footnote: { size: 13, leading: 18, weight: 400, trackingPt: -0.08 },
  caption1: { size: 12, leading: 16, weight: 400, trackingPt: 0 },
  caption2: { size: 11, leading: 13, weight: 400, trackingPt: 0.06 },
};
export type TypeStyle = keyof typeof TYPE_PT;
// CSS for a ramp step at a given px-per-pt scale. Large sizes (Title1/Large Title) get SF's positive tracking
// cancelled for Inter: Inter Display already opens up, so >= 28 pt uses -0.01 em instead (approx).
export const typeCss = (name: TypeStyle, pt = PT, weight?: number): React.CSSProperties => {
  const r = TYPE_PT[name];
  const em = r.size >= 28 ? -0.01 : (r.trackingPt / r.size) * 0.8;
  return { fontFamily: FONT.family, fontSize: r.size * pt, lineHeight: `${r.leading * pt}px`, fontWeight: weight ?? r.weight, letterSpacing: `${em.toFixed(4)}em` };
};

// Reel caption sizes (px, not pt). Hero 96-140 px / 700 / ~-0.02em (approx).
export const REEL_TYPE = {
  hero: { size: 110, leading: 1.04, weight: 700, tracking: "-0.028em" },
  headline: { size: 96, leading: 1.06, weight: 700, tracking: "-0.025em" },
  subhead: { size: 84, leading: 1.08, weight: 650, tracking: "-0.022em" },
  eyebrow: { size: 34, leading: 1.2, weight: 600, tracking: "-0.005em" },
} as const;

// ---------- radii (pt) [Framework7 / HIG / approx] ----------
export const RADII = {
  notification: 24,
  sheet: 32,
  alert: 32,
  insetList: 24,
  widget: 22,
  phoneScreen: 55,
  island: 18.5, // capsule of a 37 pt tall pill
  islandExpanded: 44, // (approx) concentric with the 55 pt screen corner
  card: 26,
  field: 999, // controls = capsule
  appIconRatio: 0.2237, // icon corner radius / icon size (approx, continuous corner)
} as const;
// Concentric rule [HIG]: inner = outer - padding
export const concentric = (outer: number, padding: number) => Math.max(0, outer - padding);

// ---------- spacing (pt) ----------
export const SPACE = { xxs: 4, xs: 8, s: 11, m: 16, l: 20, xl: 24, xxl: 32 } as const;

// ---------- materials [Framework7 glass + approx ramp] ----------
// blur is in pt (scaled by the active px-per-pt factor); fill alpha over white (light) / rgb(50,50,50) (dark).
export type MaterialName = "ultraThin" | "thin" | "regular" | "thick" | "glass" | "clear";
export const MATERIALS: Record<MaterialName, { blur: number; fill: number; sat: number }> = {
  ultraThin: { blur: 10, fill: 0.35, sat: 1.8 },
  thin: { blur: 20, fill: 0.5, sat: 1.8 },
  regular: { blur: 30, fill: 0.7, sat: 1.8 },
  thick: { blur: 40, fill: 0.85, sat: 1.8 },
  glass: { blur: 16, fill: 0.75, sat: 1.8 }, // Framework7 iOS 26 bars/banners
  clear: { blur: 12, fill: 0.3, sat: 1.6 }, // clear glass over media (pair with a 35% dim)
};
export const materialFill = (m: MaterialName, mode: Mode) =>
  mode === "light" ? `rgba(255,255,255,${MATERIALS[m].fill})` : `rgba(50,50,50,${Math.min(0.9, MATERIALS[m].fill * 0.72)})`;

// Liquid Glass edge light [Framework7], scaled from CSS px (=pt on device) to our px-per-pt.
export const glassEdge = (mode: Mode, k = 1) => {
  const q = (n: number) => `${(n * k).toFixed(2)}px`;
  return mode === "light"
    ? [
        `inset ${q(-1)} ${q(-1)} 0 ${q(-0.5)} #fff`,
        `inset ${q(1)} ${q(1)} 0 ${q(-0.5)} #fff`,
        `inset ${q(3)} ${q(3)} ${q(10)} ${q(-3)} #ddd`,
        `inset ${q(-3)} ${q(-3)} ${q(10)} ${q(-3)} #ddd`,
        `inset 0 0 ${q(5)} ${q(1)} #fff`,
        `inset 0 0 0 ${q(0.5)} rgba(0,0,0,.25)`,
        `inset 0 0 ${q(24)} rgba(0,0,0,.1)`,
      ].join(", ")
    : [
        `inset ${q(-2)} ${q(-2)} ${q(0.5)} ${q(-2.5)} rgba(255,255,255,.4)`,
        `inset ${q(3)} ${q(3)} ${q(0.5)} ${q(-3.5)} rgba(255,255,255,.4)`,
        `inset 0 0 0 ${q(1)} rgba(255,255,255,.15)`,
        `inset 0 0 ${q(10)} rgba(255,255,255,.075)`,
      ].join(", ");
};
export const glassOuter = (mode: Mode, k = 1) => `0 0 ${(25 * k).toFixed(1)}px rgba(0,0,0,${mode === "light" ? 0.2 : 0.15})`;

// ---------- shadows (scaled by k = px-per-pt) ----------
export const SHADOW = {
  card: (k = PT) => `0 ${8 * k}px ${32 * k}px rgba(0,0,0,.12), 0 ${1 * k}px ${3 * k}px rgba(0,0,0,.08)`,
  float: (k = PT) => `0 ${14 * k}px ${44 * k}px rgba(0,0,0,.18), 0 ${2 * k}px ${6 * k}px rgba(0,0,0,.08)`,
  knob: (k = PT) => `0 ${3 * k}px ${8 * k}px rgba(0,0,0,.15), 0 ${3 * k}px ${1 * k}px rgba(0,0,0,.06)`,
  pin: (k = PT) => `0 ${4 * k}px ${10 * k}px rgba(0,0,0,.25)`,
};

// ---------- motion [SwiftUI Spring: stiffness=(2pi/d)^2, damping=4pi(1-bounce)/d, mass 1] ----------
export type SpringName = "smooth" | "snappy" | "bouncy" | "sheet" | "gentle" | "quick";
export const SPRINGS: Record<SpringName, { duration: number; bounce: number }> = {
  smooth: { duration: 0.5, bounce: 0 }, // stiffness 158, damping 25.1
  snappy: { duration: 0.5, bounce: 0.15 }, // 158 / 21.4
  bouncy: { duration: 0.5, bounce: 0.3 }, // 158 / 17.6
  sheet: { duration: 0.4, bounce: 0 }, // Framework7 400 ms sheet
  gentle: { duration: 0.8, bounce: 0 },
  quick: { duration: 0.3, bounce: 0.1 },
};
export const springConfig = (name: SpringName | { duration: number; bounce: number }) => {
  const p = typeof name === "string" ? SPRINGS[name] : name;
  return { stiffness: Math.pow((2 * Math.PI) / p.duration, 2), damping: (4 * Math.PI * (1 - p.bounce)) / p.duration, mass: 1 };
};
