// Caption headline in Inter, word-by-word. Per-word curves are hand-measured caption curves (per 30 fps frame):
// plain words ghost in and rise 10 px over 3 frames; accent words take a system colour and a 1.08 scale pop.
import React from "react";
import { REEL_TYPE, SystemColor, sys } from "./tokens";
import { useApple, useTime, prog, easeOut } from "./scope";

const PLAIN_OP = [0.35, 0.87, 1], PLAIN_DY = [10, 4.5, 2, 0];
const ACC_DY = [9.5, 3.5, -0.5, -1.5, -0.5, 0, 0, 0, 0, -0.5, -0.5, -1, -0.5, -1, -1, -0.5, -0.5, -0.5, -0.5, -0.5];
const ACC_SC = [1.015, 1.027, 1.082, 1.053, 1.028, 1.008, 1.0, 1.0, 1.007, 1.016, 1.023, 1.027, 1.031, 1.031, 1.031, 1.027, 1.025, 1.024, 1.023, 1.023];
const seq = (a: number[], f: number) => {
  if (f <= 0) return a[0];
  if (f >= a.length - 1) return a[a.length - 1];
  const i = Math.floor(f), u = f - i;
  return a[i] + (a[i + 1] - a[i]) * u;
};

export type CaptionWord = { text: string; t?: number; accent?: boolean; color?: SystemColor | string };
// "Approve *every single* lead" -> accent on "every single" (spans may cover several words). A "/" token forces a line break.
export const parseCaption = (s: string): CaptionWord[] => {
  let open = false;
  return s.split(/\s+/).filter(Boolean).map((w) => {
    let text = w, acc = open;
    if (text.startsWith("*")) { text = text.slice(1); acc = true; open = true; }
    if (text.endsWith("*")) { text = text.slice(0, -1); open = false; }
    return { text, accent: acc };
  });
};

export const Caption: React.FC<{
  text: string | CaptionWord[]; at?: number; gap?: number; t?: number; outAt?: number;
  x?: number; y?: number; w?: number; size?: keyof typeof REEL_TYPE | number; weight?: number;
  accent?: SystemColor | string; color?: string; align?: "left" | "center"; eyebrow?: string; eyebrowColor?: string; mode?: "light" | "dark";
}> = ({ text, at = 0, gap = 0.17, t: tIn, outAt, x = 96, y: yIn, w = 888, size = "headline", weight, accent = "blue", color, align = "left", eyebrow, eyebrowColor, mode }) => {
  const A = useApple({ mode });
  const t = useTime(tIn);
  const words = typeof text === "string" ? parseCaption(text) : text;
  const R = typeof size === "number" ? { size, leading: 1.06, weight: 700, tracking: "-0.025em" } : REEL_TYPE[size];
  // Defaults follow the Instagram Reels safe zones (see SKILL.md): x 96, width 888 (x 96-984) and the first line's cap
  // top at y >= 266 (below IG's top row). Inter: cap top = half-leading + (ascender 0.969 - cap 0.727) em below the box top.
  const lead = typeof R.leading === "number" && R.leading < 3 ? R.leading : 1.06;
  const y = yIn ?? Math.max(256, Math.ceil(266 - ((lead - 1.21) / 2 + 0.242) * R.size));
  const ink = color ?? A.c.label;
  const accC = (c: string) => (["red", "orange", "yellow", "green", "mint", "teal", "cyan", "blue", "indigo", "purple", "pink", "brown"].indexOf(c) >= 0 ? sys(c as SystemColor, A.mode) : c);
  const k = R.size / 84; // curves were measured on an 84 px caption
  let tw = at;
  const out = outAt == null ? 0 : easeOut(prog(t, outAt, outAt + 0.18));
  if (out >= 1) return null;
  const eb = eyebrow ? Math.max(0, Math.min(1, (t - at + 0.1) * 30 / 4)) : 0;
  return (
    <div style={{ position: "absolute", left: x, top: y - out * 18, width: w, textAlign: align, opacity: 1 - out }}>
      {eyebrow ? (
        <div style={{ fontSize: REEL_TYPE.eyebrow.size, fontWeight: REEL_TYPE.eyebrow.weight, letterSpacing: REEL_TYPE.eyebrow.tracking, color: eyebrowColor ?? A.c.secondaryLabel, marginBottom: 14, opacity: eb, transform: `translateY(${(1 - eb) * 8}px)` }}>{eyebrow}</div>
      ) : null}
      <div style={{ fontSize: R.size, lineHeight: R.leading, fontWeight: weight ?? R.weight, letterSpacing: R.tracking, color: ink }}>
        {words.map((wd, i) => {
          if (wd.text === "/") return <br key={i} />;
          const wt = wd.t ?? tw;
          tw = wt + gap;
          const f = (t - wt) * 30;
          const visible = f >= 0;
          const op = visible ? seq(PLAIN_OP, f) : 0;
          const dy = (wd.accent ? seq(ACC_DY, f) : seq(PLAIN_DY, f)) * k;
          const sc = wd.accent ? seq(ACC_SC, f) : 1;
          return (
            <React.Fragment key={i}>
              <span style={{ display: "inline-block", visibility: visible ? "visible" : "hidden", opacity: op, transform: `translateY(${dy}px) scale(${sc})`, transformOrigin: "0% 60%",
                color: wd.accent ? accC(wd.color ?? accent) : undefined, whiteSpace: "pre" }}>{wd.text}</span>
              {i < words.length - 1 ? " " : ""}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
