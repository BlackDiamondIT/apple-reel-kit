// TierCaption: the caption with four emphasis tiers per word.
//   T0 plain   Inter 600, label ink; ghost at 35% to ink in 3 frames, 10 px rise
//   T1 accent  Inter 800, accent colour; a 1.08 pop
//   T2 punch   1.25x, Inter 900, kickPop on the word, plus one style: highlight (tier colour at 22% wiping in behind the
//              word in 5 f), underline (10 px stroke swiping in under it in 5 f) or count (the number counts up)
//   T3 slam    its own line at 1.6x (150 px at most), Inter 900, -0.035em; 1.6 -> 1 in 3 frames, a 2-frame 4 px shake,
//              the rest of the group dims to 45%
// Colour: blue (the act's accent, default), green (win / free), red (no / without), or any css colour.
// Layout is absolute per word (widths from textW on the loaded Inter): greedy lines in the box, a T3 word gets its own
// line, at most 2 lines: the base size steps down (to 0.7x) until the group fits. First-line cap top >= capTopMin.
// Typical props: x 96, y 256, w 888, size 88, capTopMin 266, accent sys("blue", mode).
import React from "react";
import { COLORS, sys, Mode } from "./tokens";
import { clamp, useInterReady } from "./scope";
import { textW, popAt, countAt } from "./motion";

export type Tier = 0 | 1 | 2 | 3;
export type TierWord = { text: string; t: number; tier?: Tier; style?: "highlight" | "underline" | "count"; color?: string };

const PLAIN_OP = [0.35, 0.87, 1], PLAIN_DY = [10, 4.5, 2, 0];
const ACC_DY = [9.5, 3.5, -0.5, -1.5, -0.5, 0, 0, 0, 0, -0.5, -0.5, -1, -0.5, -1, -1, -0.5, -0.5, -0.5, -0.5, -0.5];
const ACC_SC = [1.015, 1.027, 1.082, 1.053, 1.028, 1.008, 1.0, 1.0, 1.007, 1.016, 1.023, 1.027, 1.031, 1.031, 1.031, 1.027, 1.025, 1.024, 1.023, 1.023];
const SLAM_S = [1.6, 1.3, 1.08, 1.0], SLAM_O = [0.5, 0.9, 1], SHAKE = [0, 0, 0, 4, -4, 0];
const seq = (a: number[], f: number) => {
  if (f <= 0) return a[0];
  if (f >= a.length - 1) return a[a.length - 1];
  const i = Math.floor(f), u = f - i;
  return a[i] + (a[i + 1] - a[i]) * u;
};
const TIER = {
  0: { k: 1, weight: 600, track: -0.025 },
  1: { k: 1, weight: 800, track: -0.025 },
  2: { k: 1.25, weight: 900, track: -0.03 },
  3: { k: 1.6, weight: 900, track: -0.035 },
} as const;
const NUM = /^([^\d]*)(\d[\d,]*(?:\.\d+)?)(.*)$/;

type Item = TierWord & { tier: Tier; size: number; w: number; line: number; x: number };

/** line layout for one group at base size S; returns null when it needs more than maxLines or overflows */
const layout = (words: TierWord[], S: number, W: number, maxLines: number) => {
  const items: Item[] = [];
  const lines: Item[][] = [[]];
  let lw = 0;
  for (const wd of words) {
    const tier = (wd.tier ?? 0) as Tier;
    const T = TIER[tier];
    let size = tier === 3 ? Math.min(150, S * T.k) : S * T.k;
    let w = textW(wd.text, size, T.weight, T.track);
    if (w > W) { size *= W / w; w = W; }
    if (tier === 3) {
      if (lines[lines.length - 1].length) lines.push([]);
      const it: Item = { ...wd, tier, size, w, line: lines.length - 1, x: 0 };
      lines[lines.length - 1].push(it); items.push(it);
      lines.push([]); lw = 0;
      continue;
    }
    const cur = lines[lines.length - 1];
    const sp = cur.length ? 0.26 * S : 0;
    if (cur.length && (lw + sp + w > W || cur[0].tier === 3)) { lines.push([]); lw = 0; }
    const ln = lines[lines.length - 1];
    const x = ln.length ? lw + 0.26 * S : 0;
    const it: Item = { ...wd, tier, size, w, line: lines.length - 1, x };
    ln.push(it); items.push(it); lw = x + w;
  }
  const used = lines.filter((l) => l.length);
  if (used.length > maxLines) return null;
  // re-index lines without empties
  used.forEach((l, i) => l.forEach((it) => (it.line = i)));
  return { items, lines: used };
};

export const TierCaption: React.FC<{
  words: TierWord[]; t: number; x: number; y: number; w: number; size: number; capTopMin: number; mode: Mode; accent: string; maxLines?: number;
  /** one ink for every word (e.g. white while a Blue tiles cover is up); styles keep their shapes */ ink?: string;
}> = ({ words, t, x, y, w, size, capTopMin, mode, accent, maxLines = 2, ink }) => {
  if (!useInterReady()) return null;   // textW needs InterV loaded (scope.tsx)
  let L = null as ReturnType<typeof layout>;
  for (const k of [1, 0.94, 0.88, 0.82, 0.76, 0.7]) { L = layout(words, size * k, w, maxLines); if (L) break; }
  if (!L) L = layout(words, size * 0.7, w, 9)!;
  const C = COLORS[mode];
  const col = (c?: string) => (!c || c === "blue" || c === "accent" ? accent : c.startsWith("#") || c.startsWith("rgb") ? c : sys(c as Parameters<typeof sys>[0], mode));
  // baselines: first line cap top >= capTopMin (Inter cap top = box top + 0.1665 em at 1.06 leading)
  const maxS = L.lines.map((l) => Math.max(...l.map((it) => it.size)));
  const base: number[] = [];
  maxS.forEach((s, i) => {
    if (i === 0) { const capTop = Math.max(y + 0.1665 * s, capTopMin); base.push(capTop + 0.727 * s); }
    else base.push(base[i - 1] + Math.max(1.06 * s, 0.78 * s + 0.3 * maxS[i - 1]));
  });
  const slam = L.items.find((it) => it.tier === 3);
  const dim = slam ? 1 - 0.55 * clamp(((t - slam.t) * 30 - 2) / 3) : 1;
  const nodes: React.ReactNode[] = [];
  L.items.forEach((it, i) => {
    const f = (t - it.t) * 30;
    if (f < 0) return;
    const T = TIER[it.tier];
    const top = base[it.line] - 0.8633 * it.size;
    const left = x + it.x;
    let op = 1, dy = 0, sc = 1, dx = 0, origin = "0% 60%";
    if (it.tier === 0) { op = seq(PLAIN_OP, f); dy = seq(PLAIN_DY, f) * (it.size / 84); }
    else if (it.tier === 1) { op = seq(PLAIN_OP, f); dy = seq(ACC_DY, f) * (it.size / 84); sc = seq(ACC_SC, f); }
    else if (it.tier === 2) { op = clamp(f / 2 + 0.35); sc = Math.max(0.35, popAt(f / 30, "kickPop")); origin = "50% 70%"; }
    else { op = seq(SLAM_O, f); sc = seq(SLAM_S, f); dx = seq(SHAKE, f); origin = "0% 70%"; }
    if (it !== slam) op *= dim;
    const c = ink ?? (it.tier === 0 ? C.label : col(it.color));
    let text = it.text;
    if (it.tier === 2 && it.style === "count") {
      const m = NUM.exec(it.text);
      if (m) {
        const to = parseFloat(m[2].replace(/,/g, ""));
        const v = countAt(t, 0, Math.round(to), it.t, 0.5);
        text = m[1] + (m[2].includes(",") ? v.toLocaleString("en-US") : String(v)) + m[3];
      }
    }
    if (it.tier === 2 && (it.style === "highlight" || it.style === "underline")) {
      const u = clamp((f - 1) / 5);
      const hl = it.style === "highlight";
      nodes.push(<div key={`b${i}`} style={{
        position: "absolute", left: left - (hl ? 10 : 2), top: hl ? base[it.line] - 0.8 * it.size : base[it.line] + 0.1 * it.size,
        width: it.w + (hl ? 20 : 4), height: hl ? 0.98 * it.size : 10, borderRadius: hl ? 14 : 5, background: c, opacity: (hl ? 0.22 : 1) * dim,
        transform: `scaleX(${u.toFixed(3)})`, transformOrigin: "0% 50%",
      }} />);
    }
    nodes.push(
      <span key={i} style={{
        position: "absolute", left, top, fontSize: it.size, lineHeight: 1, fontWeight: T.weight, letterSpacing: `${T.track}em`, color: c,
        whiteSpace: "pre", opacity: op, transform: `translate(${dx}px, ${dy.toFixed(2)}px) scale(${sc.toFixed(4)})`, transformOrigin: origin,
        fontVariantNumeric: it.style === "count" ? "tabular-nums" : undefined,
      }}>{text}</span>,
    );
  });
  return <div style={{ position: "absolute", left: 0, top: 0 }}>{nodes}</div>;
};
