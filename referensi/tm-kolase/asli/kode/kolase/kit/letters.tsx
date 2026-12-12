import React from "react";
import { useCurrentFrame } from "remotion";
import { boil, type Pt, smoothPath } from "./geom";
import { jitter, pick, rnd, rr, slap, step, twos } from "./motion";
import { dropShadow } from "./paper";
import { C, HAND_FONT, MARKER_FONT, RANSOM_FONTS, TYPE_FONT } from "./palette";

/** Kombinasi kertas + warna huruf untuk huruf potongan. */
const TILES: { bg: string; fg: string }[] = [
  { bg: C.white, fg: C.toner },
  { bg: C.paperGrey, fg: C.toner },
  { bg: C.toner, fg: C.white },
  { bg: C.pink, fg: C.toner },
  { bg: C.yellow, fg: C.toner },
  { bg: C.blue, fg: C.white },
  { bg: C.kraft, fg: C.toner },
  { bg: C.white, fg: C.pink },
  { bg: C.toner, fg: C.yellow },
  { bg: C.white, fg: C.blue },
];

/**
 * Teks surat kaleng (ransom note): tiap huruf digunting dari kertas, font, dan warna berbeda,
 * miring sendiri-sendiri, dan ditempel satu per satu (tiap `gap` frame) dengan pantulan.
 * lines = baris yang sudah dipecah manual. size = tinggi huruf dasar (px). Pusat = tengah blok.
 */
export const Ransom: React.FC<{
  lines: readonly string[]; at: number; size?: number; seed: string; gap?: number; lineGap?: number;
  align?: "center" | "left";
}> = ({ lines, at, size = 110, seed, gap = 2, lineGap = 0.16, align = "center" }) => {
  const frame = useCurrentFrame();
  let k = 0;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: align === "center" ? "center" : "flex-start", gap: size * lineGap }}>
      {lines.map((line, li) => (
        <div key={li} style={{ display: "flex", alignItems: "center", whiteSpace: "nowrap" }}>
          {[...line].map((ch, ci) => {
            const idx = k++;
            if (ch === " ") return <div key={ci} style={{ width: size * 0.3 }} />;
            const sd = `${seed}-${li}-${ci}`;
            const t = TILES[Math.floor(rnd(sd, 1) * TILES.length) % TILES.length];
            const font = pick(RANSOM_FONTS, sd, 2);
            const fs = size * font.size * rr(sd, 3, 0.86, 1.1);
            const sl = slap(frame, at + idx * gap, sd);
            if (!sl.vis) return <div key={ci} style={{ width: fs * 0.62, height: size }} />;
            const j = jitter(frame, sd, 0.7);
            const c = (i: number) => rr(sd, 10 + i, 0, 7);
            const clip = `polygon(${c(0)}% ${c(1)}%, ${100 - c(2)}% ${c(3) * 0.6}%, ${100 - c(4) * 0.6}% ${100 - c(5)}%, ${c(6) * 0.7}% ${100 - c(7) * 0.5}%)`;
            const rot = rr(sd, 4, -8, 8);
            const lower = ch !== ch.toLowerCase() && rnd(sd, 5) < 0.14 && ci > 0;
            return (
              <div
                key={ci}
                style={{
                  margin: `0 ${rr(sd, 6, -2, 4)}px`,
                  transform: `translate(${j.x}px, ${rr(sd, 7, -7, 7) + j.y}px) rotate(${rot + sl.rot + j.r}deg) scale(${sl.s})`,
                  filter: dropShadow(sl.lift, 0.6),
                }}
              >
                <div
                  style={{
                    background: t.bg, color: t.fg, clipPath: clip,
                    fontFamily: font.family, fontWeight: font.weight, fontSize: fs, lineHeight: 1.08,
                    padding: `${rr(sd, 8, 4, 12)}px ${rr(sd, 9, 9, 18)}px ${rr(sd, 18, 2, 8)}px`,
                    filter: "url(#kz-tex)",
                  }}
                >
                  {lower ? ch.toLowerCase() : ch}
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** Teks mesin ketik yang muncul huruf demi huruf (cps = huruf per detik). Untuk slip kertas. */
export const Typed: React.FC<{ text: string; at: number; size?: number; color?: string; cps?: number; width?: number; align?: "left" | "center" }> = ({
  text, at, size = 40, color = C.toner, cps = 30, width, align = "left",
}) => {
  const frame = useCurrentFrame();
  const n = Math.max(0, Math.floor(((twos(frame) - at) / 30) * cps));
  if (frame < at) return null;
  return (
    <div style={{ fontFamily: TYPE_FONT, fontSize: size, color, lineHeight: 1.25, width, textAlign: align, whiteSpace: "pre-wrap", filter: "url(#kz-marker)" }}>
      <span>{text.slice(0, n)}</span>
      <span style={{ opacity: 0 }}>{text.slice(n)}</span>
    </div>
  );
};

/** Tulisan spidol / pulpen tangan, muncul huruf demi huruf, garis sedikit kasar. */
export const Hand: React.FC<{
  text: string; at: number; size?: number; color?: string; cps?: number; font?: "marker" | "pen"; rot?: number; width?: number; align?: "left" | "center";
}> = ({ text, at, size = 48, color = C.toner, cps = 16, font = "marker", rot = 0, width, align = "left" }) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const n = Math.max(1, Math.floor(((twos(frame) - at) / 30) * cps) + 1);
  return (
    <div
      style={{
        fontFamily: font === "marker" ? MARKER_FONT : HAND_FONT, fontSize: size, color, lineHeight: 1.12, width, textAlign: align,
        transform: `rotate(${rot}deg)`, whiteSpace: "pre-wrap", filter: "url(#kz-marker)",
      }}
    >
      <span>{text.slice(0, n)}</span>
      <span style={{ opacity: 0 }}>{text.slice(n)}</span>
    </div>
  );
};

/**
 * Coretan spidol yang tergambar sendiri (draw-on) lalu "mendidih" on twos.
 * pts dalam koordinat SVG lokal (box w x h). arrow = mata panah di ujung.
 */
export const Doodle: React.FC<{
  pts: readonly Pt[]; at: number; dur?: number; w: number; h: number; color?: string; width?: number;
  arrow?: boolean; close?: boolean; seed?: string; fill?: string;
}> = ({ pts, at, dur = 10, w, h, color = C.toner, width = 9, arrow = false, close = false, seed = "d", fill }) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const t = step(frame, at, at + dur);
  const b = boil(pts, frame, seed, 1.4);
  const d = smoothPath(b, close);
  const n = b.length;
  const end = b[n - 1], prev = b[Math.max(0, n - 3)];
  const ang = Math.atan2(end[1] - prev[1], end[0] - prev[0]);
  const ah = width * 3.4;
  const head = `M${end[0] + Math.cos(ang + 2.6) * ah} ${end[1] + Math.sin(ang + 2.6) * ah} L${end[0]} ${end[1]} L${end[0] + Math.cos(ang - 2.6) * ah} ${end[1] + Math.sin(ang - 2.6) * ah}`;
  return (
    <svg width={w} height={h} style={{ overflow: "visible", display: "block" }}>
      <g filter="url(#kz-marker)">
        {fill && t > 0.98 && <path d={d} fill={fill} stroke="none" />}
        <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - t} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
        {arrow && t > 0.92 && <path d={head} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />}
      </g>
    </svg>
  );
};

/** Titik-titik coretan siap pakai. */
export const shapes = {
  circle: (cx: number, cy: number, rx: number, ry: number, turns = 1.12): Pt[] => {
    const out: Pt[] = [];
    const n = 26;
    for (let i = 0; i <= n; i++) {
      const a = -2.3 + (i / n) * Math.PI * 2 * turns;
      const k = 1 + 0.06 * Math.sin(i * 0.7);
      out.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    }
    return out;
  },
  arc: (a: Pt, b: Pt, bow = 0.3): Pt[] => {
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const c: Pt = [mx - dy * bow, my + dx * bow];
    const out: Pt[] = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      out.push([(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]]);
    }
    return out;
  },
  underline: (x0: number, x1: number, y: number): Pt[] => [[x0, y + 4], [x0 + (x1 - x0) * 0.35, y - 3], [x0 + (x1 - x0) * 0.7, y + 2], [x1, y - 4]],
  check: (x: number, y: number, s: number): Pt[] => [[x, y], [x + s * 0.35, y + s * 0.4], [x + s * 1.1, y - s * 0.6]],
  star: (cx: number, cy: number, r: number): Pt[] => {
    const out: Pt[] = [];
    for (let i = 0; i <= 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const rr2 = i % 2 ? r * 0.45 : r;
      out.push([cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2]);
    }
    return out;
  },
  zigzag: (x0: number, x1: number, y: number, n = 6, a = 14): Pt[] => {
    const out: Pt[] = [];
    for (let i = 0; i <= n; i++) out.push([x0 + ((x1 - x0) * i) / n, y + (i % 2 ? -a : a)]);
    return out;
  },
};

/** Garis getar / gerak kecil (tiga garis pendek) di sekitar benda yang bergetar atau bersinar. */
export const Burst: React.FC<{ at: number; r0: number; r1: number; n?: number; color?: string; width?: number; a0?: number; a1?: number; seed?: string }> = ({
  at, r0, r1, n = 7, color = C.toner, width = 7, a0 = 0, a1 = Math.PI * 2, seed = "b",
}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const s = Math.floor(frame / 2);
  const R = r1 + 10;
  const ls: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * (i + 0.5)) / n + (rnd(seed, s * 13 + i) - 0.5) * 0.12;
    const k = 0.9 + rnd(seed, s * 7 + i) * 0.2;
    ls.push(<line key={i} x1={R + Math.cos(a) * r0} y1={R + Math.sin(a) * r0} x2={R + Math.cos(a) * r1 * k} y2={R + Math.sin(a) * r1 * k} stroke={color} strokeWidth={width} strokeLinecap="round" />);
  }
  return (
    <svg width={R * 2} height={R * 2} style={{ display: "block", overflow: "visible" }}>
      <g filter="url(#kz-marker)">{ls}</g>
    </svg>
  );
};
