// Glossy 3D parts (transparent PNGs in public/parts/) with spring entry, optional idle float/rock, gloss glint, drift and
// exits, plus PartRig for objects cut into separate pieces that move on their own.
// Register sizes once at module load: registerParts(json) with your public/parts/parts.json (see Showcase.tsx).
// Glass rule: a Part sets opacity and a drop-shadow filter, so never put a Glass inside a Part.
import React from "react";
import { Img, staticFile } from "remotion";
import { clamp, mix, bob, useApple, driftAt } from "./scope";
import { pr, ease, exitAt, squashOf, motionAt, settle as settleTail, MotionName } from "./motion";

// ---------------------------------------------------------------- registry
type PartsJson = { parts: Record<string, { size: [number, number]; [k: string]: unknown }> };
/** key (file name under public/parts without ".png", e.g. "coin" or "envelope/back") -> [w, h] of the PNG */
export const PART_SIZE: Record<string, [number, number]> = {};
/** extra per-part data from parts.json (pivot, pieces ...) */
export const PART_META: Record<string, Record<string, unknown>> = {};
/** register a parts.json: registerParts(json) -> keys as written; registerParts(json, "pack") -> "pack/key" */
export const registerParts = (json: unknown, prefix = "") => {
  for (const [k, v] of Object.entries((json as PartsJson).parts ?? {})) {
    const key = prefix ? `${prefix}/${k}` : k;
    PART_SIZE[key] = v.size;
    PART_META[key] = v;
  }
};
/** folder under public/ that holds the parts */
export let PARTS_DIR = "parts";
export const setPartsDir = (dir: string) => { PARTS_DIR = dir.replace(/\/$/, ""); };
/** URL of a part PNG */
export const partSrc = (key: string) => staticFile(`${PARTS_DIR}/${key}.png`);
/** h / w of a part (1 if unregistered) */
export const aspect = (key: string) => { const s = PART_SIZE[key]; return s ? s[1] / s[0] : 1; };

// ---------------------------------------------------------------- Part
export type PartEntry = { dx?: number; dy?: number; s?: number; rot?: number };
export type PartProps = {
  /** registry key ("coin", "envelope/back") */ src: string;
  /** where the anchor sits (frame px) */ x: number; y: number;
  /** on-screen width (px); height follows the PNG aspect */ w: number;
  t: number;
  /** entry time (hidden before) */ at?: number;
  /** anchor inside the PNG (0..1), default centre */ anchor?: [number, number];
  /** resting rotation (deg) */ rot?: number;
  seed?: number;
  /** idle float px (3 s period). Default 6 x the scope's float gain (0 with <AppleScope float={0}>) */ float?: number;
  /** idle rock deg (3.4 s period). Default 2 x the scope's float gain */ rock?: number;
  /** entry curve: an iOS spring, or a pop shape ("pop" peaks in 3 frames; "kickPop") */ spring?: MotionName;
  /** landing settle tail on the rotation (true = 3 deg). For things that land on a pin or hook. */
  settle?: boolean | { amp?: number; period?: number; decay?: number; delay?: number };
  /** entry offsets (default: scale .6, +8 deg) */ pop?: PartEntry;
  /** drop from this many px above with a landing squash */ drop?: number;
  /** standard exit from this time (scale .85 + fade over outFrames, default 6) */ out?: number; outFrames?: number;
  /** shrink + fly into a point */ into?: { at: number; x: number; y: number; dur?: number; s?: number };
  /** extra uniform scale (pulses) */ sc?: number;
  /** extra non-uniform scale about the anchor */ sx?: number; sy?: number;
  op?: number; z?: number; flip?: boolean;
  /** gloss glint sweep every ~2.2 s (default true) */ glint?: boolean;
  /** soft drop shadow scaled to the part (default true) */ shadow?: boolean;
  /** drift gain once landed (default: the scope's drift gain). 0 for anything on a pin. */ drift?: number;
  /** drawn inside the part box (w x h); rotates and scales with it */ children?: React.ReactNode;
  style?: React.CSSProperties;
};
export const Part: React.FC<PartProps> = ({
  src, x, y, w, t, at = -99, anchor = [0.5, 0.5], rot = 0, seed = 0, float: floatIn, rock: rockIn, spring = "bouncy", settle, pop, drop, out, outFrames = 6, into, sc = 1, sx = 1, sy = 1,
  op = 1, z, flip, glint = true, shadow = true, drift: driftIn, children, style,
}) => {
  const A = useApple();
  if (t < at) return null;
  const float = floatIn ?? 6 * A.float, rock = rockIn ?? 2 * A.float;
  const ex = exitAt(t, out, outFrames);
  if (ex.gone) return null;
  const h = w * aspect(src);
  const s = motionAt(t - at, spring);
  const fs = drop ? 0.92 : pop?.s ?? 0.6;
  const fdy = drop ? -drop : pop?.dy ?? 0;
  const fdx = pop?.dx ?? 0;
  const frot = pop?.rot ?? (drop ? 0 : 8);
  const q = drop ? squashOf(s) : { sx: 1, sy: 1 };
  const scale = mix(fs, 1, Math.min(s, drop ? 1 : s)) * sc;
  const st = settle ? (settle === true ? {} : settle) : null;
  const r = rot + (1 - s) * frot + bob(t, seed + 0.4, rock, 3.4) + (st ? settleTail(t, at + (st.delay ?? 0.1), st) : 0);
  const fy = bob(t, seed, float, 3.0);
  let tx = x + (1 - Math.min(s, drop ? 1 : 9)) * fdx, ty = y + fy * clamp(s) + (1 - Math.min(s, drop ? 1 : 9)) * fdy;
  let k = 1, iop = 1;
  if (into && t >= into.at) {
    const p = ease(pr(t, into.at, into.at + (into.dur ?? 0.3)));
    tx = mix(tx, into.x, p); ty = mix(ty, into.y, p); k = mix(1, into.s ?? 0.12, p); iop = 1 - pr(p, 0.75, 1);
    if (iop <= 0) return null;
  }
  const opacity = clamp(s * 3) * op * ex.o * iop;
  const dg = driftIn ?? A.drift;
  const dr = dg ? driftAt(t, seed + 0.17, dg, at + 0.4) : null;
  const dtf = dr ? `translate(${dr.dx.toFixed(2)}px, ${dr.dy.toFixed(2)}px) rotate(${dr.rot.toFixed(3)}deg) ` : "";
  const shade = A.dark ? "rgba(0,0,0,.45)" : "rgba(0,0,0,.20)";
  const sh = shadow ? `drop-shadow(0 ${(26 * w) / 400 + 8}px ${(34 * w) / 400 + 10}px ${shade})` : undefined;
  const gp = ((t + seed * 0.71) % 2.2) / 0.55; // glint: 0..1 during the first 0.55 s of each 2.2 s cycle
  const url = partSrc(src);
  return (
    <div data-role="part" style={{
      position: "absolute", left: tx - anchor[0] * w, top: ty - anchor[1] * h, width: w, height: h, zIndex: z, opacity,
      transformOrigin: `${anchor[0] * 100}% ${anchor[1] * 100}%`,
      transform: `${dtf}rotate(${r.toFixed(3)}deg) scale(${(scale * k * ex.s * q.sx * sx * (flip ? -1 : 1)).toFixed(4)}, ${(scale * k * ex.s * q.sy * sy).toFixed(4)})`,
      filter: sh, ...style,
    }}>
      <Img src={url} style={{ position: "absolute", left: 0, top: 0, width: w, height: h }} />
      {glint && gp < 1 ? (
        <div style={{
          position: "absolute", left: 0, top: 0, width: w, height: h, pointerEvents: "none",
          WebkitMaskImage: `url(${url})`, WebkitMaskSize: "100% 100%", maskImage: `url(${url})`, maskSize: "100% 100%",
          background: `linear-gradient(115deg, rgba(255,255,255,0) ${mix(-30, 100, gp)}%, rgba(255,255,255,.5) ${mix(-15, 115, gp)}%, rgba(255,255,255,0) ${mix(0, 130, gp)}%)`,
          mixBlendMode: "screen",
        }} />
      ) : null}
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- PartRig: one object, several pieces
/** A piece of a rig, drawn in the rig box (w x h of the base piece). Position, size and pivot are fractions of the box.
 *  `move(t)` returns this piece's own motion at time t (dx, dy in box fractions; rot in deg; s scale). */
export type RigPiece = {
  src: string; x?: number; y?: number; w?: number; pivot?: [number, number];
  move?: (t: number) => { dx?: number; dy?: number; rot?: number; s?: number };
};
/** Pieces stacked back to front (e.g. envelope back, letter, envelope front). The whole rig enters and drifts like a Part;
 *  each piece also moves on its own. Example in Showcase.tsx ("parts" segment). */
export const PartRig: React.FC<Omit<PartProps, "src" | "children"> & { base: string; pieces: RigPiece[] }> = ({ base, pieces, glint, ...p }) => {
  const W = p.w, H = p.w * aspect(base);
  return (
    <Part {...p} src={base} glint={glint ?? false}>
      {pieces.map((pc, i) => {
        const m = pc.move ? pc.move(p.t) : {};
        const pw = (pc.w ?? 1) * W, ph = pw * aspect(pc.src);
        const pv = pc.pivot ?? [0.5, 0.5];
        return (
          <Img key={i} src={partSrc(pc.src)} style={{
            position: "absolute", left: ((pc.x ?? 0) + (m.dx ?? 0)) * W, top: ((pc.y ?? 0) + (m.dy ?? 0)) * H, width: pw, height: ph,
            transformOrigin: `${pv[0] * 100}% ${pv[1] * 100}%`, transform: `rotate(${(m.rot ?? 0).toFixed(3)}deg) scale(${(m.s ?? 1).toFixed(4)})`,
          }} />
        );
      })}
    </Part>
  );
};
