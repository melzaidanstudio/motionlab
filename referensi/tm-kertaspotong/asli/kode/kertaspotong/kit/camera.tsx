/**
 * Kamera paralaks, transisi, dan pembungkus layar.
 *
 * Kamera gaya ini TIDAK memindahkan satu gambar datar: tiap lapis kertas digeser/diperbesar menurut kedalamannya.
 *   const cam = parallax({ fx: 540, fy: 1000, zoom: 1 + 0.2 * push, tx: 0, ty: -60 * push });
 *   <g transform={cam(0)}>langit</g> ... <g transform={cam(1)}>rumput paling depan</g>
 * d = 0 lapis paling jauh (hampir diam), d = 1 lapis paling dekat (bergerak penuh).
 */
import React from "react";
import { C, H, W } from "./palette";
import { Paper } from "./paper";
import { Defs } from "./atmosphere";

export type Cam = (d: number) => string;

/**
 * Kamera paralaks. fx/fy = titik fokus (tetap di tempat saat zoom), zoom = perbesaran lapis terdekat,
 * tx/ty = geser lapis terdekat (px). Lapis jauh ikut sebagian: base + (1-base)*d (base default 0.25).
 */
export const parallax =
  ({ fx = 540, fy = 960, zoom = 1, tx = 0, ty = 0, base = 0.25 }: { fx?: number; fy?: number; zoom?: number; tx?: number; ty?: number; base?: number }): Cam =>
  (d: number) => {
    const k = base + (1 - base) * d;
    const z = 1 + (zoom - 1) * k;
    return `translate(${(fx + tx * k).toFixed(2)} ${(fy + ty * k).toFixed(2)}) scale(${z.toFixed(4)}) translate(${-fx} ${-fy})`;
  };

/**
 * Kamera "taruh titik dunia Q di titik layar S dengan perbesaran zoom" (paling mudah untuk mengikuti tokoh).
 * Lapis dekat (d=1) tepat; lapis jauh ikut sebagian (base..1), jadi latar bergeser lebih sedikit = paralaks.
 *   const cam = focusCam({ q: { x: tokohX, y: 1400 }, s: { x: 540, y: 1150 }, zoom: 1.3 });
 * Untuk dorong/tarik pelan, animasikan q, s, zoom dengan ramp()/lerp().
 */
export const focusCam =
  ({ q, s = { x: 540, y: 960 }, zoom = 1, base = 0.3 }: { q: { x: number; y: number }; s?: { x: number; y: number }; zoom?: number; base?: number }): Cam =>
  (d: number) => {
    const k = base + (1 - base) * d;
    const z = 1 + (zoom - 1) * k;
    const qx = s.x + (q.x - s.x) * k;
    const qy = s.y + (q.y - s.y) * k;
    return `translate(${s.x.toFixed(2)} ${s.y.toFixed(2)}) scale(${z.toFixed(4)}) translate(${(-qx).toFixed(2)} ${(-qy).toFixed(2)})`;
  };

/** Titik dunia -> titik layar untuk lapis kedalaman d (pakai untuk mengecek teks/tokoh tetap di layar). */
export const focusToScreen = (p: { x: number; y: number }, cam: { q: { x: number; y: number }; s?: { x: number; y: number }; zoom?: number; base?: number }, d = 1) => {
  const { q, s = { x: 540, y: 960 }, zoom = 1, base = 0.3 } = cam;
  const k = base + (1 - base) * d;
  const z = 1 + (zoom - 1) * k;
  return { x: s.x + (p.x - (s.x + (q.x - s.x) * k)) * z, y: s.y + (p.y - (s.y + (q.y - s.y) * k)) * z };
};

/** Getar singkat untuk benturan: amplitudo menghilang dalam `len` frame sejak `at`. */
export const shake = (f: number, at: number, len = 30, amp = 12) => (f >= at && f < at + len ? Math.sin(f * 2.3) * amp * (1 - (f - at) / len) : 0);

/**
 * Sapuan kertas: adegan baru (children) terbuka dari kiri ke kanan di balik tepi kertas sobek krem.
 * p = 0..1 (pakai ramp). id unik per transisi. Dipakai untuk masuk kilas balik / ganti tempat.
 */
export const PaperWipe: React.FC<{ p: number; id: string; color?: string; children: React.ReactNode }> = ({ p, id, color = "#EFE2C8", children }) => (
  <g>
    <clipPath id={id}>
      <rect x={-40} y={-40} width={(W + 200) * p} height={H + 80} />
    </clipPath>
    <g clipPath={`url(#${id})`}>{children}</g>
    {p > 0 && p < 1 && (
      <g transform={`translate(${((W + 200) * p - 40).toFixed(1)} 0)`}>
        <Paper id={`${id}-edge`} seed={140} rough={16} shadow={12} shadowOp={0.4} edge={0.6} region={{ x: -200, y: -100, w: 400, h: H + 200 }}>
          <rect x={-30} y={-60} width={60} height={H + 120} fill={color} />
        </Paper>
      </g>
    )}
  </g>
);

/** Bingkai kertas sobek di sekeliling layar (kilas balik / kenangan). Pakai bersama filter="url(#sepia)" pada isi. */
export const TornFrame: React.FC<{ id: string; color?: string }> = ({ id, color = "#EFE2C8" }) => (
  <Paper id={id} seed={101} rough={14} shadow={14} shadowOp={0.4} edge={0.6}>
    <path fillRule="evenodd" d={`M -100 -100 L ${W + 100} -100 L ${W + 100} ${H + 100} L -100 ${H + 100} Z M 46 210 L ${W - 46} 190 L ${W - 34} ${H - 230} L 40 ${H - 210} Z`} fill={color} />
  </Paper>
);

/** Kilat/putih penuh layar (petir, keluar dari air, potong-terang). op 0..1. */
export const Flash: React.FC<{ op: number; color?: string }> = ({ op, color = "#FFFDF7" }) =>
  op > 0 ? <rect x={0} y={0} width={W} height={H} fill={color} opacity={op} /> : null;

/**
 * Kanvas 1080x1920 untuk satu cerita: Defs bersama, isi, lalu vinyet + butiran kertas di atas semuanya.
 * vignette = "vig" (lembut, default) | "none".
 */
export const PaperStage: React.FC<{ bg?: string; extraDefs?: React.ReactNode; vignette?: "vig" | "none"; children: React.ReactNode; width?: number; height?: number }> = ({
  bg = C.water1,
  extraDefs,
  vignette = "vig",
  children,
  width = W,
  height = H,
}) => (
  <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ backgroundColor: bg }}>
    <Defs />
    {extraDefs ? <defs>{extraDefs}</defs> : null}
    {children}
    {vignette === "vig" && <rect x={0} y={0} width={width} height={height} fill="url(#vig)" />}
    <rect x={0} y={0} width={width} height={height} filter="url(#grain)" />
  </svg>
);
