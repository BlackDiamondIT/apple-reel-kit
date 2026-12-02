// Content cards: Widget (stat / chart / list in small / medium / large), ChartCard (bars / line), MapCard, MailCard.
import React from "react";
import { alpha, Mode, RADII, SHADOW, sys, SystemColor } from "./tokens";
import { useApple, useTime, springAt, mix, clamp, easeOut, prog, idle, bob, driftCss } from "./scope";
import { Squircle, Glass, AppIcon, APPS, AppSpec } from "./primitives";
import { Icon, GlyphName } from "./icons";
import { Counter } from "./controls";

const driftTf = driftCss;


const colorOf = (c: string, mode: Mode) => (["red", "orange", "yellow", "green", "mint", "teal", "cyan", "blue", "indigo", "purple", "pink", "brown"].indexOf(c) >= 0 ? sys(c as SystemColor, mode) : c);

// ======================= Widget =======================
export const WIDGET_PT = { small: { w: 158, h: 158 }, medium: { w: 338, h: 158 }, large: { w: 338, h: 354 } } as const;
export type WidgetSize = keyof typeof WIDGET_PT;
export type StatData = { label: string; glyph: GlyphName; color?: SystemColor; value: number; prefix?: string; suffix?: string; decimals?: number; delta: string; up?: boolean; spark?: number[]; caption?: string };
export type ChartData = { label: string; glyph: GlyphName; color?: SystemColor; value: string; delta: string; up?: boolean; bars: number[]; labels: string[]; highlight?: number };
export type ListData = { label: string; glyph: GlyphName; color?: SystemColor; count?: string; items: { title: string; sub: string; color?: SystemColor; doneAt?: number; done?: boolean }[] };

export const Widget: React.FC<{
  size: WidgetSize; kind: "stat" | "chart" | "list"; data: StatData | ChartData | ListData; t?: number; at?: number; x?: number; y?: number; mode?: Mode; glass?: boolean; seed?: number;
}> = ({ size, kind, data, t: tIn, at = 0, x, y, mode, glass = false, seed = 0 }) => {
  const A = useApple({ mode });
  const t = useTime(tIn);
  const S = WIDGET_PT[size];
  const W = A.p(S.w), H = A.p(S.h), r = A.p(RADII.widget);
  const e = springAt(t - at, "snappy");
  const id = idle(t, seed, (A.pt / 2.75) * A.float);
  const pad = A.p(16);
  const tl = t - at; // local clock for content
  let body: React.ReactNode = null;
  if (kind === "stat") body = <StatBody d={data as StatData} W={W} H={H} pad={pad} tl={tl} size={size} />;
  if (kind === "chart") body = <ChartBody d={data as ChartData} W={W} H={H} pad={pad} tl={tl} size={size} />;
  if (kind === "list") body = <ListBody d={data as ListData} W={W} H={H} pad={pad} tl={tl} t={t} size={size} />;
  const wrap: React.CSSProperties = { position: "absolute", left: x ?? 0, top: (y ?? 0) + id.dy * 0.5, width: W, height: H, transform: `${driftTf(t, seed + 0.3, A.drift, at + 0.4)}scale(${mix(0.86, 1, e)})`, transformOrigin: "50% 60%" };
  return (
    <div style={wrap}>
      {glass ? (
        <Glass w={W} h={H} r={r} material="regular" opacity={clamp(e * 1.8)} sheen={id.sheen} mode={mode}>{body}</Glass>
      ) : (
        <Squircle w={W} h={H} r={r} fill={A.dark ? "#1C1C1E" : "#FFFFFF"} shadow={SHADOW.card(A.pt * 0.6)} opacity={clamp(e * 1.8)}>{body}</Squircle>
      )}
    </div>
  );
};
const WHeader: React.FC<{ glyph: GlyphName; label: string; color: string; right?: string }> = ({ glyph, label, color, right }) => {
  const A = useApple();
  return (
    <div style={{ display: "flex", alignItems: "center", gap: A.p(5), fontSize: A.p(13), lineHeight: `${A.p(16)}px`, fontWeight: 600, color, letterSpacing: "-0.005em", whiteSpace: "nowrap" }}>
      <Icon name={glyph} size={A.p(14)} color={color} fill weight={1.2} cut={A.dark ? "#1C1C1E" : "#fff"} />
      <span style={{ flex: 1 }}>{label}</span>
      {right ? <span style={{ color: A.c.secondaryLabel, fontWeight: 500 }}>{right}</span> : null}
    </div>
  );
};
const Spark: React.FC<{ pts: number[]; w: number; h: number; color: string; p: number }> = ({ pts, w, h, color, p }) => {
  const mn = Math.min(...pts), mx = Math.max(...pts);
  const xy = pts.map((v, i) => [(i / (pts.length - 1)) * w, h - ((v - mn) / (mx - mn || 1)) * h * 0.9 - h * 0.05]);
  const d = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const len = w * 1.6;
  const last = xy[xy.length - 1];
  const gid = "spk" + Math.round(w) + color.replace(/[^a-z0-9]/gi, "");
  return (
    <svg width={w} height={h} style={{ overflow: "visible", display: "block" }}>
      <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity={0.28} /><stop offset="1" stopColor={color} stopOpacity={0} /></linearGradient></defs>
      <path d={`${d} L${w} ${h} L0 ${h} Z`} fill={`url(#${gid})`} opacity={p} />
      <path d={d} fill="none" stroke={color} strokeWidth={h * 0.06} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${len * p} ${len}`} />
      {p > 0.97 ? <circle cx={last[0]} cy={last[1]} r={h * 0.075} fill={color} stroke="#fff" strokeWidth={h * 0.035} /> : null}
    </svg>
  );
};
const StatBody: React.FC<{ d: StatData; W: number; H: number; pad: number; tl: number; size: WidgetSize }> = ({ d, W, H, pad, tl, size }) => {
  const A = useApple();
  const col = colorOf(d.color ?? "blue", A.mode);
  // shrink the hero number until it fits the widget (Inter tabular figures ~0.62 em)
  const chars = (d.prefix ?? "").length + String(Math.round(d.value)).length * 1.0 + Math.floor((String(Math.round(d.value)).length - 1) / 3) * 0.45 + (d.suffix ? d.suffix.length * 0.6 : 0);
  const big = Math.min(size === "small" ? 34 : 44, (W - pad * 2) / A.pt / (chars * 0.64));
  return (
    <div style={{ position: "absolute", inset: pad }}>
      <WHeader glyph={d.glyph} label={d.label} color={col} />
      <div style={{ marginTop: A.p(6) }}>
        <Counter to={d.value} at={0.15} duration={1.3} t={tl} prefix={d.prefix} suffix={d.suffix} decimals={d.decimals} size={A.p(big)} weight={700} suffixScale={0.6} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: A.p(3), fontSize: A.p(13), fontWeight: 600, color: d.up === false ? sys("red", A.mode) : sys("green", A.mode), opacity: clamp((tl - 0.6) * 4) }}>
        <Icon name={d.up === false ? "chevronDown" : "arrowUpRight"} size={A.p(12)} color={d.up === false ? sys("red", A.mode) : sys("green", A.mode)} weight={1.6} />
        {d.delta}
        {d.caption ? <span style={{ color: A.c.secondaryLabel, fontWeight: 500 }}>&nbsp;{d.caption}</span> : null}
      </div>
      {d.spark ? (
        <div style={{ position: "absolute", left: 0, bottom: 0 }}>
          <Spark pts={d.spark} w={W - pad * 2} h={H - pad * 2 - A.p(big + 44)} color={col} p={easeOut(prog(tl, 0.3, 1.4))} />
        </div>
      ) : null}
    </div>
  );
};
const ChartBody: React.FC<{ d: ChartData; W: number; H: number; pad: number; tl: number; size: WidgetSize }> = ({ d, W, H, pad, tl }) => {
  const A = useApple();
  const col = colorOf(d.color ?? "indigo", A.mode);
  const leftW = (W - pad * 2) * 0.4;
  const cw = W - pad * 3 - leftW, ch = H - pad * 2 - A.p(18);
  const mx = Math.max(...d.bars);
  const n = d.bars.length, bw = (cw / n) * 0.56;
  const hi = d.highlight ?? n - 1;
  return (
    <>
      <div style={{ position: "absolute", left: pad, top: pad, width: leftW }}>
        <WHeader glyph={d.glyph} label={d.label} color={col} />
        <div style={{ marginTop: A.p(8), fontSize: A.p(30), lineHeight: `${A.p(34)}px`, fontWeight: 700, letterSpacing: "-0.02em", color: A.c.label }} className="ap-tnum">{d.value}</div>
        <div style={{ marginTop: A.p(2), fontSize: A.p(13), fontWeight: 600, color: d.up === false ? sys("red", A.mode) : sys("green", A.mode) }}>{d.delta}</div>
        <div style={{ marginTop: A.p(10), fontSize: A.p(12), color: A.c.secondaryLabel, lineHeight: `${A.p(15)}px` }}>Last 7 days</div>
      </div>
      <svg width={cw} height={ch + A.p(18)} style={{ position: "absolute", left: pad * 2 + leftW, top: pad }}>
        {[0.33, 0.66, 1].map((g, i) => <line key={i} x1={0} x2={cw} y1={ch - ch * g * 0.92} y2={ch - ch * g * 0.92} stroke={A.c.separator} strokeWidth={1} strokeDasharray={`${A.p(2)} ${A.p(3)}`} />)}
        {d.bars.map((v, i) => {
          const p = springAt(tl - 0.2 - i * 0.06, "snappy");
          const bh = Math.max(A.p(4), (v / mx) * ch * 0.92 * p);
          const bx = (i + 0.5) * (cw / n) - bw / 2;
          return (
            <g key={i}>
              <rect x={bx} y={ch - bh} width={bw} height={bh} rx={Math.min(bw / 2, A.p(4))} fill={i === hi ? col : alpha(col, 0.32)} />
              <text x={bx + bw / 2} y={ch + A.p(14)} textAnchor="middle" fontSize={A.p(11)} fontWeight={i === hi ? 700 : 500} fill={i === hi ? A.c.label : A.c.secondaryLabel} fontFamily="InterV">{d.labels[i]}</text>
            </g>
          );
        })}
      </svg>
    </>
  );
};
const ListBody: React.FC<{ d: ListData; W: number; H: number; pad: number; tl: number; t: number; size: WidgetSize }> = ({ d, W, pad, tl }) => {
  const A = useApple();
  const col = colorOf(d.color ?? "orange", A.mode);
  const rowH = A.p(52);
  return (
    <div style={{ position: "absolute", inset: pad }}>
      <WHeader glyph={d.glyph} label={d.label} color={col} right={d.count} />
      <div style={{ marginTop: A.p(10) }}>
        {d.items.map((it, i) => {
          const e = springAt(tl - 0.2 - i * 0.07, "snappy");
          const done = it.done ? 1 : it.doneAt != null ? clamp(springAt(tl - it.doneAt, "bouncy"), 0, 1.25) : 0;
          const ic = colorOf(it.color ?? (d.color ?? "orange"), A.mode);
          return (
            <div key={i} style={{ position: "relative", height: rowH, display: "flex", alignItems: "center", gap: A.p(12), opacity: clamp(e * 1.5), transform: `translateY(${(1 - e) * A.p(10)}px)` }}>
              <div style={{ position: "relative", width: A.p(24), height: A.p(24), flex: "none" }}>
                <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `${A.p(1.6)}px solid ${done > 0.05 ? ic : A.c.gray3}`, boxSizing: "border-box" }} />
                <div style={{ position: "absolute", inset: A.p(3.5), borderRadius: "50%", background: ic, transform: `scale(${done})` }} />
              </div>
              <div style={{ flex: 1, minWidth: 0, borderBottom: i < d.items.length - 1 ? `${Math.max(1, A.p(0.5))}px solid ${A.c.separator}` : "none", height: rowH, display: "flex", flexDirection: "column", justifyContent: "center" }}>
                <div style={{ fontSize: A.p(15), lineHeight: `${A.p(20)}px`, letterSpacing: "-0.012em", color: done > 0.5 ? A.c.secondaryLabel : A.c.label, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{it.title}</div>
                <div style={{ fontSize: A.p(13), lineHeight: `${A.p(17)}px`, color: A.c.secondaryLabel, whiteSpace: "nowrap" }}>{it.sub}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ display: "none", width: W }} />
    </div>
  );
};

// ======================= ChartCard (bars / line) =======================
export const ChartCard: React.FC<{
  kind: "bars" | "line"; w: number; h: number; x?: number; y?: number; t?: number; at?: number; mode?: Mode; color?: SystemColor;
  title: string; value: string; delta?: string; up?: boolean; data: number[]; labels: string[]; unit?: string; glyph?: GlyphName; app?: keyof typeof APPS | AppSpec; glass?: boolean;
}> = ({ kind, w, h, x = 0, y = 0, t: tIn, at = 0, mode, color = "blue", title, value, delta, up = true, data, labels, unit = "", glyph = "chart", app, glass = false }) => {
  const A = useApple({ mode });
  const t = useTime(tIn);
  const tl = t - at;
  const e = springAt(tl, "smooth");
  const id = idle(t, 4.2, (A.pt / 2.75) * A.float);
  const col = colorOf(color, A.mode);
  const pad = A.p(20);
  const head = A.p(118);
  const cw = w - pad * 2 - A.p(34), ch = h - head - pad - A.p(26);
  const raw = Math.max(...data) * 1.02, mag = Math.pow(10, Math.floor(Math.log10(raw))) / 2;
  const mx = Math.ceil(raw / mag) * mag; // "nice" axis max
  const ticks = [0, 0.5, 1].map((g) => mx * g);
  const fmt = (v: number) => (v >= 1000 ? (v / 1000).toFixed(v >= 10000 ? 0 : 1) + "k" : Math.round(v).toString());
  const n = data.length;
  const pts = data.map((v, i) => [(i / (n - 1)) * cw, ch - (v / mx) * ch]);
  const lineP = easeOut(prog(tl, 0.25, 1.5));
  // smooth path (Catmull-Rom -> Bezier)
  const path = pts.map((p, i) => {
    if (i === 0) return `M${p[0]} ${p[1]}`;
    const p0 = pts[i - 2] ?? pts[i - 1], p1 = pts[i - 1], p3 = pts[i + 1] ?? p;
    const c1 = [p1[0] + (p[0] - p0[0]) / 6, p1[1] + (p[1] - p0[1]) / 6], c2 = [p[0] - (p3[0] - p1[0]) / 6, p[1] - (p3[1] - p1[1]) / 6];
    return `C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p[0]} ${p[1]}`;
  }).join(" ");
  const headIdx = Math.min(n - 1, Math.floor(lineP * (n - 1) + 1e-6));
  const gid = "cc" + kind + Math.round(w);
  const body = (
    <>
      <div style={{ position: "absolute", left: pad, top: pad, right: pad }}>
        <div style={{ display: "flex", alignItems: "center", gap: A.p(8), fontSize: A.p(15), fontWeight: 600, color: col }}>
          {app ? <AppIcon app={app} size={A.p(22)} /> : <Icon name={glyph} size={A.p(16)} color={col} fill weight={1.2} cut={A.dark ? "#1C1C1E" : "#fff"} />}
          <span>{title}</span>
          <span style={{ flex: 1 }} />
          <span style={{ color: A.c.secondaryLabel, fontWeight: 500, fontSize: A.p(13) }}>This week</span>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: A.p(10), marginTop: A.p(10) }}>
          <span className="ap-tnum" style={{ fontSize: A.p(34), fontWeight: 700, letterSpacing: "-0.02em", color: A.c.label, lineHeight: `${A.p(40)}px` }}>{value}</span>
          {delta ? <span style={{ fontSize: A.p(15), fontWeight: 600, color: up ? sys("green", A.mode) : sys("red", A.mode) }}>{up ? "▲" : "▼"} {delta}</span> : null}
        </div>
      </div>
      <svg width={w} height={h - head} style={{ position: "absolute", left: 0, top: head, overflow: "visible" }}>
        <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={col} stopOpacity={0.3} /><stop offset="1" stopColor={col} stopOpacity={0} /></linearGradient>
          <clipPath id={gid + "c"}><rect x={-4} y={-20} width={(cw + 8) * lineP} height={ch + 40} /></clipPath></defs>
        <g transform={`translate(${pad} 0)`}>
          {ticks.map((v, i) => (
            <g key={i}>
              <line x1={0} x2={cw} y1={ch - (v / mx) * ch} y2={ch - (v / mx) * ch} stroke={A.c.separator} strokeWidth={1} strokeDasharray={i === 0 ? undefined : `${A.p(2)} ${A.p(3)}`} />
              <text x={cw + A.p(6)} y={ch - (v / mx) * ch + A.p(4)} fontSize={A.p(11)} fill={A.c.secondaryLabel} fontFamily="InterV">{unit}{fmt(v)}</text>
            </g>
          ))}
          {kind === "bars" ? data.map((v, i) => {
            const p = springAt(tl - 0.2 - i * 0.05, "snappy");
            const slot = cw / n, bw = slot * 0.58;
            const bh = Math.max(A.p(3), (v / mx) * ch * p);
            const last = i === n - 1;
            return <rect key={i} x={i * slot + (slot - bw) / 2} y={ch - bh} width={bw} height={bh} rx={Math.min(bw / 2, A.p(5))} fill={last ? col : alpha(col, 0.38)} />;
          }) : (
            <>
              <path d={`${path} L${cw} ${ch} L0 ${ch} Z`} fill={`url(#${gid})`} clipPath={`url(#${gid}c)`} />
              <path d={path} fill="none" stroke={col} strokeWidth={A.p(2.6)} strokeLinecap="round" strokeLinejoin="round" clipPath={`url(#${gid}c)`} />
              {lineP > 0.02 ? (() => {
                const fx = lineP * (n - 1), i0 = Math.min(n - 2, Math.floor(fx)), u = fx - i0;
                const px = mix(pts[i0][0], pts[i0 + 1][0], u), py = mix(pts[i0][1], pts[i0 + 1][1], u);
                const pulse = 1 + 0.25 * (0.5 + 0.5 * Math.sin(t * 5));
                return (
                  <g>
                    <circle cx={px} cy={py} r={A.p(8) * pulse} fill={col} opacity={0.18} />
                    <circle cx={px} cy={py} r={A.p(4.5)} fill={col} stroke="#fff" strokeWidth={A.p(2)} />
                  </g>
                );
              })() : null}
            </>
          )}
          {labels.map((lb, i) => (
            <text key={i} x={kind === "bars" ? (i + 0.5) * (cw / n) : (i / (n - 1)) * cw} y={ch + A.p(18)} textAnchor="middle" fontSize={A.p(11)} fontWeight={i === (kind === "bars" ? n - 1 : headIdx) ? 700 : 500} fill={A.c.secondaryLabel} fontFamily="InterV">{lb}</text>
          ))}
        </g>
      </svg>
    </>
  );
  const r = A.p(RADII.card);
  return (
    <div style={{ position: "absolute", left: x, top: y + id.dy * 0.5, width: w, height: h, transform: `${driftTf(t, 4.2, A.drift, at + 0.5)}scale(${mix(0.94, 1, e)})` }}>
      {glass ? <Glass w={w} h={h} r={r} material="thick" opacity={clamp(e * 1.6)} sheen={id.sheen} mode={mode}>{body}</Glass>
        : <Squircle w={w} h={h} r={r} fill={A.dark ? "#1C1C1E" : "#fff"} shadow={SHADOW.card(A.pt * 0.6)} opacity={clamp(e * 1.6)}>{body}</Squircle>}
    </div>
  );
};

// ======================= MapCard (our own stylised map) =======================
export type MapPin = { x: number; y: number; color?: SystemColor; glyph?: GlyphName; at?: number; label?: string };
export const MapCard: React.FC<{
  w: number; h: number; x?: number; y?: number; t?: number; at?: number; pins: MapPin[]; user?: { x: number; y: number }; mode?: Mode;
  title?: string; subtitle?: string; app?: keyof typeof APPS | AppSpec; zoomFrom?: number;
}> = ({ w, h, x = 0, y = 0, t: tIn, at = 0, pins, user, mode, title, subtitle, app = "atlas", zoomFrom = 1.12 }) => {
  const A = useApple({ mode });
  const t = useTime(tIn);
  const tl = t - at;
  const e = springAt(tl, "smooth");
  const D = A.dark;
  const land = D ? "#22252B" : "#F4F1EA", block = D ? "#2A2E35" : "#ECE8DE", park = D ? "#1F3A2B" : "#CDEAC0", water = D ? "#1B3550" : "#A8D4F5";
  const road = D ? "#3B4049" : "#FFFFFF", roadEdge = D ? "#2A2E35" : "#E2DCCF", hwy = D ? "#7A6A3A" : "#FCD77E", hwyEdge = D ? "#5A4E2A" : "#E9B949";
  const zoom = mix(zoomFrom, 1, easeOut(prog(tl, 0, 1.6))) * (1 + 0.006 * Math.sin(t * 0.6));
  const r = A.p(RADII.card);
  // fixed street network in a 1000 x 1000 space, scaled to the card
  const V = 1000;
  const streets = ["M-50 180 L1050 230", "M-50 520 C 300 480, 650 600, 1050 540", "M-50 820 L1050 760", "M140 -50 L200 1050", "M470 -50 C 440 300, 520 700, 480 1050", "M780 -50 L820 1050"];
  const minor = ["M-50 360 L1050 380", "M-50 680 L1050 650", "M320 -50 L340 1050", "M630 -50 L650 1050", "M910 -50 L930 1050", "M-50 70 L1050 100", "M-50 940 L1050 900"];
  const id = idle(t, 6.6, (A.pt / 2.75) * A.float);
  const pinR = A.p(17);
  return (
    <div style={{ position: "absolute", left: x, top: y + id.dy * 0.4, width: w, height: h, transform: `${driftTf(t, 6.6, A.drift, at + 0.5)}scale(${mix(0.95, 1, e)})` }}>
      <Squircle w={w} h={h} r={r} fill={land} shadow={SHADOW.float(A.pt * 0.6)} opacity={clamp(e * 1.6)}>
        <svg width={w} height={h} viewBox={`0 0 ${V} ${V * (h / w)}`} preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: "50% 50%" }}>
          {/* blocks */}
          {Array.from({ length: 30 }).map((_, i) => {
            const cx = (i % 6) * 170 + 40 + ((i * 37) % 23), cy = Math.floor(i / 6) * 200 + 30 + ((i * 53) % 31);
            return <rect key={i} x={cx} y={cy} width={110 + ((i * 29) % 30)} height={120 + ((i * 17) % 40)} rx={10} fill={block} />;
          })}
          <path d="M560 600 L760 590 L770 740 L600 760 Z" fill={park} />
          <path d="M40 260 C 120 240, 220 280, 250 330 L 230 420 L 60 410 Z" fill={park} />
          <path d="M-60 1000 C 150 900, 260 1000, 420 930 S 760 860, 1060 960 L1060 1200 L-60 1200 Z" fill={water} />
          {streets.map((d, i) => <path key={"e" + i} d={d} stroke={roadEdge} strokeWidth={30} fill="none" strokeLinecap="round" />)}
          {minor.map((d, i) => <path key={"m" + i} d={d} stroke={road} strokeWidth={13} fill="none" />)}
          {streets.map((d, i) => <path key={"s" + i} d={d} stroke={road} strokeWidth={24} fill="none" strokeLinecap="round" />)}
          <path d="M-50 1000 L1050 -20" stroke={hwyEdge} strokeWidth={40} fill="none" />
          <path d="M-50 1000 L1050 -20" stroke={hwy} strokeWidth={32} fill="none" />
          <text x={60} y={170} fontSize={22} fill={D ? "#8E9196" : "#8A8577"} fontFamily="InterV" fontWeight={500} transform="rotate(2.6 60 170)">Market St</text>
          <text x={660} y={548} fontSize={22} fill={D ? "#8E9196" : "#8A8577"} fontFamily="InterV" fontWeight={500}>Harbor Ave</text>
          <text x={598} y={680} fontSize={20} fill={D ? "#5FA77B" : "#4E9A63"} fontFamily="InterV" fontWeight={600}>Linden Park</text>
          <text x={120} y={1000} fontSize={22} fill={D ? "#6E9CC8" : "#4A88BF"} fontFamily="InterV" fontWeight={500} fontStyle="italic">Bay</text>
        </svg>
        {/* user location */}
        {user ? (
          <div style={{ position: "absolute", left: user.x * w, top: user.y * h }}>
            <div style={{ position: "absolute", left: -A.p(30), top: -A.p(30), width: A.p(60), height: A.p(60), borderRadius: "50%", background: alpha(sys("blue", A.mode), 0.18), transform: `scale(${0.6 + 0.4 * ((t * 0.7) % 1)})`, opacity: 1 - ((t * 0.7) % 1) }} />
            <div style={{ position: "absolute", left: -A.p(10), top: -A.p(10), width: A.p(20), height: A.p(20), borderRadius: "50%", background: sys("blue", A.mode), border: `${A.p(3)}px solid #fff`, boxSizing: "border-box", boxShadow: SHADOW.pin(A.pt * 0.5) }} />
          </div>
        ) : null}
        {/* pins */}
        {pins.map((p, i) => {
          const pa = p.at ?? 0.3 + i * 0.12;
          const s = springAt(tl - pa, "bouncy");
          if (tl < pa) return null;
          const c = colorOf(p.color ?? "red", A.mode);
          const lift = (1 - clamp(s)) * A.p(40);
          return (
            <div key={i} style={{ position: "absolute", left: p.x * w, top: p.y * h, transform: `translateY(${-lift + bob(t, i, A.p(0.6), 2.6)}px)` }}>
              <div style={{ position: "absolute", left: -pinR, top: -pinR * 2 - A.p(6), width: pinR * 2, height: pinR * 2, transform: `scale(${s})`, transformOrigin: "50% 120%" }}>
                <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: c, border: `${A.p(2)}px solid #fff`, boxSizing: "border-box", boxShadow: SHADOW.pin(A.pt * 0.6), display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon name={p.glyph ?? "building"} size={pinR * 1.05} color="#fff" fill weight={1.1} cut={c} />
                </div>
                <div style={{ position: "absolute", left: pinR - A.p(5), top: pinR * 2 - A.p(2), width: 0, height: 0, borderLeft: `${A.p(5)}px solid transparent`, borderRight: `${A.p(5)}px solid transparent`, borderTop: `${A.p(7)}px solid #fff` }} />
              </div>
              <div style={{ position: "absolute", left: -A.p(3), top: -A.p(3), width: A.p(6), height: A.p(6), borderRadius: "50%", background: c, border: `${A.p(1.2)}px solid #fff`, opacity: clamp(s) }} />
              {p.label ? (
                <div style={{ position: "absolute", ...(p.x > 0.6 ? { right: pinR + A.p(4) } : { left: pinR + A.p(4) }), top: -pinR * 1.6 - A.p(6), fontSize: A.p(12), fontWeight: 700, color: c, whiteSpace: "nowrap", opacity: clamp(s * 1.4 - 0.4),
                  textShadow: D ? "0 0 3px #000, 0 0 3px #000" : "0 0 3px #fff, 0 0 3px #fff, 0 0 3px #fff" }}>{p.label}</div>
              ) : null}
            </div>
          );
        })}
      </Squircle>
      {title ? (
        <Glass x={A.p(10)} y={h - A.p(10) - A.p(64)} w={w - A.p(20)} h={A.p(64)} r={A.p(RADII.card) - A.p(10)} material="regular" mode={mode} opacity={clamp((tl - 0.4) * 3)} sheen={id.sheen}>
          <AppIcon app={app} size={A.p(40)} x={A.p(12)} y={A.p(12)} />
          <div style={{ position: "absolute", left: A.p(64), top: A.p(13), right: A.p(12) }}>
            <div style={{ fontSize: A.p(16), fontWeight: 600, lineHeight: `${A.p(20)}px`, letterSpacing: "-0.015em", color: A.c.label }}>{title}</div>
            {subtitle ? <div style={{ fontSize: A.p(13), lineHeight: `${A.p(18)}px`, color: A.c.secondaryLabel }}>{subtitle}</div> : null}
          </div>
        </Glass>
      ) : null}
    </div>
  );
};

// ======================= MailCard (compose) =======================
export const MailCard: React.FC<{
  w: number; x?: number; y?: number; t?: number; at?: number; to: string; subject: string; body: string; typeAt?: number; cps?: number; sendAt?: number; mode?: Mode; from?: string;
}> = ({ w, x = 0, y = 0, t: tIn, at = 0, to, subject, body, typeAt = 0.6, cps = 28, sendAt, mode, from = "you@example.com" }) => {
  const A = useApple({ mode });
  const t = useTime(tIn);
  const tl = t - at;
  const e = springAt(tl, "sheet");
  const send = sendAt != null ? springAt(t - sendAt, "smooth") : 0;
  const n = clamp(Math.floor((tl - typeAt) * cps), 0, body.length);
  const typed = body.slice(0, n);
  const lastKey = typeAt + n / cps;
  const caret = n < body.length || (tl - lastKey) < 0.4 ? 1 : (Math.floor((tl - lastKey) / 0.5) % 2 ? 1 : 0);
  const pad = A.p(18);
  const rowH = A.p(46);
  const bodyLines = Math.max(4, Math.ceil(body.length / 34) + 1);
  const h = A.p(60) + rowH * 3 + A.p(16) + bodyLines * A.p(22) + pad;
  const ready = n >= body.length;
  const sepC = A.c.separator;
  const id = idle(t, 8.1, (A.pt / 2.75) * A.float);
  const press = sendAt != null ? clamp((t - sendAt + 0.15) / 0.08) * (1 - clamp((t - sendAt) / 0.1)) : 0;
  const row = (label: string, content: React.ReactNode) => (
    <div style={{ position: "relative", height: rowH, display: "flex", alignItems: "center", gap: A.p(6), padding: `0 ${pad}px`, borderBottom: `${Math.max(1, A.p(0.5))}px solid ${sepC}`, fontSize: A.p(16), letterSpacing: "-0.015em" }}>
      <span style={{ color: A.c.secondaryLabel }}>{label}</span>{content}
    </div>
  );
  return (
    <div style={{ position: "absolute", left: x, top: y + id.dy * 0.4, width: w, height: h, transform: `${driftTf(t, 8.1, A.drift, at + 0.6)}translateY(${(1 - e) * A.p(60) - send * A.p(500)}px) scale(${mix(1, 0.8, send)})` }}>
      <Squircle w={w} h={h} r={A.p(RADII.sheet)} fill={A.dark ? "#1C1C1E" : "#FFFFFF"} shadow={SHADOW.float(A.pt * 0.6)} opacity={clamp(e * 1.6) * (1 - clamp(send * 1.4 - 0.4))}>
        <div style={{ position: "relative", height: A.p(60), display: "flex", alignItems: "center", padding: `0 ${pad}px` }}>
          <span style={{ fontSize: A.p(17), color: A.c.tint, letterSpacing: "-0.02em" }}>Cancel</span>
          <span style={{ flex: 1, textAlign: "center", fontSize: A.p(17), fontWeight: 600, letterSpacing: "-0.02em", color: A.c.label }}>New Message</span>
          <div style={{ width: A.p(34), height: A.p(34), borderRadius: "50%", background: ready ? A.c.tint : A.c.gray4, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - 0.1 * press})` }}>
            <Icon name="arrowUp" size={A.p(18)} color={ready ? "#fff" : A.c.gray} weight={1.6} />
          </div>
        </div>
        <div style={{ borderTop: `${Math.max(1, A.p(0.5))}px solid ${sepC}` }} />
        {row("To:", (
          <span style={{ display: "inline-flex", alignItems: "center", height: A.p(28), padding: `0 ${A.p(10)}px`, borderRadius: A.p(14), background: alpha(A.c.tint, 0.14), color: A.c.tint, fontWeight: 500, transform: `scale(${clamp(springAt(tl - 0.25, "bouncy"), 0, 1.2)})`, transformOrigin: "0 50%" }}>{to}</span>
        ))}
        {row("From:", <span style={{ color: A.c.label }}>{from}</span>)}
        {row("Subject:", <span style={{ color: A.c.label, fontWeight: 500 }}>{subject}</span>)}
        <div style={{ padding: `${A.p(14)}px ${pad}px`, fontSize: A.p(16), lineHeight: `${A.p(22)}px`, letterSpacing: "-0.015em", color: A.c.label, whiteSpace: "pre-wrap" }}>
          {typed}
          <span style={{ display: "inline-block", width: A.p(2), height: A.p(20), marginLeft: A.p(1), verticalAlign: "-15%", background: A.c.tint, opacity: tl >= typeAt - 0.2 ? caret : 0, borderRadius: A.p(1) }} />
        </div>
      </Squircle>
    </div>
  );
};
