// Glyph set drawn for this kit on a 24x24 grid (rounded 2 px strokes, Lucide-like style; original paths).
// Not SF Symbols: nothing is copied from Apple's symbol set. `fill` gives the solid variant for closed shapes.
import React from "react";

type G = { s: string[]; f?: string[]; c?: [number, number, number][] }; // stroke paths, fill-able paths, circles
export const GLYPHS: Record<string, G> = {
  search: { s: ["M16.2 16.2L21 21"], c: [[10.8, 10.8, 6.8]] },
  mapPin: { s: [], f: ["M12 21.5s-7.2-6.3-7.2-11.8a7.2 7.2 0 0 1 14.4 0c0 5.5-7.2 11.8-7.2 11.8z"], c: [[12, 9.7, 2.6]] },
  envelope: { s: ["M3.6 6.8l8.4 6.4 8.4-6.4"], f: ["M5.5 4.8h13a2.5 2.5 0 0 1 2.5 2.5v9.4a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.7V7.3a2.5 2.5 0 0 1 2.5-2.5z"] },
  check: { s: ["M4.8 12.6l4.6 4.6L19.4 7"] },
  bell: { s: ["M9.8 20.2a2.4 2.4 0 0 0 4.4 0"], f: ["M12 3a6 6 0 0 1 6 6v4.4l1.7 2.6a.8.8 0 0 1-.7 1.2H5a.8.8 0 0 1-.7-1.2L6 13.4V9a6 6 0 0 1 6-6z"] },
  chart: { s: ["M3.5 20.5h17"], f: ["M5 12.5h3v6H5z", "M10.5 7.5h3v11h-3z", "M16 3.5h3v15h-3z"] },
  user: { s: [], f: ["M4.2 20.6c.9-3.8 4-6 7.8-6s6.9 2.2 7.8 6z"], c: [[12, 8, 4]] },
  building: { s: ["M3 21h18", "M8.4 8h1.6M12.6 8h1.6M8.4 12h1.6M12.6 12h1.6M8.4 16h1.6M12.6 16h1.6", "M17.5 10h2v11"], f: ["M5.5 21V4.5a1 1 0 0 1 1-1h9.5a1 1 0 0 1 1 1V21z"] },
  link: { s: ["M10 14a4.4 4.4 0 0 0 6.3 0l3-3a4.4 4.4 0 0 0-6.3-6.3l-1.1 1.1", "M14 10a4.4 4.4 0 0 0-6.3 0l-3 3a4.4 4.4 0 0 0 6.3 6.3l1.1-1.1"] },
  sparkle: { s: [], f: ["M10.5 3.5c.7 4.6 3 6.9 7.6 7.6-4.6.7-6.9 3-7.6 7.6-.7-4.6-3-6.9-7.6-7.6 4.6-.7 6.9-3 7.6-7.6z", "M18.5 2.5c.3 1.6 1 2.3 2.6 2.6-1.6.3-2.3 1-2.6 2.6-.3-1.6-1-2.3-2.6-2.6 1.6-.3 2.3-1 2.6-2.6z"] },
  clock: { s: ["M12 7v5.2l3.4 2.1"], c: [[12, 12, 9]] },
  lock: { s: ["M8 10.5V7.6a4 4 0 0 1 8 0v2.9"], f: ["M6.8 10.5h10.4a1.8 1.8 0 0 1 1.8 1.8v6.6a1.8 1.8 0 0 1-1.8 1.8H6.8A1.8 1.8 0 0 1 5 18.9v-6.6a1.8 1.8 0 0 1 1.8-1.8z"] },
  star: { s: [], f: ["M12 3.2l2.7 5.5 6 .9-4.4 4.2 1 6L12 17l-5.3 2.8 1-6-4.4-4.2 6-.9z"] },
  globe: { s: ["M3 12h18", "M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"], c: [[12, 12, 9]] },
  send: { s: ["M20.5 3.5L10.6 13.4"], f: ["M20.5 3.5l-6.2 17-3.7-7.1-7.1-3.7z"] },
  inbox: { s: ["M3 13.2h5l1.6 2.6h4.8l1.6-2.6h5"], f: ["M6.9 4h10.2a2 2 0 0 1 1.9 1.4L21 13.2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4.8l2-7.8A2 2 0 0 1 6.9 4z"] },
  code: { s: ["M8.5 7l-5 5 5 5", "M15.5 7l5 5-5 5", "M13.6 4.4l-3.2 15.2"] },
  play: { s: [], f: ["M7.5 4.6v14.8a.9.9 0 0 0 1.4.8l11.6-7.4a.9.9 0 0 0 0-1.6L8.9 3.8a.9.9 0 0 0-1.4.8z"] },
  heart: { s: [], f: ["M12 20.3s-8.4-5-8.4-11.1A4.6 4.6 0 0 1 12 6.4a4.6 4.6 0 0 1 8.4 2.8c0 6.1-8.4 11.1-8.4 11.1z"] },
  arrowRight: { s: ["M4 12h16", "M14 6l6 6-6 6"] },
  arrowUp: { s: ["M12 20V4", "M6 10l6-6 6 6"] },
  arrowUpRight: { s: ["M7 17L17 7", "M8 7h9v9"] },
  chevronRight: { s: ["M9 5l7 7-7 7"] },
  chevronDown: { s: ["M5 9l7 7 7-7"] },
  xmark: { s: ["M6 6l12 12M18 6L6 18"] },
  plus: { s: ["M12 5v14M5 12h14"] },
  mic: { s: ["M5.5 11.5a6.5 6.5 0 0 0 13 0", "M12 18v3"], f: ["M12 3a3 3 0 0 1 3 3v5.5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z"] },
  bolt: { s: [], f: ["M13.5 2.5L4.8 13.6h6.4l-1 7.9 8.8-11.2h-6.5z"] },
  dollar: { s: ["M12 3v18", "M16.5 7.2c-.8-1.3-2.5-2.2-4.5-2.2-2.6 0-4.4 1.4-4.4 3.3 0 4.6 9.2 2.4 9.2 7.2 0 2-2 3.5-4.8 3.5-2.2 0-4-1-4.8-2.6"] },
  calendar: { s: ["M3.5 9.5h17", "M8 2.8v3.4M16 2.8v3.4"], f: ["M5.5 4.5h13a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-12a2 2 0 0 1 2-2z"] },
  megaphone: { s: ["M7 15l1.6 5", "M18.5 9.5a2.5 2.5 0 0 1 0 3.5"], f: ["M3.5 9.2h3.7L15.5 5v13l-8.3-4.2H3.5z"] },
  cart: { s: ["M2.5 3.5h2.8l2.4 11.2h10.4l2-8H6.3"], c: [[9, 19.2, 1.4], [17, 19.2, 1.4]] },
  target: { s: [], c: [[12, 12, 9], [12, 12, 5.2], [12, 12, 1.6]] },
  gear: { s: ["M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"], c: [[12, 12, 5.6], [12, 12, 2]] },
  person2: { s: ["M15.5 13.6c3 .3 5 2 5.6 4.9", "M16 4.4a3.4 3.4 0 0 1 0 6.4"], f: ["M2.8 19.8c.7-3.6 3.3-5.7 6.7-5.7s6 2.1 6.7 5.7z"], c: [[9.5, 7.8, 3.6]] },
  flame: { s: [], f: ["M12 21.5c-3.9 0-6.6-2.6-6.6-6.2 0-3.6 2.6-5.6 3.6-8.9.3 1.9 1.3 3 2.4 3.6.4-2.9 1.7-5.6 4.2-7.5-.3 3.3 3 5.6 3 10 0 5.1-2.7 9-6.6 9z"] },
  waveform: { s: ["M3 12h1.4M6.5 8.5v7M10 5v14M13.5 8v8M17 10v4M20.5 11.2v1.6"] },
  checkCircle: { s: ["M7.6 12.3l3 3 5.8-6"], c: [[12, 12, 9]] },
  phone: { s: [], f: ["M7.2 3.2l2.2 4.3-1.7 1.9c1.1 2.6 3 4.5 5.6 5.6l1.9-1.7 4.3 2.2-.8 3.6c-.2.8-.9 1.3-1.7 1.3C9.4 20.2 3.8 14.6 3.6 7.1c0-.8.5-1.5 1.3-1.7z"] },
};
export type GlyphName = keyof typeof GLYPHS;

export const Icon: React.FC<{ name: GlyphName; size?: number; color?: string; weight?: number; fill?: boolean; cut?: string; style?: React.CSSProperties }> = ({
  name, size = 40, color = "currentColor", weight = 1, fill = false, cut = "#fff", style,
}) => {
  const g = GLYPHS[name];
  if (!g) return null;
  const sw = 2 * weight;
  const filledOnly = g.s.length === 0 && !g.c; // play/heart/star/... always solid when there is nothing to stroke
  const solid = fill || filledOnly;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "block", overflow: "visible", ...style }}>
      {(g.f ?? []).map((d, i) => (
        <path key={"f" + i} d={d} fill={solid ? color : "none"} stroke={color} strokeWidth={solid ? sw * 0.5 : sw} strokeLinejoin="round" strokeLinecap="round" />
      ))}
      {g.s.map((d, i) => (
        <path key={"s" + i} d={d} fill="none" stroke={solid && (name === "envelope" || name === "inbox" || name === "send") && g.f ? cut : color} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" />
      ))}
      {(g.c ?? []).map(([cx, cy, r], i) => {
        // filled glyphs: inner circle punched out (map pin hole) / small dots filled
        const hole = solid && name === "mapPin";
        const dot = r < 2;
        return <circle key={"c" + i} cx={cx} cy={cy} r={r} fill={hole ? cut : dot ? color : solid && name === "user" ? color : "none"} stroke={hole ? "none" : color} strokeWidth={dot ? 0 : sw} />;
      })}
    </svg>
  );
};
