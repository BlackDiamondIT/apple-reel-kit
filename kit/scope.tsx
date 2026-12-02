// Apple skin runtime: theme/scale scope, clock, analytic springs, idle life, fonts.
import React, { createContext, useContext, useEffect, useState } from "react";
import { useCurrentFrame, useVideoConfig, staticFile, delayRender, continueRender } from "remotion";
import { COLORS, FRAME, Mode, PT, SPRINGS, SpringName, Palette } from "./tokens";

// ---------- scope: light/dark + px-per-pt + the frame the component lives in (reel or phone screen) ----------
// `float`: gain on the kit's old idle bob (cards, sheets, banners, lists bob 1-2 px). 1 = on (the default, so the
// Showcase looks alive on its own). For the rule book's "land dead, then drift", set float={0} and drift={1}.
// `drift`: gain on the drift that starts after an entrance settles: landed cards move 1.5-3 px on two slow sines plus
// 0.3 deg, phase seeded per element. Transform only, so it is safe on Glass. 0 = off (the default). Nested scopes inherit.
type Scope = { mode: Mode; pt: number; frame: { w: number; h: number }; float: number; drift: number };
const Ctx = createContext<Scope>({ mode: "light", pt: PT, frame: { w: FRAME.w, h: FRAME.h }, float: 1, drift: 0 });
export const AppleScope: React.FC<{ mode?: Mode; pt?: number; frame?: { w: number; h: number }; float?: number; drift?: number; children: React.ReactNode }> = ({ mode, pt, frame, float, drift, children }) => {
  const parent = useContext(Ctx);
  return <Ctx.Provider value={{ mode: mode ?? parent.mode, pt: pt ?? parent.pt, frame: frame ?? parent.frame, float: float ?? parent.float, drift: drift ?? parent.drift }}>{children}</Ctx.Provider>;
};
export type AppleTheme = Scope & { c: Palette; p: (n: number) => number; dark: boolean };
export const useApple = (override?: { mode?: Mode; pt?: number }): AppleTheme => {
  const s = useContext(Ctx);
  const mode = override?.mode ?? s.mode;
  const pt = override?.pt ?? s.pt;
  return { ...s, mode, pt, c: COLORS[mode], p: (n: number) => n * pt, dark: mode === "dark" };
};

// ---------- clock: seconds since the enclosing <Sequence> started (or composition start) ----------
export const useSec = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f / fps;
};
export const useTime = (t?: number) => {
  const s = useSec();
  return t ?? s;
};

// ---------- analytic damped spring (same physics as Remotion spring() with springConfig(), mass 1) ----------
// Returns 0 for dt <= 0, settles to 1. Continuous in dt (no frame quantisation), so sub-frame times are exact.
export const springAt = (dt: number, name: SpringName | { duration: number; bounce: number } = "smooth") => {
  if (dt <= 0) return 0;
  const p = typeof name === "string" ? SPRINGS[name] : name;
  const w0 = (2 * Math.PI) / p.duration;
  const zeta = 1 - p.bounce; // damping / (2 * sqrt(stiffness)) = 4pi(1-b)/d / (2 * 2pi/d)
  if (Math.abs(zeta - 1) < 1e-4) return 1 - Math.exp(-w0 * dt) * (1 + w0 * dt);
  if (zeta < 1) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta);
    return 1 - Math.exp(-zeta * w0 * dt) * (Math.cos(wd * dt) + ((zeta * w0) / wd) * Math.sin(wd * dt));
  }
  const s = Math.sqrt(zeta * zeta - 1), r1 = -w0 * (zeta - s), r2 = -w0 * (zeta + s);
  return 1 - (r2 * Math.exp(r1 * dt) - r1 * Math.exp(r2 * dt)) / (r2 - r1);
};
// spring between two triggers: rises at `on`, falls at `off` (each with its own spring), value in [0,1+overshoot]
export const springInOut = (t: number, on: number, off: number | undefined, name: SpringName = "smooth", outName: SpringName = "smooth") => {
  const a = springAt(t - on, name);
  if (off == null || t < off) return a;
  const aAtOff = springAt(off - on, name);
  return aAtOff * (1 - springAt(t - off, outName));
};

// ---------- small math ----------
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, x: number) => a + (b - a) * x;
export const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const easeInOut = (x: number) => { const v = clamp(x); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };

// ---------- idle life: tiny deterministic drift so held elements never freeze ----------
export const bob = (t: number, seed = 0, amp = 1, period = 3.2) => amp * Math.sin((2 * Math.PI * t) / period + seed * 2.39);
/** "land dead, then drift": {dx, dy, rot} of one landed element. Two incommensurate sines (2.3 s and 3.1 s), 2.2 px
 *  and 0.3 deg at gain 1, phase seeded per element; ramps in over 0.3 s once `since` (entrance start + settle) has passed,
 *  so entrances stay dead. Transform only (safe on Glass). gain 0 -> all zeros. */
export const driftAt = (t: number, seed = 0, gain = 1, since = -99) => {
  if (!gain) return { dx: 0, dy: 0, rot: 0 };
  const k = gain * clamp((t - since) / 0.3);
  const ph = seed * 1.618;
  return {
    dx: k * (1.5 * Math.sin((2 * Math.PI * t) / 3.1 + ph * 2.1) + 0.7 * Math.sin((2 * Math.PI * t) / 2.3 + ph * 3.7)),
    dy: k * (1.4 * Math.sin((2 * Math.PI * t) / 2.3 + ph * 1.3) + 0.8 * Math.sin((2 * Math.PI * t) / 3.1 + ph * 0.9)),
    rot: k * 0.3 * Math.sin((2 * Math.PI * t) / 3.1 + ph * 2.9),
  };
};
/** driftAt as a CSS transform prefix ("" when gain is 0, so transforms are unchanged when drift is off) */
export const driftCss = (t: number, seed: number, gain: number, since: number) => {
  if (!gain) return "";
  const d = driftAt(t, seed, gain, since);
  return `translate(${d.dx.toFixed(2)}px, ${d.dy.toFixed(2)}px) rotate(${d.rot.toFixed(3)}deg) `;
};
export const idle = (t: number, seed = 0, k = 1) => ({
  dx: bob(t, seed + 0.7, 0.9 * k, 4.1),
  dy: bob(t, seed, 1.6 * k, 3.3),
  rot: bob(t, seed + 1.3, 0.12 * k, 5.2),
  sheen: (((t / 6 + seed * 0.37) % 1) + 1) % 1, // 0..1 sweep phase for glass highlights
});

// ---------- fonts (Inter variable, SIL OFL 1.1; files in public/fonts/inter/) ----------
export const appleFontCss = () => {
  const base = staticFile("fonts/inter").replace(/\/$/, "");
  return `@font-face { font-family: "InterV"; src: url("${base}/InterVariable.woff2") format("woff2"); font-weight: 100 900; font-style: normal; font-display: block; }
@font-face { font-family: "InterV"; src: url("${base}/InterVariable-Italic.woff2") format("woff2"); font-weight: 100 900; font-style: italic; font-display: block; }
.ap-root { font-family: "InterV", system-ui, sans-serif; font-optical-sizing: auto; -webkit-font-smoothing: antialiased; }
.ap-tnum { font-variant-numeric: tabular-nums; font-feature-settings: "tnum" 1; }`;
};
// Layout that measures text (canvas measureText) must not run before InterV is loaded: a measure taken earlier
// silently uses the fallback font (narrower) and Remotion never re-renders that frame, so words overlap. This hook holds
// the frame (delayRender) until every measured weight is loaded, then re-renders.
const MEASURED = ['600 40px "InterV"', '700 40px "InterV"', '800 40px "InterV"', '900 40px "InterV"'];
let interReady = false;
export const useInterReady = (): boolean => {
  const [ready, setReady] = useState(interReady);
  const [handle] = useState(() => (interReady ? null : delayRender("inter-measure")));
  useEffect(() => {
    if (ready) return;
    let live = true;
    const done = () => { interReady = true; if (live) setReady(true); };
    Promise.all(MEASURED.map((f) => document.fonts.load(f))).then(done, done);
    return () => { live = false; };
  }, [ready]);
  useEffect(() => { if (ready && handle != null) continueRender(handle); }, [ready, handle]);
  return ready;
};

export const AppleFonts: React.FC = () => {
  const [handle] = useState(() => delayRender("apple-fonts"));
  useEffect(() => {
    Promise.all(['400 40px "InterV"', '600 40px "InterV"', '700 100px "InterV"', 'italic 600 40px "InterV"'].map((f) => document.fonts.load(f)))
      .then(() => continueRender(handle))
      .catch(() => continueRender(handle));
  }, [handle]);
  return <style>{appleFontCss()}</style>;
};
