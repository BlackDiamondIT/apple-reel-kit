// Surfaces: NotificationBanner / NotificationStack, Sheet, Alert, ListCell / InsetList.
import React from "react";
import { Mode, RADII, SHADOW, sys, SystemColor, MaterialName } from "./tokens";
import { useApple, useTime, springAt, mix, clamp, idle, driftCss, AppleScope } from "./scope";
import { Glass, AppIcon, AppSpec, APPS, Squircle } from "./primitives";
import { Icon, GlyphName } from "./icons";
import { Toggle } from "./controls";

const colorOf = (c: string, mode: Mode) => (["red", "orange", "yellow", "green", "mint", "teal", "cyan", "blue", "indigo", "purple", "pink", "brown", "gray"].indexOf(c) >= 0 ? (c === "gray" ? "#8E8E93" : sys(c as SystemColor, mode)) : c);

// ======================= Notification =======================
export type NotificationSpec = { app: AppSpec | keyof typeof APPS; title: string; body: string; time?: string; lines?: number; thumb?: React.ReactNode };
const NP = { pad: 14, icon: 38, gap: 11, title: 15, body: 15, lineH: 20, margin: 8 }; // pt (icon 38: see KIT.md)
export const notificationHeight = (n: NotificationSpec) => {
  const lines = n.lines ?? Math.min(3, Math.max(1, Math.ceil(n.body.length / 40)));
  return NP.pad * 2 + NP.lineH * (1 + lines);
};
// Static banner body (no motion). w/h in px.
export const NotificationCard: React.FC<{ n: NotificationSpec; w: number; opacity?: number; mode?: Mode; sheen?: number; material?: MaterialName; shapeW?: number; shapeH?: number; content?: number }> = ({ n, w, opacity = 1, mode, sheen, material = "glass", shapeW, shapeH, content = 1 }) => {
  const A = useApple({ mode });
  const h = A.p(notificationHeight(n));
  const lines = n.lines ?? Math.min(3, Math.max(1, Math.ceil(n.body.length / 40)));
  // shapeW/shapeH: the glass body can be smaller than the laid-out card while it morphs out of the island
  const gw = shapeW ?? w, gh = shapeH ?? h;
  const inner = (
    <>
      <AppIcon app={n.app} size={A.p(NP.icon)} x={A.p(NP.pad)} y={(h - A.p(NP.icon)) / 2} />
      <div style={{ position: "absolute", left: A.p(NP.pad + NP.icon + NP.gap), right: A.p(NP.pad + (n.thumb ? 44 : 0)), top: A.p(NP.pad) }}>
        <div style={{ display: "flex", alignItems: "baseline", fontSize: A.p(NP.title), lineHeight: `${A.p(NP.lineH)}px`, letterSpacing: "-0.012em" }}>
          <span style={{ fontWeight: 600, color: A.c.label, flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{n.title}</span>
          <span style={{ fontSize: A.p(13), color: A.c.secondaryLabel, marginLeft: A.p(8), whiteSpace: "nowrap" }}>{n.time ?? "now"}</span>
        </div>
        <div style={{ fontSize: A.p(NP.body), lineHeight: `${A.p(NP.lineH)}px`, color: A.c.label, letterSpacing: "-0.012em", display: "-webkit-box", WebkitLineClamp: lines, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{n.body}</div>
      </div>
      {n.thumb ? <div style={{ position: "absolute", right: A.p(NP.pad), top: (h - A.p(38)) / 2, width: A.p(38), height: A.p(38) }}>{n.thumb}</div> : null}
    </>
  );
  if (shapeW == null && shapeH == null && content >= 1) {
    return <Glass w={w} h={h} r={A.p(RADII.notification)} material={material} opacity={opacity} sheen={sheen} mode={mode}>{inner}</Glass>;
  }
  // morphing: glass shape centred on the card's top-centre, content laid out at full size, scaled to fit and faded in late
  const k = Math.min(gw / w, gh / h);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h }}>
      <div style={{ position: "absolute", left: (w - gw) / 2, top: 0 }}>
        <Glass w={gw} h={gh} r={Math.min(A.p(RADII.notification), gh / 2)} material={material} opacity={opacity} sheen={sheen} mode={mode} />
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, opacity: clamp(content), transform: `translate(${(w - w * k) / 2}px, 0) scale(${k})`, transformOrigin: "0 0", filter: content < 0.98 ? `blur(${(1 - clamp(content)) * 6}px)` : undefined }}>{inner}</div>
    </div>
  );
};

// iOS 26 arrival: the banner grows out of an island-sized pill at its top-centre (bouncy spring on size, content
// fades/unblurs in late), with a small velocity stretch. Returns shape + content + transform for one banner.
const ISLAND = { w: 126, h: 37 }; // pt
const morphAt = (A: ReturnType<typeof useApple>, dt: number, W: number, h: number) => {
  const s = springAt(dt, "bouncy");                      // overshoots ~1.05
  const sp = springAt(dt - 1 / 60, "bouncy");
  const v = (s - sp) * 60;                               // progress per second
  const gw = mix(A.p(ISLAND.w), W, Math.max(0, s));
  const gh = mix(A.p(ISLAND.h), h, clamp(springAt(dt - 0.03, "bouncy"), 0, 1.04));
  const content = clamp((dt - 0.12) / 0.2);
  const dy = mix(-A.p(6), 0, clamp(s));                  // tiny drop from the island's own top
  const stretchY = 1 + clamp(v / 12, -0.05, 0.05) * 0.6; // lengthens while moving fast, settles to 1
  return { gw, gh, content, dy, stretchY, opacity: clamp(dt / 0.06) };
};

// Single banner dropping in from the top (and optionally swiping back up)
export const NotificationBanner: React.FC<{ n: NotificationSpec; t?: number; at?: number; outAt?: number; x?: number; y?: number; w?: number; mode?: Mode; seed?: number }> = ({ n, t: tIn, at = 0, outAt, x, y, w, mode, seed = 0 }) => {
  const A = useApple({ mode });
  const t = useTime(tIn);
  const W = w ?? A.frame.w - A.p(NP.margin * 2);
  const X = x ?? (A.frame.w - W) / 2;
  const Y = y ?? A.p(10);
  const h = A.p(notificationHeight(n));
  if (t < at) return null;
  // exit: shrinks back into the island (reverse morph) on a smooth spring
  const sOut = outAt != null ? clamp(springAt(t - outAt, "snappy")) : 0;
  const m = morphAt(A, t - at, W, h);
  const id = idle(t, seed, (A.pt / 2.75) * A.float);
  const gw = mix(m.gw, A.p(ISLAND.w), sOut), gh = mix(m.gh, A.p(ISLAND.h), sOut);
  return (
    <div style={{ position: "absolute", left: X, top: Y, width: W, height: h, transform: `${driftCss(t, seed + 0.5, A.drift, at + 0.4)}translateY(${m.dy + id.dy * 0.6}px) scaleY(${m.stretchY})`, transformOrigin: "50% 0%", zIndex: 420 }}>
      <NotificationCard n={n} w={W} mode={mode} opacity={m.opacity * (1 - clamp((sOut - 0.7) / 0.3))} sheen={id.sheen} shapeW={gw} shapeH={gh} content={m.content * (1 - clamp(sOut * 2.5))} />
    </div>
  );
};

// Several banners: newest drops in on top and pushes older ones down ("list") or tucks them behind ("stack").
export const NotificationStack: React.FC<{ items: (NotificationSpec & { at: number })[]; t?: number; y?: number; w?: number; gap?: number; mode?: Mode; layout?: "list" | "stack" }> = ({
  items, t: tIn, y, w, gap = 8, mode, layout = "list",
}) => {
  const A = useApple({ mode });
  const t = useTime(tIn);
  const W = w ?? A.frame.w - A.p(NP.margin * 2);
  const X = (A.frame.w - W) / 2;
  const Y = y ?? A.p(60);
  const sorted = items.slice().sort((a, b) => a.at - b.at);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: A.frame.w, height: A.frame.h, pointerEvents: "none" }}>
      {sorted.map((n, i) => {
        if (t < n.at) return null;
        const h = A.p(notificationHeight(n));
        const m = morphAt(A, t - n.at, W, h);
        // push from every newer banner that has arrived: older banners react a beat later the further down they
        // sit (follow-through), on a slightly bouncy spring, and dip in scale while being shoved
        let push = 0, depth = 0, shove = 0;
        for (let j = i + 1; j < sorted.length; j++) {
          const lag = 0.035 * (j - i);
          const s = springAt(t - sorted[j].at - lag, "bouncy");
          const sp = springAt(t - sorted[j].at - lag - 1 / 60, "bouncy");
          push += s * (A.p(notificationHeight(sorted[j])) + A.p(gap));
          depth += clamp(s);
          shove = Math.max(shove, Math.abs(s - sp) * 60);
        }
        const id = idle(t, i * 1.7, (A.pt / 2.75) * A.float);
        let ty: number, sc: number, op: number;
        if (layout === "list") {
          ty = m.dy + push;
          sc = 1 - clamp(shove / 10) * 0.025;
          op = m.opacity;
        } else {
          ty = m.dy + depth * A.p(11);
          sc = (1 - 0.05 * depth) * (1 - clamp(shove / 10) * 0.02);
          op = m.opacity * clamp(2.6 - depth) * (depth > 0.2 ? 0.92 : 1);
        }
        return (
          <div key={i} style={{ position: "absolute", left: X, top: Y, width: W, height: h, zIndex: 420 + i, transform: `${driftCss(t, i * 1.7 + 0.5, A.drift, n.at + 0.4)}translateY(${ty + id.dy * 0.5}px) scale(${sc}) scaleY(${m.stretchY})`, transformOrigin: layout === "stack" ? "50% 100%" : "50% 0%" }}>
            <NotificationCard n={n} w={W} mode={mode} opacity={op} sheen={id.sheen} shapeW={m.gw} shapeH={m.gh} content={m.content} />
          </div>
        );
      })}
    </div>
  );
};

// ======================= Sheet =======================
export const Sheet: React.FC<{
  t?: number; at?: number; outAt?: number; height: number; title?: string; children?: React.ReactNode; inset?: boolean; dim?: boolean; mode?: Mode; material?: MaterialName;
  leading?: GlyphName; trailing?: GlyphName; trailingColor?: SystemColor;
}> = ({ t: tIn, at = 0, outAt, height, title, children, inset = true, dim = true, mode, material = "thick", leading = "xmark", trailing = "check", trailingColor = "blue" }) => {
  const A = useApple({ mode });
  const t = useTime(tIn);
  const s = springAt(t - at, "sheet") * (outAt != null ? 1 - springAt(t - outAt, "sheet") : 1);
  const m = inset ? A.p(8) : 0;
  const W = A.frame.w - 2 * m, H = A.p(height);
  const r = A.p(RADII.sheet);
  const ty = (1 - s) * (H + m + A.p(20));
  const id = idle(t, 3.1, (A.pt / 2.75) * A.float);
  const btn = A.p(44);
  return (
    <>
      {dim ? <div style={{ position: "absolute", left: 0, top: 0, width: A.frame.w, height: A.frame.h, background: "#000", opacity: 0.18 * clamp(s) }} /> : null}
      <div style={{ position: "absolute", left: m, top: A.frame.h - m - H, width: W, height: H, transform: `${driftCss(t, 3.1, A.drift, at + 0.45)}translateY(${ty}px)` }}>
        <Glass w={W} h={inset ? H : H + r} r={r} material={material} mode={mode} sheen={id.sheen} continuous={inset}>
          <div style={{ position: "absolute", left: (W - A.p(36)) / 2, top: A.p(5), width: A.p(36), height: A.p(5), borderRadius: A.p(2.5), background: A.c.grabber }} />
          {title ? (
            <>
              <div style={{ position: "absolute", left: 0, right: 0, top: A.p(18), height: btn, lineHeight: `${btn}px`, textAlign: "center", fontSize: A.p(17), fontWeight: 600, letterSpacing: "-0.02em", color: A.c.label }}>{title}</div>
              <Glass x={A.p(16)} y={A.p(18)} w={btn} h={btn} r={btn / 2} material="regular" shadow={false} mode={mode}>
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name={leading} size={A.p(17)} color={A.c.label} weight={1.3} /></div>
              </Glass>
              <div style={{ position: "absolute", right: A.p(16), top: A.p(18), width: btn, height: btn, borderRadius: btn / 2, background: sys(trailingColor, A.mode), display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon name={trailing} size={A.p(19)} color="#fff" weight={1.4} />
              </div>
            </>
          ) : null}
          <div style={{ position: "absolute", left: 0, right: 0, top: A.p(title ? 74 : 24), bottom: 0 }}>{children}</div>
        </Glass>
      </div>
    </>
  );
};

// ======================= Alert / approval dialog =======================
export const Alert: React.FC<{
  t?: number; at?: number; title: string; message?: string; cancel?: string; confirm?: string; pressAt?: number; outAt?: number; dim?: boolean;
  app?: AppSpec | keyof typeof APPS; confirmColor?: SystemColor; destructive?: boolean; mode?: Mode; width?: number; x?: number; y?: number; doneLabel?: string;
}> = ({ t: tIn, at = 0, title, message, cancel = "Cancel", confirm = "Approve", pressAt, outAt, dim = true, app, confirmColor = "blue", destructive, mode, width = 270, x, y, doneLabel }) => {
  const A = useApple({ mode });
  const t = useTime(tIn);
  const s = springAt(t - at, "smooth");
  const sOut = outAt != null ? springAt(t - outAt, "smooth") : 0;
  if (t < at) return null;
  const W = A.p(width), pad = A.p(22);
  const btnH = A.p(44);
  const iconH = app ? A.p(52) + A.p(12) : 0;
  const msgLines = message ? Math.ceil(message.length / 30) : 0;
  const H = pad + iconH + A.p(22) + (message ? A.p(6) + msgLines * A.p(20) : 0) + A.p(20) + btnH + pad * 0.75;
  const X = x ?? (A.frame.w - W) / 2, Y = y ?? (A.frame.h - H) / 2;
  const press = pressAt == null ? 0 : clamp((t - pressAt) / 0.07) * (1 - springAt(t - pressAt - 0.09, "snappy"));
  const done = pressAt != null && doneLabel ? clamp(springAt(t - pressAt - 0.18, "snappy")) : 0;
  const sc = mix(1.12, 1, s) * mix(1, 0.94, sOut);
  const op = clamp(s * 1.6) * (1 - sOut);
  const cc = destructive ? sys("red", A.mode) : sys(confirmColor, A.mode);
  const id = idle(t, 5.5, (A.pt / 2.75) * A.float);
  const bw = (W - pad * 2 - A.p(10)) / 2;
  return (
    <>
      {dim ? <div style={{ position: "absolute", left: 0, top: 0, width: A.frame.w, height: A.frame.h, background: "#000", opacity: 0.22 * clamp(s) * (1 - sOut) }} /> : null}
      <div style={{ position: "absolute", left: X, top: Y, width: W, height: H, transform: `${driftCss(t, 5.5, A.drift, at + 0.4)}translateY(${id.dy * 0.5}px) scale(${sc})` }}>
        <Glass w={W} h={H} r={A.p(RADII.alert)} material="thick" opacity={op} sheen={id.sheen} mode={mode}>
          <div style={{ position: "absolute", left: pad, right: pad, top: pad, textAlign: "center" }}>
            {app ? <div style={{ display: "flex", justifyContent: "center", marginBottom: A.p(12) }}><AppIcon app={app} size={A.p(52)} /></div> : null}
            <div style={{ fontSize: A.p(17), lineHeight: `${A.p(22)}px`, fontWeight: 600, letterSpacing: "-0.02em", color: A.c.label }}>{title}</div>
            {message ? <div style={{ marginTop: A.p(6), fontSize: A.p(15), lineHeight: `${A.p(20)}px`, letterSpacing: "-0.012em", color: A.c.secondaryLabel }}>{message}</div> : null}
          </div>
          <div style={{ position: "absolute", left: pad, right: pad, bottom: pad * 0.75, height: btnH, display: "flex", gap: A.p(10) }}>
            <div style={{ width: bw, height: btnH, borderRadius: btnH / 2, background: A.c.fill, color: A.c.label, fontSize: A.p(17), fontWeight: 500, letterSpacing: "-0.02em", display: "flex", alignItems: "center", justifyContent: "center", opacity: 1 - done * 0.5 }}>{cancel}</div>
            <div style={{ width: bw, height: btnH, borderRadius: btnH / 2, background: cc, color: "#fff", fontSize: A.p(17), fontWeight: 600, letterSpacing: "-0.02em", display: "flex", alignItems: "center", justifyContent: "center", gap: A.p(6),
              transform: `scale(${1 - 0.06 * press})`, filter: press > 0 ? `brightness(${1 + 0.15 * press})` : undefined, boxShadow: press > 0 ? `0 0 ${A.p(14) * press}px ${A.p(2) * press}px ${cc}55` : undefined }}>
              {done > 0.02 ? <Icon name="check" size={A.p(17)} color="#fff" weight={1.5} style={{ transform: `scale(${done})` }} /> : null}
              <span>{done > 0.5 && doneLabel ? doneLabel : confirm}</span>
            </div>
          </div>
        </Glass>
      </div>
    </>
  );
};

// ======================= ListCell / InsetList =======================
export type RowSpec = {
  title: string; subtitle?: string; detail?: string; icon?: GlyphName; color?: SystemColor | string; app?: keyof typeof APPS | AppSpec;
  accessory?: "chevron" | "toggle" | "check" | "badge" | "none"; on?: boolean; switchAt?: number; badge?: number; checkAt?: number;
};
export const rowHeight = (r: RowSpec) => (r.subtitle ? 64 : 52);
export const ListCell: React.FC<{ row: RowSpec; w: number; t: number; last?: boolean; mode?: Mode }> = ({ row, w, t, last, mode }) => {
  const A = useApple({ mode });
  const H = A.p(rowHeight(row));
  const hasIcon = !!(row.icon || row.app);
  const left = A.p(16) + (hasIcon ? A.p(30 + 14) : 0);
  const tile = A.p(30);
  return (
    <div style={{ position: "relative", width: w, height: H }}>
      {row.app ? <AppIcon app={row.app} size={tile} x={A.p(16)} y={(H - tile) / 2} /> : row.icon ? (
        <Squircle x={A.p(16)} y={(H - tile) / 2} w={tile} h={tile} r={A.p(7.5)} fill={colorOf(row.color ?? "blue", A.mode)}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon name={row.icon} size={A.p(18)} color="#fff" fill weight={1.15} cut={colorOf(row.color ?? "blue", A.mode)} />
          </div>
        </Squircle>
      ) : null}
      <div style={{ position: "absolute", left, right: A.p(16), top: 0, height: H, display: "flex", alignItems: "center", gap: A.p(8) }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: A.p(17), lineHeight: `${A.p(22)}px`, letterSpacing: "-0.022em", color: A.c.label, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{row.title}</div>
          {row.subtitle ? <div style={{ fontSize: A.p(15), lineHeight: `${A.p(20)}px`, letterSpacing: "-0.012em", color: A.c.secondaryLabel, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{row.subtitle}</div> : null}
        </div>
        {row.detail ? <div style={{ fontSize: A.p(17), letterSpacing: "-0.022em", color: A.c.secondaryLabel, whiteSpace: "nowrap" }}>{row.detail}</div> : null}
        {row.accessory === "badge" && row.badge ? (
          <div style={{ minWidth: A.p(24), height: A.p(24), padding: `0 ${A.p(7)}px`, borderRadius: A.p(12), background: sys("red", A.mode), color: "#fff", fontSize: A.p(15), fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>{row.badge}</div>
        ) : null}
        {row.accessory === "toggle" ? <Toggle on={row.on ?? true} switchAt={row.switchAt} t={t} mode={mode} /> : null}
        {row.accessory === "check" ? (
          <Icon name="check" size={A.p(19)} color={A.c.tint} weight={1.4} style={{ transform: `scale(${row.checkAt != null ? clamp(springAt(t - row.checkAt, "bouncy"), 0, 1.3) : 1})` }} />
        ) : null}
        {row.accessory === "chevron" || row.accessory == null ? <Icon name="chevronRight" size={A.p(15)} color={A.c.chevron} weight={1.5} /> : null}
      </div>
      {!last ? <div style={{ position: "absolute", left, right: 0, bottom: 0, height: Math.max(1, A.p(0.5)), background: A.c.separator }} /> : null}
    </div>
  );
};
export const InsetList: React.FC<{
  rows: RowSpec[]; t?: number; at?: number; stagger?: number; x?: number; y?: number; w?: number; header?: string; footer?: string; mode?: Mode; glass?: boolean; seed?: number;
}> = ({ rows, t: tIn, at = 0, stagger = 0.07, x, y = 0, w, header, footer, mode, glass = false, seed = 2 }) => {
  const A = useApple({ mode });
  const t = useTime(tIn);
  const W = w ?? A.frame.w - A.p(32);
  const X = x ?? (A.frame.w - W) / 2;
  const H = rows.reduce((s, r) => s + A.p(rowHeight(r)), 0);
  const card = springAt(t - at, "smooth");
  const id = idle(t, seed, (A.pt / 2.75) * A.float);
  const r = A.p(RADII.insetList);
  const hdr = header ? A.p(34) : 0;
  let yy = 0;
  const body = rows.map((row, i) => {
    const s = springAt(t - at - 0.08 - i * stagger, "snappy");
    const top = yy;
    yy += A.p(rowHeight(row));
    return (
      <div key={i} style={{ position: "absolute", left: 0, top, opacity: clamp(s * 1.5), transform: `translateY(${(1 - s) * A.p(14)}px)` }}>
        <ListCell row={row} w={W} t={t} last={i === rows.length - 1} mode={mode} />
      </div>
    );
  });
  return (
    <AppleScope mode={mode}>
      <div style={{ position: "absolute", left: X, top: y + id.dy * 0.4, width: W, height: H + hdr, opacity: glass ? 1 : clamp(card * 2), transform: `${driftCss(t, seed, A.drift, at + 0.4)}scale(${mix(0.97, 1, card)})` }}>
        {header ? <div style={{ position: "absolute", left: A.p(16), top: 0, fontSize: A.p(13), fontWeight: 400, color: A.c.secondaryLabel, letterSpacing: "0.01em", textTransform: "uppercase", lineHeight: `${A.p(22)}px` }}>{header}</div> : null}
        {glass ? (
          <Glass y={hdr} w={W} h={H} r={r} material="thick" mode={mode} sheen={id.sheen} opacity={clamp(card * 2)}>{body}</Glass>
        ) : (
          <Squircle y={hdr} w={W} h={H} r={r} fill={A.c.groupedCell} shadow={SHADOW.card(A.pt * 0.5)}>{body}</Squircle>
        )}
        {footer ? <div style={{ position: "absolute", left: A.p(16), right: A.p(16), top: hdr + H + A.p(8), fontSize: A.p(13), lineHeight: `${A.p(18)}px`, color: A.c.secondaryLabel }}>{footer}</div> : null}
      </div>
    </AppleScope>
  );
};
