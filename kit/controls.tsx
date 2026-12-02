// Controls: Toggle, ProgressRing, Counter (Apple numericText-style rolling digits), SearchField.
import React from "react";
import { alpha, glassEdge, Mode, SHADOW, sys, SystemColor, FONT } from "./tokens";
import { useApple, useTime, springAt, mix, clamp, easeOut, prog, driftCss } from "./scope";
import { Glass } from "./primitives";
import { Icon } from "./icons";

const colorOf = (c: string, mode: Mode) => (["red", "orange", "yellow", "green", "mint", "teal", "cyan", "blue", "indigo", "purple", "pink", "brown"].indexOf(c) >= 0 ? sys(c as SystemColor, mode) : c);

// ---------- Toggle (iOS 26: 64x28 pt track, pill knob; knob turns to liquid glass and stretches while moving) ----------
export const Toggle: React.FC<{ on?: boolean; switchAt?: number; t?: number; x?: number; y?: number; color?: SystemColor | string; mode?: Mode; style?: React.CSSProperties }> = ({
  on = true, switchAt, t: tIn, x, y, color = "green", mode, style,
}) => {
  const A = useApple({ mode });
  const t = useTime(tIn);
  const W = A.p(64), H = A.p(28), kw = A.p(38), kh = A.p(24), pad = A.p(2);
  // s: 0 = off, 1 = on
  let s = on ? 1 : 0;
  let moving = 0;
  if (switchAt != null) {
    const sp = springAt(t - switchAt, "snappy");
    s = on ? sp : 1 - sp;
    const dt = t - switchAt;
    moving = dt > 0 ? Math.sin(Math.PI * clamp(dt / 0.42)) : 0;
  }
  const on01 = clamp(s);
  const tc = colorOf(color, A.mode);
  const kW = kw + A.p(10) * moving, kH = kh + A.p(6) * moving;
  const kx = mix(pad, W - kw - pad, clamp(s, -0.1, 1.1)) - (kW - kw) / 2;
  const ky = (H - kH) / 2;
  const trackOff = A.c.toggleOff;
  return (
    <div style={{ position: x != null || y != null ? "absolute" : "relative", left: x, top: y, width: W, height: H, ...style }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: H / 2, background: trackOff }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: H / 2, background: tc, opacity: on01 }} />
      {/* knob: opaque white at rest, clear glass in motion */}
      <div style={{ position: "absolute", left: kx, top: ky, width: kW, height: kH, borderRadius: kH / 2,
        background: `rgba(255,255,255,${mix(1, 0.28, moving)})`, boxShadow: moving > 0.05 ? glassEdge("light", A.pt * 0.5) + ", " + SHADOW.knob(A.pt * 0.6) : SHADOW.knob(A.pt * 0.6),
        backdropFilter: moving > 0.05 ? `blur(${A.p(2)}px) saturate(160%)` : undefined }} />
    </div>
  );
};

// ---------- Progress ring(s) (Activity-ring proportions: stroke ~ 0.12 of diameter, round caps) ----------
export type Ring = { value: number; color: SystemColor | string };
export const ProgressRing: React.FC<{
  rings: Ring[]; size: number; stroke?: number; gap?: number; at?: number; duration?: number; t?: number; x?: number; y?: number; mode?: Mode; children?: React.ReactNode; track?: boolean;
}> = ({ rings, size, stroke, gap, at = 0, duration = 1.4, t: tIn, x, y, mode, children, track = true }) => {
  const A = useApple({ mode });
  const t = useTime(tIn);
  const sw = stroke ?? size * 0.12;
  const g = gap ?? sw * 0.12;
  return (
    <div style={{ position: x != null || y != null ? "absolute" : "relative", left: x, top: y, width: size, height: size }}>
      <svg width={size} height={size} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {rings.map((rg, i) => {
          const r = size / 2 - sw / 2 - i * (sw + g);
          const c = 2 * Math.PI * r;
          const col = colorOf(rg.color, A.mode);
          const p = rg.value * easeOut(prog(t, at + i * 0.12, at + i * 0.12 + duration));
          const breathe = 1 + 0.004 * Math.sin(t * 2.2 + i); // idle shimmer on the stroke
          const len = Math.max(0.0001, Math.min(p, 0.999)) * c;
          const endA = -Math.PI / 2 + 2 * Math.PI * p;
          return (
            <g key={i} transform={`rotate(-90 ${size / 2} ${size / 2})`}>
              {track ? <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={alpha(col, A.dark ? 0.25 : 0.18)} strokeWidth={sw} /> : null}
              {p > 0.001 ? (
                <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={col} strokeWidth={sw * breathe} strokeLinecap="round" strokeDasharray={`${len} ${c}`} />
              ) : null}
              {p > 0.85 ? (
                // end-cap shadow so the overlap past 100% reads (Activity style)
                <circle cx={size / 2 + r * Math.cos(endA + Math.PI / 2)} cy={size / 2 + r * Math.sin(endA + Math.PI / 2)} r={sw / 2} fill={col}
                  style={{ filter: `drop-shadow(${sw * 0.12}px 0 ${sw * 0.12}px rgba(0,0,0,.35))` }} />
              ) : null}
            </g>
          );
        })}
      </svg>
      {children ? <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>{children}</div> : null}
    </div>
  );
};

// ---------- Counter: numericText-style digit transitions (new digit rises in from below with blur) ----------
const pow10 = (n: number) => Math.pow(10, n);
export const counterValue = (t: number, from: number, to: number, at: number, duration: number) => from + (to - from) * easeOut(prog(t, at, at + duration));
export const Counter: React.FC<{
  from?: number; to: number; at?: number; duration?: number; t?: number; prefix?: string; suffix?: string; decimals?: number; commas?: boolean;
  size?: number; weight?: number; color?: string; x?: number; y?: number; mode?: Mode; style?: React.CSSProperties; suffixScale?: number;
}> = ({ from = 0, to, at = 0, duration = 1.6, t: tIn, prefix = "", suffix = "", decimals = 0, commas = true, size = 120, weight = 700, color, x, y, mode, style, suffixScale = 1 }) => {
  const A = useApple({ mode });
  const t = useTime(tIn);
  const sc = pow10(decimals);
  const F = Math.round(from * sc), T = Math.round(to * sc);
  const vAt = (tt: number) => counterValue(tt, F, T, at, duration);
  const v = Math.floor(vAt(t) + 1e-6);
  const up = T >= F;
  // time when the value last crossed a multiple of 10^i (bisection on the monotone curve)
  const crossTime = (target: number) => {
    let lo = at, hi = at + duration;
    for (let k = 0; k < 24; k++) { const mid = (lo + hi) / 2; const vm = vAt(mid); if (up ? vm >= target : vm <= target) hi = mid; else lo = mid; }
    return hi;
  };
  const places = Math.max(String(Math.abs(T)).length, String(Math.abs(F)).length, decimals + 1);
  const dW = size * 0.62; // Inter tabular figure advance (approx 0.62 em at 700)
  const cols: React.ReactNode[] = [];
  const ink = color ?? A.c.label;
  // blur via text-shadow (CSS filter on text inside rounded/clipped parents leaves box artifacts in headless Chrome)
  const soft = (b: number): React.CSSProperties => (b < 0.4 ? {} : { color: "transparent", textShadow: `0 0 ${b.toFixed(1)}px ${ink}` });
  for (let i = places - 1; i >= 0; i--) {
    const unit = pow10(i);
    const cur = Math.floor(Math.abs(v) / unit) % 10;
    const shown = i <= decimals || Math.abs(v) >= unit;
    // width/opacity of a leading column grows in when the value first reaches it
    let vis = shown ? 1 : 0;
    if (i > decimals) { const tc = crossTime(unit); vis = Math.abs(v) >= unit ? clamp(springAt(t - tc, "snappy")) : 0; if (Math.abs(F) >= unit) vis = 1; }
    // digit transition
    const k = Math.floor(Math.abs(v) / unit);
    const tChange = k * unit === Math.abs(F) || t < at ? -99 : crossTime(k * unit);
    const a = clamp(springAt(t - tChange, { duration: 0.32, bounce: 0.1 }));
    const prev = (cur + (up ? 9 : 1)) % 10;
    const col = (
      <span key={"d" + i} style={{ position: "relative", display: "inline-block", width: dW * vis, height: size * 1.1, overflow: "hidden", opacity: vis, verticalAlign: "top" }}>
        <span style={{ position: "absolute", left: 0, width: dW, textAlign: "center", top: (1 - a) * size * 0.55 * (up ? 1 : -1), opacity: a, ...soft((1 - a) * size * 0.06) }}>{cur}</span>
        {a < 0.97 && t - tChange < 0.6 ? <span style={{ position: "absolute", left: 0, width: dW, textAlign: "center", top: -a * size * 0.55 * (up ? 1 : -1), opacity: clamp(1 - a * 1.5), ...soft(a * size * 0.06) }}>{prev}</span> : null}
      </span>
    );
    cols.push(col);
    if (i === decimals && decimals > 0) cols.push(<span key="dp" style={{ display: "inline-block" }}>.</span>);
    if (commas && i > decimals && (i - decimals) % 3 === 0) {
      const sepVis = vis;
      cols.push(<span key={"c" + i} style={{ display: "inline-block", width: size * 0.28 * sepVis, opacity: sepVis, overflow: "hidden", textAlign: "center" }}>,</span>);
    }
  }
  return (
    <div className="ap-tnum" style={{ position: x != null || y != null ? "absolute" : "relative", left: x, top: y, display: "inline-flex", alignItems: "baseline", fontFamily: FONT.family, fontSize: size, fontWeight: weight, lineHeight: `${size * 1.1}px`, letterSpacing: "-0.02em", color: ink, whiteSpace: "nowrap", ...style }}>
      {prefix ? <span>{prefix}</span> : null}
      {cols}
      {suffix ? <span style={{ fontSize: size * suffixScale, marginLeft: size * 0.04 }}>{suffix}</span> : null}
    </div>
  );
};

// ---------- Search field (iOS 26 capsule, glass or filled) with typing caret ----------
export const SearchField: React.FC<{
  text: string; at?: number; cps?: number; t?: number; w: number; x?: number; y?: number; placeholder?: string; glass?: boolean; mode?: Mode; focusAt?: number; mic?: boolean;
}> = ({ text, at = 0.3, cps = 13, t: tIn, w, x, y, placeholder = "Search", glass = true, mode, focusAt, mic = true }) => {
  const A = useApple({ mode });
  const t = useTime(tIn);
  const H = A.p(48);
  const fs = A.p(17);
  const n = clamp(Math.floor((t - at) * cps), 0, text.length);
  const typed = text.slice(0, n);
  const lastKey = at + n / cps;
  const focused = t >= (focusAt ?? at - 0.25);
  const typing = n > 0 && n < text.length;
  const blink = typing || t - lastKey < 0.45 ? 1 : (Math.floor((t - lastKey) / 0.5) % 2 === 0 ? 0 : 1);
  const fe = focusAt != null ? springAt(t - focusAt, "snappy") : 1;
  const inner = (
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", padding: `0 ${A.p(14)}px`, gap: A.p(8) }}>
      <Icon name="search" size={A.p(19)} color={A.c.secondaryLabel} weight={1.15} />
      <div style={{ flex: 1, position: "relative", fontSize: fs, letterSpacing: "-0.02em", whiteSpace: "nowrap", overflow: "hidden", color: typed ? A.c.label : A.c.secondaryLabel, display: "flex", alignItems: "center", height: H }}>
        <span>{typed || (focused ? "" : placeholder)}</span>
        {focused ? <span style={{ display: "inline-block", width: A.p(2), height: A.p(22), marginLeft: A.p(1), borderRadius: A.p(1), background: A.c.tint, opacity: blink }} /> : null}
        {!typed && focused ? <span style={{ color: A.c.secondaryLabel, marginLeft: A.p(1) }}>{placeholder}</span> : null}
      </div>
      {n > 0 ? (
        <div style={{ width: A.p(18), height: A.p(18), borderRadius: "50%", background: A.c.gray3, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${clamp(springAt(t - at, "bouncy"), 0, 1.2)})` }}>
          <Icon name="xmark" size={A.p(10)} color={A.dark ? "#000" : "#fff"} weight={1.6} />
        </div>
      ) : mic ? <Icon name="mic" size={A.p(19)} color={A.c.secondaryLabel} fill /> : null}
    </div>
  );
  const sc = mix(0.96, 1, fe);
  if (glass) {
    return (
      <div style={{ position: "absolute", left: x, top: y, width: w, height: H, transform: `${driftCss(t, 9.3, A.drift, (focusAt ?? at) + 0.4)}scale(${sc})` }}>
        <Glass w={w} h={H} r={H / 2} material="glass">{inner}</Glass>
      </div>
    );
  }
  return <div style={{ position: "absolute", left: x, top: y, width: w, height: H, borderRadius: H / 2, background: A.c.tertiaryFill, transform: `${driftCss(t, 9.3, A.drift, (focusAt ?? at) + 0.4)}scale(${sc})` }}>{inner}</div>;
};
