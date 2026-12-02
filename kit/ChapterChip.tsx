// ChapterChip: the eyebrow as a chapter chip in the safe band (ink y 112-166): a 54 px capsule holding a Blue step
// counter ("02/07", Inter 700 tabular) and the chapter label (Inter 700 caps, 30 px, label ink). At each step time (a
// transition's full-cover frame) the label rolls over in 4 frames and the counter ticks up. One line inside x 96-984:
// the label shrinks to 28 px, then truncates.
import React from "react";
import { COLORS, Mode } from "./tokens";
import { clamp, useInterReady } from "./scope";
import { textW, SAFE } from "./motion";

export type ChapterStep = { t: number; label: string; step: number };

const pad2 = (n: number) => (n < 10 ? `0${n}` : String(n));

export const ChapterChip: React.FC<{
  t: number; chips: ChapterStep[]; total?: number; mode: Mode; accent: string;
  x?: number; band?: [number, number]; size?: number; maxRight?: number;
}> = ({ t, chips, total, mode, accent, x = SAFE.x0, band = [112, 166], size = 30, maxRight = SAFE.x1 }) => {
  const fontsOk = useInterReady();   // textW needs InterV loaded (scope.tsx)
  let i = -1;
  for (let k = 0; k < chips.length; k++) if (t >= chips[k].t - 1e-6) i = k;
  if (i < 0 || !fontsOk) return null;
  const cur = chips[i], prev = i > 0 ? chips[i - 1] : null;
  const tot = total ?? Math.max(...chips.map((c) => c.step));
  const u = prev ? clamp(((t - cur.t) * 30) / 4) : 1;
  const H = band[1] - band[0], padX = 22, gap = 14;
  const cnt = `${pad2(cur.step)}/${pad2(tot)}`;
  const cw = textW(cnt.replace(/\d/g, "0"), size, 700) * 1.04 + 6; // tabular digits: measure as zeros (the widest), so "11/11" doesn't clip
  const room = maxRight - x - 2 * padX - cw - gap;
  const fit = (s: string) => {
    const up = s.toUpperCase();
    let px = size;
    const w0 = textW(up, px, 700, 0.02);
    if (w0 > room) px = Math.max(28, (size * room) / w0);
    let txt = up;
    while (txt.length > 3 && textW(txt, px, 700, 0.02) > room) txt = txt.slice(0, -2) + "…";
    return { txt, px, w: Math.min(room, textW(txt, px, 700, 0.02)) };
  };
  const L = fit(cur.label), P = prev ? fit(prev.label) : L;
  const lw = u < 0.5 ? Math.max(P.w, L.w) : mix2(Math.max(P.w, L.w), L.w, (u - 0.5) * 2);
  const W = 2 * padX + cw + gap + lw;
  const C = COLORS[mode];
  const fill = mode === "dark" ? "rgba(44,44,46,.92)" : "rgba(255,255,255,.94)";
  const line = mode === "dark" ? "rgba(255,255,255,.12)" : "rgba(0,0,0,.08)";
  // roll (rotX drawn as a flat drum: scaleY = cos, shifted along the drum): the old label turns up and away in frames 0-2,
  // the new one turns in from below in frames 2-4. No perspective: a long left-aligned line would shear like italics.
  const outA = clamp(u * 2) * 90, inA = (1 - clamp(u * 2 - 1)) * -90;
  const lab = (s: { txt: string; px: number }, rx: number, key: string) => {
    const r = (rx * Math.PI) / 180;
    return (
      <div key={key} style={{ position: "absolute", left: 0, top: 0, height: H, display: "flex", alignItems: "center", whiteSpace: "nowrap",
        fontSize: s.px, fontWeight: 700, letterSpacing: "0.02em", color: C.label, transform: `translateY(${(-Math.sin(r) * H * 0.42).toFixed(2)}px) scaleY(${Math.cos(r).toFixed(4)})`, transformOrigin: "50% 50%",
        visibility: Math.abs(rx) >= 89.5 ? "hidden" : "visible" }}>{s.txt}</div>
    );
  };
  // counter: the old step slides up and out, the new one up and in over the same 4 frames
  const ds = prev && prev.step !== cur.step ? u : 1;
  return (
    <div style={{ position: "absolute", left: x, top: band[0], width: W, height: H, borderRadius: H / 2, background: fill, boxShadow: `inset 0 0 0 1.5px ${line}, 0 6px 18px rgba(0,0,0,${mode === "dark" ? 0.35 : 0.08})` }}>
      <div style={{ position: "absolute", left: padX, top: 0, width: cw, height: H, overflow: "hidden", clipPath: "inset(0)", fontSize: size, fontWeight: 700, color: accent, fontVariantNumeric: "tabular-nums" }}>
        {prev && ds < 1 ? <div style={{ position: "absolute", left: 0, top: 0, height: H, display: "flex", alignItems: "center", transform: `translateY(${(-ds * H).toFixed(1)}px)` }}>{`${pad2(prev.step)}/${pad2(tot)}`}</div> : null}
        <div style={{ position: "absolute", left: 0, top: 0, height: H, display: "flex", alignItems: "center", transform: `translateY(${((1 - ds) * H).toFixed(1)}px)` }}>{cnt}</div>
      </div>
      <div style={{ position: "absolute", left: padX + cw + gap, top: 0, width: lw + 4, height: H, clipPath: "inset(0 -6px)" }}>
        {prev && u < 0.5 ? lab(P, outA, "p") : null}
        {!prev || u >= 0.5 ? lab(L, prev ? inA : 0, "c") : null}
      </div>
    </div>
  );
};
const mix2 = (a: number, b: number, u: number) => a + (b - a) * u;

/** steps from a spec-like object: spec.chapter0 (or the first headerLabels text) as step 1, then one per transition with a label */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const chipsOf = (spec: any, fulls: { full: number; label?: string; step?: number }[]): ChapterStep[] => {
  const clean = (s: string) => s.replace(/^\/\/\s*/, "").trim();
  const first = spec?.chapter0 ?? (spec?.headerLabels?.[0]?.[1] ? clean(spec.headerLabels[0][1]) : "");
  const out: ChapterStep[] = first ? [{ t: 0, label: first, step: 1 }] : [];
  let step = out.length;
  for (const w of fulls) {
    if (!w.label) continue;
    step = w.step ?? step + 1;
    out.push({ t: w.full, label: w.label, step });
  }
  return out;
};
