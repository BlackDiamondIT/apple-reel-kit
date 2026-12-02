// Primitives: continuous-corner squircle, Liquid Glass panel, app icon tile, capsule buttons, chips.
import React from "react";
import { alpha, glassEdge, glassOuter, MaterialName, MATERIALS, materialFill, Mode, RADII, SystemColor, SYSTEM } from "./tokens";
import { useApple, springAt, mix, clamp, useTime } from "./scope";
import { Icon, GlyphName } from "./icons";

// ---------- continuous corner (Figma-style corner smoothing; 0.6 ~ iOS) ----------
const rad = (d: number) => (d * Math.PI) / 180;
export const squirclePath = (w: number, h: number, r: number, smoothing = 0.6) => {
  const budget = Math.min(w, h) / 2;
  r = Math.min(r, budget);
  if (r <= 0) return `M0 0H${w}V${h}H0Z`;
  let sm = smoothing;
  let p = (1 + sm) * r;
  if (p > budget) { sm = Math.max(0, Math.min(sm, budget / r - 1)); p = Math.min(p, budget); }
  const arcMeasure = 90 * (1 - sm);
  const arc = Math.sin(rad(arcMeasure / 2)) * r * Math.SQRT2;
  const alphaA = (90 - arcMeasure) / 2;
  const p3p4 = r * Math.tan(rad(alphaA / 2));
  const beta = 45 * sm;
  const c = p3p4 * Math.cos(rad(beta));
  const d = c * Math.tan(rad(beta));
  const b = (p - arc - c - d) / 3;
  const a = 2 * b;
  const f = (n: number) => n.toFixed(3);
  return [
    `M${f(w - p)} 0`,
    `c${f(a)} 0 ${f(a + b)} 0 ${f(a + b + c)} ${f(d)}`,
    `a${f(r)} ${f(r)} 0 0 1 ${f(arc)} ${f(arc)}`,
    `c${f(d)} ${f(c)} ${f(d)} ${f(b + c)} ${f(d)} ${f(a + b + c)}`,
    `L${f(w)} ${f(h - p)}`,
    `c0 ${f(a)} 0 ${f(a + b)} ${f(-d)} ${f(a + b + c)}`,
    `a${f(r)} ${f(r)} 0 0 1 ${f(-arc)} ${f(arc)}`,
    `c${f(-c)} ${f(d)} ${f(-(b + c))} ${f(d)} ${f(-(a + b + c))} ${f(d)}`,
    `L${f(p)} ${f(h)}`,
    `c${f(-a)} 0 ${f(-(a + b))} 0 ${f(-(a + b + c))} ${f(-d)}`,
    `a${f(r)} ${f(r)} 0 0 1 ${f(-arc)} ${f(-arc)}`,
    `c${f(-d)} ${f(-c)} ${f(-d)} ${f(-(b + c))} ${f(-d)} ${f(-(a + b + c))}`,
    `L0 ${f(p)}`,
    `c0 ${f(-a)} 0 ${f(-(a + b))} ${f(d)} ${f(-(a + b + c))}`,
    `a${f(r)} ${f(r)} 0 0 1 ${f(arc)} ${f(-arc)}`,
    `c${f(c)} ${f(-d)} ${f(b + c)} ${f(-d)} ${f(a + b + c)} ${f(-d)}`,
    "Z",
  ].join(" ");
};
// clip-path for a w x h box (pixels); falls back to border-radius when the box is a capsule
export const squircleClip = (w: number, h: number, r: number, smoothing = 0.6) => `path("${squirclePath(w, h, r, smoothing)}")`;

const posStyle = (x?: number, y?: number): React.CSSProperties => (x != null || y != null ? { position: "absolute", left: x ?? 0, top: y ?? 0 } : { position: "relative" });

// Opaque continuous-corner surface (cards, widgets, tiles)
export const Squircle: React.FC<{ x?: number; y?: number; w: number; h: number; r: number; fill?: string; smoothing?: number; shadow?: string; stroke?: string; opacity?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({
  x, y, w, h, r, fill = "#fff", smoothing = 0.6, shadow, stroke, opacity = 1, style, children,
}) => (
  <div style={{ ...posStyle(x, y), width: w, height: h, ...style }}>
    {shadow ? <div style={{ position: "absolute", inset: 0, borderRadius: r * 1.08, boxShadow: shadow, opacity }} /> : null}
    <div style={{ position: "absolute", inset: 0, background: fill, clipPath: squircleClip(w, h, r, smoothing), opacity, overflow: "hidden" }}>
      {stroke ? <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}><path d={squirclePath(w, h, r, smoothing)} fill="none" stroke={stroke} strokeWidth={2} /></svg> : null}
      {children}
    </div>
  </div>
);

// ---------- Liquid Glass panel ----------
// Layers: outer shadow (rounded rect) | backdrop blur + fill + Framework7 edge light (clipped to the squircle) |
// specular sheen | content. Opacity is applied per layer: an ancestor with opacity < 1 would become the backdrop
// root and the blur would see nothing, so NEVER fade a Glass by fading its parent - pass `opacity`.
export type GlassProps = {
  x?: number; y?: number; w: number; h: number; r: number;
  material?: MaterialName; mode?: Mode; tint?: string; tintAlpha?: number; opacity?: number;
  continuous?: boolean; shadow?: boolean | string; sheen?: number; edge?: boolean;
  style?: React.CSSProperties; contentStyle?: React.CSSProperties; children?: React.ReactNode;
};
export const Glass: React.FC<GlassProps> = ({
  x, y, w, h, r, material = "glass", mode, tint, tintAlpha = 0.22, opacity = 1, continuous = true, shadow = true, sheen = 0.25, edge = true, style, contentStyle, children,
}) => {
  const A = useApple({ mode });
  const m = MATERIALS[material];
  const k = A.pt; // edge recipe is in device px (= pt); scale it up
  const capsule = r >= Math.min(w, h) / 2 - 0.5;
  const clip = continuous && !capsule ? squircleClip(w, h, r) : undefined;
  const br = capsule ? Math.min(w, h) / 2 : r;
  const fill = materialFill(material, A.mode);
  const sx = mix(-0.3, 1.3, sheen);
  return (
    <div style={{ ...posStyle(x, y), width: w, height: h, ...style }}>
      {shadow ? <div style={{ position: "absolute", inset: 0, borderRadius: br, boxShadow: typeof shadow === "string" ? shadow : glassOuter(A.mode, k * 0.9), opacity }} /> : null}
      <div
        style={{
          position: "absolute", inset: 0, borderRadius: br, clipPath: clip, opacity,
          backdropFilter: `saturate(${m.sat * 100}%) blur(${(m.blur * k).toFixed(1)}px)`,
          WebkitBackdropFilter: `saturate(${m.sat * 100}%) blur(${(m.blur * k).toFixed(1)}px)`,
          background: tint ? `linear-gradient(${alpha(tint, tintAlpha)}, ${alpha(tint, tintAlpha)}), ${fill}` : fill,
          boxShadow: edge ? glassEdge(A.mode, 1 + (k - 1) * 0.38) : undefined,
        }}
      >
        {/* specular sheen: a soft light band that drifts with `sheen` (idle life) */}
        <div style={{ position: "absolute", inset: 0, borderRadius: br, overflow: "hidden" }}>
          <div style={{ position: "absolute", left: `${sx * 100 - 60}%`, top: "-40%", width: "60%", height: "180%", transform: "rotate(18deg)",
            background: `linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,${A.dark ? 0.06 : 0.16}) 50%, rgba(255,255,255,0) 100%)` }} />
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(160deg, rgba(255,255,255,${A.dark ? 0.1 : 0.22}) 0%, rgba(255,255,255,0) 34%)` }} />
        </div>
      </div>
      <div style={{ position: "absolute", inset: 0, opacity, ...contentStyle }}>{children}</div>
    </div>
  );
};

// ---------- App icon tile (made-up apps; gradient + drawn glyph) ----------
export type AppSpec = { name: string; glyph: GlyphName; colors: [string, string]; glyphColor?: string };
export const APPS: Record<string, AppSpec> = {
  pipeline: { name: "Pipeline", glyph: "person2", colors: ["#3FE07A", "#16A34A"] },
  relay: { name: "Relay", glyph: "envelope", colors: ["#4FB2FF", "#0A6CFF"] },
  northstar: { name: "Northstar", glyph: "chart", colors: ["#8C7BFF", "#4B3BDB"] },
  beacon: { name: "Beacon", glyph: "bell", colors: ["#FFB547", "#FF7A1A"] },
  atlas: { name: "Atlas", glyph: "mapPin", colors: ["#3EE0D0", "#00A3B4"] },
  ledgerly: { name: "Ledgerly", glyph: "dollar", colors: ["#E36BFF", "#A21CCF"] },
  slate: { name: "Slate", glyph: "calendar", colors: ["#FF6B6E", "#E5252A"] },
  spark: { name: "Spark AI", glyph: "sparkle", colors: ["#2B2B33", "#0B0B10"], glyphColor: "#FFFFFF" },
  shipyard: { name: "Shipyard", glyph: "code", colors: ["#5B6170", "#2C313C"] },
  pulse: { name: "Pulse", glyph: "heart", colors: ["#FF5C8A", "#FF2D55"] },
};
export const AppIcon: React.FC<{ app: AppSpec | keyof typeof APPS; size: number; x?: number; y?: number; shadow?: boolean; label?: boolean; labelColor?: string; style?: React.CSSProperties }> = ({
  app, size, x, y, shadow = false, label = false, labelColor = "#fff", style,
}) => {
  const a = typeof app === "string" ? APPS[app] : app;
  const r = size * RADII.appIconRatio;
  const g = size * 0.58;
  const gc = a.glyphColor ?? "#FFFFFF";
  return (
    <div style={{ ...posStyle(x, y), width: size, height: size, ...style }}>
      {shadow ? <div style={{ position: "absolute", inset: 0, borderRadius: r * 1.1, boxShadow: `0 ${size * 0.06}px ${size * 0.18}px rgba(0,0,0,.22)` }} /> : null}
      <div style={{ position: "absolute", inset: 0, clipPath: squircleClip(size, size, r), background: `linear-gradient(180deg, ${a.colors[0]} 0%, ${a.colors[1]} 100%)` }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(120% 70% at 50% 0%, rgba(255,255,255,.28) 0%, rgba(255,255,255,0) 60%)" }} />
        <svg width={size} height={size} style={{ position: "absolute", inset: 0 }}>
          <path d={squirclePath(size, size, r)} fill="none" stroke="rgba(255,255,255,.22)" strokeWidth={Math.max(1, size * 0.012)} />
        </svg>
        <div style={{ position: "absolute", left: (size - g) / 2, top: (size - g) / 2, filter: `drop-shadow(0 ${size * 0.015}px ${size * 0.03}px rgba(0,0,0,.18))` }}>
          <Icon name={a.glyph} size={g} color={gc} fill weight={1.1} cut={a.colors[1]} />
        </div>
      </div>
      {label ? (
        <div style={{ position: "absolute", top: size + size * 0.1, left: -size * 0.3, width: size * 1.6, textAlign: "center", fontSize: size * 0.19, fontWeight: 500, color: labelColor, letterSpacing: "-0.01em", whiteSpace: "nowrap", textShadow: "0 1px 6px rgba(0,0,0,.25)" }}>{a.name}</div>
      ) : null}
    </div>
  );
};

// ---------- Capsule button ----------
export type PillVariant = "filled" | "tinted" | "gray" | "glass";
export const Pill: React.FC<{
  label: string; icon?: GlyphName; variant?: PillVariant; color?: SystemColor | string; size?: "small" | "regular" | "large";
  x?: number; y?: number; w?: number; t?: number; at?: number; pressAt?: number; mode?: Mode; style?: React.CSSProperties;
}> = ({ label, icon, variant = "filled", color = "blue", size = "regular", x, y, w, t: tIn, at = -1, pressAt, mode, style }) => {
  const A = useApple({ mode });
  const t = useTime(tIn);
  const tc = (SYSTEM as Record<string, readonly string[]>)[color] ? (SYSTEM as Record<string, readonly string[]>)[color][A.dark ? 1 : 0] : color;
  const H = A.p(size === "large" ? 52 : size === "small" ? 30 : 40);
  const fs = A.p(size === "large" ? 17 : size === "small" ? 14 : 15);
  const enter = at < 0 ? 1 : springAt(t - at, "snappy");
  // press: quick dip + release (snappy), glow lift on glass
  const press = pressAt == null ? 0 : clamp((t - pressAt) / 0.08) * (1 - springAt(t - pressAt - 0.1, "snappy"));
  const sc = mix(0.85, 1, enter) * (1 - 0.05 * press);
  const fg = variant === "filled" ? "#fff" : variant === "gray" ? A.c.label : variant === "glass" ? A.c.label : tc;
  const bg = variant === "filled" ? tc : variant === "tinted" ? `linear-gradient(${alpha(tc, A.dark ? 0.24 : 0.15)}, ${alpha(tc, A.dark ? 0.24 : 0.15)}), ${A.dark ? "#1C1C1E" : "#FFFFFF"}` : variant === "gray" ? A.c.fill : "transparent";
  const content = (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: A.p(6), height: H, padding: `0 ${A.p(size === "small" ? 12 : 20)}px`, color: fg, fontSize: fs, fontWeight: 600, letterSpacing: "-0.012em", whiteSpace: "nowrap" }}>
      {icon ? <Icon name={icon} size={fs * 1.15} color={fg} weight={1.15} /> : null}
      <span>{label}</span>
    </div>
  );
  const width = w ?? undefined;
  if (variant === "glass") {
    const ww = w ?? A.p(20) * 2 + label.length * fs * 0.56 + (icon ? fs * 1.5 : 0);
    return (
      <div style={{ ...posStyle(x, y), width: ww, height: H, transform: `scale(${sc})`, ...style }}>
        <Glass w={ww} h={H} r={H / 2} opacity={clamp(enter * 1.4)} tint={press > 0 ? tc : undefined} tintAlpha={0.12 * press}>{content}</Glass>
      </div>
    );
  }
  return (
    <div style={{ ...posStyle(x, y), width, height: H, borderRadius: H / 2, background: bg, transform: `scale(${sc})`, opacity: clamp(enter * 1.4), filter: press > 0 ? `brightness(${1 - 0.12 * press})` : undefined, display: "inline-block", ...style }}>{content}</div>
  );
};

// ---------- Chip / Tag ----------
export const Chip: React.FC<{ label: string; color?: SystemColor | string; icon?: GlyphName; filled?: boolean; x?: number; y?: number; t?: number; at?: number; mode?: Mode; size?: number; style?: React.CSSProperties }> = ({
  label, color = "blue", icon, filled = false, x, y, t: tIn, at = -1, mode, size = 15, style,
}) => {
  const A = useApple({ mode });
  const t = useTime(tIn);
  const tc = (SYSTEM as Record<string, readonly string[]>)[color] ? (SYSTEM as Record<string, readonly string[]>)[color][A.dark ? 1 : 0] : color;
  const e = at < 0 ? 1 : springAt(t - at, "bouncy");
  const H = A.p(size * 1.95);
  return (
    <div style={{ ...posStyle(x, y), display: "inline-flex", alignItems: "center", gap: A.p(5), height: H, padding: `0 ${A.p(size * 0.8)}px`, borderRadius: H / 2,
      background: filled ? tc : alpha(tc, A.dark ? 0.26 : 0.14), color: filled ? "#fff" : tc, fontSize: A.p(size), fontWeight: 600, letterSpacing: "-0.01em", whiteSpace: "nowrap",
      transform: `scale(${mix(0.6, 1, e)})`, opacity: clamp(e * 2), ...style }}>
      {icon ? <Icon name={icon} size={A.p(size * 1.05)} color={filled ? "#fff" : tc} weight={1.2} fill={icon === "bolt" || icon === "sparkle" || icon === "flame" || icon === "star"} /> : null}
      {label}
    </div>
  );
};
