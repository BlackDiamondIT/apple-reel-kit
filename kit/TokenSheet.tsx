// Token sheet (still-friendly): palette light/dark, type ramp, radii, materials, springs - over a busy background so
// the glass reads. `t` drives an optional cascade-in (used as the first beat of the Showcase composition).
import React from "react";
import { AbsoluteFill } from "remotion";
import { SYSTEM, SYSTEM_NAMES, GRAYS, GrayColor, TYPE_PT, TypeStyle, typeCss, RADII, MATERIALS, MaterialName, SPRINGS, springConfig, REEL_TYPE, sys, SpringName } from "./tokens";
import { AppleFonts, AppleScope, springAt, clamp, useTime } from "./scope";
import { AppleStage } from "./Stage";
import { Glass, Squircle } from "./primitives";

const H2: React.FC<{ children: React.ReactNode; dark?: boolean }> = ({ children, dark }) => (
  <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: "-0.02em", color: dark ? "#fff" : "#000", marginBottom: 14 }}>{children}</div>
);

export const TokenSheet: React.FC<{ t?: number; animate?: boolean }> = ({ t: tIn, animate = false }) => {
  const t = useTime(tIn);
  const pop = (i: number, base = 0) => (animate ? clamp(springAt(t - base - i * 0.03, "bouncy"), 0, 1.3) : 1);
  const fade = (base: number) => (animate ? clamp(springAt(t - base, "smooth") * 1.5) : 1);
  const X = 48, W = 1080 - 2 * X;
  const typeK = 1.62; // ramp drawn at 1.62 px/pt so all eleven steps fit; reel use is 2.75 px/pt
  const ramp = Object.keys(TYPE_PT) as TypeStyle[];
  return (
    <AppleScope mode="light">
      <AppleStage variant="vivid" t={t} />
      {/* header */}
      <div style={{ position: "absolute", left: X + 8, top: 70, color: "#fff", textShadow: "0 2px 18px rgba(0,0,0,.25)", opacity: fade(0) }}>
        <div style={{ fontSize: 30, fontWeight: 600, letterSpacing: "0.02em", opacity: 0.85 }}>GLASS KIT · iOS 26 STYLE</div>
        <div style={{ fontSize: 110, fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1.0 }}>Tokens</div>
      </div>
      {/* color */}
      <Glass x={X} y={262} w={W} h={420} r={32 * 1.6} material="regular" opacity={fade(0.05)}>
        <div style={{ position: "absolute", left: 30, top: 24, right: 30 }}>
          <H2>Color <span style={{ fontSize: 22, fontWeight: 500, color: "rgba(60,60,67,.6)" }}>system · light / dark</span></H2>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            {SYSTEM_NAMES.map((n, i) => (
              <div key={n} style={{ width: 70, textAlign: "center", transform: `scale(${pop(i, 0.1)})` }}>
                <div style={{ width: 58, height: 58, margin: "0 auto", borderRadius: 29, background: SYSTEM[n][0], boxShadow: "inset 0 0 0 1px rgba(0,0,0,.06)" }} />
                <div style={{ fontSize: 15, fontWeight: 600, marginTop: 6, color: "#000" }}>{n}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 14, padding: "14px 0 10px", borderRadius: 26, background: "#000", display: "flex", justifyContent: "space-between" }}>
            {SYSTEM_NAMES.map((n, i) => (
              <div key={n} style={{ width: 70, textAlign: "center", transform: `scale(${pop(i, 0.25)})` }}>
                <div style={{ width: 50, height: 50, margin: "0 auto", borderRadius: 25, background: SYSTEM[n][1] }} />
                <div style={{ fontSize: 12, fontWeight: 500, marginTop: 5, color: "rgba(235,235,245,.6)" }}>{SYSTEM[n][1]}</div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
            {(Object.keys(GRAYS) as GrayColor[]).map((g, i) => (
              <div key={g} style={{ flex: 1, height: 52, borderRadius: 14, display: "flex", overflow: "hidden", transform: `scale(${pop(i, 0.4)})` }}>
                <div style={{ flex: 1, background: GRAYS[g][0], fontSize: 14, fontWeight: 600, color: i < 2 ? "#fff" : "#000", padding: "6px 0 0 10px" }}>{g}</div>
                <div style={{ width: "40%", background: GRAYS[g][1] }} />
              </div>
            ))}
          </div>
        </div>
      </Glass>
      {/* type */}
      <Glass x={X} y={700} w={W} h={610} r={32 * 1.6} material="regular" opacity={fade(0.15)}>
        <div style={{ position: "absolute", left: 30, top: 24, right: 30 }}>
          <H2>Type <span style={{ fontSize: 22, fontWeight: 500, color: "rgba(60,60,67,.6)" }}>Inter Variable · iOS type ramp · 1 pt = 2.75 px</span></H2>
          <div style={{ display: "flex", gap: 24 }}>
            <div style={{ flex: 1 }}>
              {ramp.map((k, i) => (
                <div key={k} style={{ display: "flex", alignItems: "baseline", opacity: fade(0.2 + i * 0.03) }}>
                  <span style={{ ...typeCss(k, typeK), color: "#000", flex: 1, whiteSpace: "nowrap" }}>{k === "largeTitle" ? "Large Title" : k[0].toUpperCase() + k.slice(1)}</span>
                  <span style={{ fontSize: 15, color: "rgba(60,60,67,.6)", fontWeight: 500 }} className="ap-tnum">{TYPE_PT[k].size}/{TYPE_PT[k].leading} · {Math.round(TYPE_PT[k].size * 2.75)}px</span>
                </div>
              ))}
            </div>
            <div style={{ width: 330, borderLeft: "1px solid rgba(60,60,67,.18)", paddingLeft: 24 }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: "rgba(60,60,67,.6)", marginBottom: 6 }}>REEL CAPTIONS</div>
              {(["hero", "headline", "subhead"] as const).map((k, i) => (
                <div key={k} style={{ marginBottom: 10, opacity: fade(0.4 + i * 0.06) }}>
                  <div style={{ fontSize: REEL_TYPE[k].size * 0.56, fontWeight: REEL_TYPE[k].weight, letterSpacing: REEL_TYPE[k].tracking, lineHeight: 1.05, color: "#000" }}>
                    {k === "hero" ? "Ship it." : k === "headline" ? <>Leads <span style={{ color: sys("blue") }}>today</span></> : "Auto replies"}
                  </div>
                  <div style={{ fontSize: 14, color: "rgba(60,60,67,.6)", fontWeight: 500 }}>{k} · {REEL_TYPE[k].size}px · {REEL_TYPE[k].weight} · {REEL_TYPE[k].tracking}</div>
                </div>
              ))}
              <div style={{ fontSize: 15, fontWeight: 600, color: "rgba(60,60,67,.6)", margin: "14px 0 6px" }}>MOTION · SwiftUI spring</div>
              {(["smooth", "snappy", "bouncy"] as SpringName[]).map((k) => {
                const c = springConfig(k);
                return (
                  <div key={k} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 16, fontWeight: 500, color: "#000", height: 34 }}>
                    <SpringCurve name={k} />
                    <span style={{ width: 70, fontWeight: 600 }}>{k}</span>
                    <span className="ap-tnum" style={{ color: "rgba(60,60,67,.6)", fontSize: 14 }}>{c.stiffness.toFixed(0)}/{c.damping.toFixed(1)} · b{SPRINGS[k].bounce}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Glass>
      {/* radii */}
      <Glass x={X} y={1320} w={W} h={250} r={32 * 1.6} material="regular" opacity={fade(0.25)}>
        <div style={{ position: "absolute", left: 30, top: 24, right: 30 }}>
          <H2>Radii <span style={{ fontSize: 22, fontWeight: 500, color: "rgba(60,60,67,.6)" }}>pt · continuous corners</span></H2>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
            {([["notif", RADII.notification], ["widget", RADII.widget], ["sheet", RADII.sheet], ["list", RADII.insetList], ["screen", RADII.phoneScreen], ["icon", 0], ["capsule", 999]] as [string, number][]).map(([n, r], i) => {
              const s = 118;
              const rr = n === "icon" ? s * RADII.appIconRatio : n === "capsule" ? s / 2 : Math.min(s / 2, r * 1.6);
              return (
                <div key={n} style={{ textAlign: "center", transform: `scale(${pop(i, 0.5)})` }}>
                  <Squircle w={n === "capsule" ? 118 : s} h={n === "capsule" ? 60 : s * 0.82} r={n === "capsule" ? 30 : rr} fill={["#0088FF", "#6155F5", "#34C759", "#FF8D28", "#1C1C1E", "#FF2D55", "#00C3D0"][i]} />
                  <div style={{ fontSize: 15, fontWeight: 600, marginTop: 6, color: "#000" }}>{n} {n === "icon" ? "22%" : n === "capsule" ? "h/2" : r}</div>
                </div>
              );
            })}
          </div>
        </div>
      </Glass>
      {/* materials over the raw background */}
      <div style={{ position: "absolute", left: X + 8, top: 1596, color: "#fff", fontSize: 34, fontWeight: 700, letterSpacing: "-0.02em", textShadow: "0 2px 14px rgba(0,0,0,.3)", opacity: fade(0.3) }}>
        Materials <span style={{ fontSize: 22, fontWeight: 500, opacity: 0.85 }}>blur pt · fill · saturate 180% · edge light</span>
      </div>
      {(["ultraThin", "thin", "regular", "thick"] as MaterialName[]).map((m, i) => (
        <React.Fragment key={m}>
          {(["light", "dark"] as const).map((mode, j) => {
            const w = (W - 3 * 16) / 4, h = 108;
            const x = X + i * (w + 16), y = 1652 + j * (h + 14);
            return (
              <Glass key={mode} x={x} y={y} w={w} h={h} r={30} material={m} mode={mode} opacity={animate ? clamp(springAt(t - 0.35 - i * 0.05 - j * 0.05, "smooth") * 1.5) : 1}>
                <div style={{ position: "absolute", left: 18, top: 16, color: mode === "light" ? "#000" : "#fff" }}>
                  <div style={{ fontSize: 22, fontWeight: 650, letterSpacing: "-0.02em" }}>{m}</div>
                  <div style={{ fontSize: 15, fontWeight: 500, opacity: 0.6, marginTop: 4 }} className="ap-tnum">{mode} · blur {MATERIALS[m].blur} · {Math.round(MATERIALS[m].fill * 100)}%</div>
                </div>
              </Glass>
            );
          })}
        </React.Fragment>
      ))}
    </AppleScope>
  );
};

const SpringCurve: React.FC<{ name: SpringName }> = ({ name }) => {
  const W = 60, H = 26;
  const pts = Array.from({ length: 31 }).map((_, i) => {
    const x = (i / 30) * W, v = springAt((i / 30) * 0.9, name);
    return `${i ? "L" : "M"}${x.toFixed(1)} ${(H - v * H * 0.8).toFixed(1)}`;
  }).join(" ");
  return <svg width={W} height={H}><line x1={0} x2={W} y1={H - H * 0.8} y2={H - H * 0.8} stroke="rgba(60,60,67,.25)" strokeDasharray="2 3" /><path d={pts} fill="none" stroke={sys("blue")} strokeWidth={2.5} strokeLinecap="round" /></svg>;
};

export const AppleTokens: React.FC = () => (
  <AbsoluteFill className="ap-root" style={{ background: "#fff" }}>
    <AppleFonts />
    <TokenSheet animate={false} />
  </AbsoluteFill>
);
