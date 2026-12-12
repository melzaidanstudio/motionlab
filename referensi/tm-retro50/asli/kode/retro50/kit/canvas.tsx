import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { K, SMALL, TITLE } from "./palette";
import { stepped } from "../../../core/ease";

/**
 * KANVAS: tekstur gouache, kamera, transisi iris, teks besar, label.
 *
 * Susunan satu frame (lihat stories/tukang-bakso.tsx):
 *   <RetroCanvas>                       AbsoluteFill + <svg 1080x1920> + <RetroDefs/>
 *     <Paint> ...dunia... </Paint>      semua gambar lewat filter #gouache (tepi kuas kering bergetar halus)
 *     <PaperOverlay/>                   noda, sapuan kuas, butir, bintik cat, vinyet (DI ATAS dunia, di bawah teks)
 *     <Iris r/>                         transisi lingkaran menutup/membuka (kartun lama)
 *     <StyleLabel/> <BigText/>          teks layar: TANPA filter, supaya tajam dan mudah diganti/ditimpa VO
 *   </RetroCanvas>
 * Di dalam Paint, dunia diletakkan dengan <World cam={...}>; langit layar (ScreenSky) di luar World.
 */

/** Gradien dan filter bersama. id: sky, wall, ground, gouache, grain, speck, brush, mottle, vig. */
export const RetroDefs: React.FC = () => (
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={K.skyTop} />
      <stop offset="0.55" stopColor={K.skyMid} />
      <stop offset="1" stopColor={K.skyLow} />
    </linearGradient>
    <linearGradient id="wall" x1="0" y1="0" x2="1" y2="0.3">
      <stop offset="0" stopColor={K.creamLt} />
      <stop offset="0.6" stopColor={K.cream} />
      <stop offset="1" stopColor={K.creamDk} />
    </linearGradient>
    <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={K.ochreLt} />
      <stop offset="0.4" stopColor={K.sand} />
      <stop offset="1" stopColor={K.sandDk} />
    </linearGradient>
    <filter id="gouache" x="-2%" y="-2%" width="104%" height="104%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={3} seed={7} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={8} xChannelSelector="R" yChannelSelector="G" result="d1" />
      <feTurbulence type="fractalNoise" baseFrequency="0.22 0.5" numOctaves={2} seed={2} result="n2" />
      <feDisplacementMap in="d1" in2="n2" scale={3.5} xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={3} />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <filter id="speck" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.5" numOctaves={1} seed={9} />
      <feColorMatrix type="matrix" values="0 0 0 0 0.16  0 0 0 0 0.11  0 0 0 0 0.06  -2.4 0 0 0 1.25" />
    </filter>
    <filter id="brush" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.006 0.12" numOctaves={3} seed={11} />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <filter id="mottle" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.004" numOctaves={3} seed={5} />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75">
      <stop offset="0.6" stopColor="#000" stopOpacity={0} />
      <stop offset="1" stopColor="#1c1408" stopOpacity={0.35} />
    </radialGradient>
  </defs>
);

/** Bingkai 1080x1920 (atau width/height lain untuk sampul). */
export const RetroCanvas: React.FC<{ children: React.ReactNode; width?: number; height?: number }> = ({ children, width = 1080, height = 1920 }) => (
  <AbsoluteFill style={{ backgroundColor: K.cream }}>
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <RetroDefs />
      {children}
    </svg>
  </AbsoluteFill>
);

/** Semua gambar dunia lewat sini: tepi bidang jadi goyah seperti gouache kering. */
export const Paint: React.FC<{ children: React.ReactNode }> = ({ children }) => <g filter="url(#gouache)">{children}</g>;

/** Tekstur kertas + cat di atas seluruh gambar. light = versi tipis untuk kartu/penutup. */
export const PaperOverlay: React.FC<{ light?: boolean; width?: number; height?: number }> = ({ light, width = 1080, height = 1920 }) =>
  light ? (
    <g>
      <rect width={width} height={height} filter="url(#grain)" opacity={0.35} style={{ mixBlendMode: "overlay" }} />
      <rect width={width} height={height} filter="url(#speck)" opacity={0.3} />
    </g>
  ) : (
    <g>
      <rect width={width} height={height} filter="url(#mottle)" opacity={0.45} style={{ mixBlendMode: "overlay" }} />
      <rect width={width} height={height} filter="url(#brush)" opacity={0.32} style={{ mixBlendMode: "overlay" }} />
      <rect width={width} height={height} filter="url(#grain)" opacity={0.4} style={{ mixBlendMode: "overlay" }} />
      <rect width={width} height={height} filter="url(#speck)" opacity={0.35} />
      <rect width={width} height={height} fill="url(#vig)" />
    </g>
  );

// ---------------- kamera ----------------
/** cx, cy = titik dunia di tengah layar; s = skala (0.8 lebar .. 1.8 close-up). */
export type Cam = { cx: number; cy: number; s: number };
/**
 * Dunia dilihat lewat kamera. Layar_x = (dunia_x - cx) * s + 540; layar_y = (dunia_y - cy) * s + midY.
 * midY = 960 untuk video 1080x1920, 675 untuk sampul 1080x1350.
 */
export const World: React.FC<{ cam: Cam; children: React.ReactNode; midY?: number }> = ({ cam, children, midY = 960 }) => (
  <g transform={`translate(540 ${midY}) scale(${cam.s}) translate(${-cam.cx} ${-cam.cy})`}>{children}</g>
);

/** Kamera halus dari a ke b antara frame f0..f1 (ease in-out). */
export const camMove = (f: number, f0: number, f1: number, a: Cam, b: Cam): Cam => {
  const k = f <= f0 ? 0 : f >= f1 ? 1 : Easing.inOut(Easing.cubic)((f - f0) / (f1 - f0));
  return { cx: a.cx + (b.cx - a.cx) * k, cy: a.cy + (b.cy - a.cy) * k, s: a.s + (b.s - a.s) * k };
};

/** Getar kamera singkat sesudah benturan (age = frame sejak benturan). Tambahkan ke cam.cx. */
export const shakeAt = (age: number, len = 10, amp = 10) => (age >= 0 && age < len ? Math.sin(age * 3) * amp : 0);

/** Transisi iris (lingkaran navy). r 1200 = terbuka penuh, 0 = tertutup. */
export const Iris: React.FC<{ r: number; cx?: number; cy?: number }> = ({ r, cx = 540, cy = 900 }) => (
  <path d={`M -10 -10 L 1090 -10 L 1090 1930 L -10 1930 Z M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0 Z`} fill={K.navy} fillRule="evenodd" />
);

// ---------------- teks layar ----------------
/** [frame awal, frame akhir, teks, y tengah plate]. Teks KAPITAL semua = teriakan (plate karat), lainnya plate navy. */
export type Chunk = [number, number, string, number];
/** y plate default: di bawah label, di atas kepala tokoh (zona aman 300-1450). */
export const TEXT_Y = 400;

/**
 * Teks besar per frasa (2-4 kata), muncul "pop" on twos, miring bergantian ±2°.
 * Satu frasa = satu potongan VO; ganti isi array untuk menyesuaikan VO pembeli.
 */
export const BigText: React.FC<{ f: number; chunks: Chunk[] }> = ({ f, chunks }) => {
  const i = chunks.findIndex(([a, b]) => f >= a && f < b);
  if (i < 0) return null;
  const [a, , txt, y] = chunks[i];
  const fs = Math.min(112, Math.floor(900 / (txt.length * 0.64)));
  const w = Math.min(1010, txt.length * fs * 0.64 + 80);
  const age = stepped(f - a, 2);
  const s = a === 0 ? 1 : interpolate(age, [0, 6], [0.55, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(2.2)) });
  const tilt = i % 2 ? 2 : -2;
  const shout = txt === txt.toUpperCase();
  return (
    <g transform={`translate(540 ${y}) rotate(${tilt}) scale(${s})`}>
      <rect x={-w / 2 + 10} y={-fs * 0.78 + 12} width={w} height={fs * 1.42} rx={18} fill={K.navy} opacity={0.5} />
      <rect x={-w / 2} y={-fs * 0.78} width={w} height={fs * 1.42} rx={18} fill={shout ? K.rust : K.navy} />
      <rect x={-w / 2 + 12} y={-fs * 0.78 + 12} width={w - 24} height={fs * 1.42 - 24} rx={12} fill="none" stroke={K.ochreLt} strokeWidth={4} />
      <text x={0} y={fs * 0.34} textAnchor="middle" fontFamily={TITLE} fontSize={fs} fill={K.creamLt}>
        {txt}
      </text>
    </g>
  );
};

/**
 * Judul sampul: plate navy besar bertepi oker, 1-2 baris Limelight, pita karat berisi nama gaya di bawahnya.
 * Taruh di atas segalanya (setelah PaperOverlay).
 */
export const CoverTitle: React.FC<{ lines: string[]; ribbon: string; y?: number; size?: number }> = ({ lines, ribbon, y = 60, size = 104 }) => {
  const h = lines.length * size * 1.05 + 70;
  return (
    <g>
      <rect x={58} y={y + 12} width={980} height={h} rx={26} fill={K.navy} opacity={0.5} />
      <rect x={46} y={y} width={988} height={h} rx={26} fill={K.navy} />
      <rect x={62} y={y + 16} width={956} height={h - 32} rx={18} fill="none" stroke={K.ochreLt} strokeWidth={5} />
      {lines.map((l, i) => (
        <text key={i} x={540} y={y + 40 + size * 0.88 + i * size * 1.05} textAnchor="middle" fontFamily={TITLE} fontSize={size} fill={i % 2 ? K.ochreLt : K.creamLt}>
          {l}
        </text>
      ))}
      <g transform={`translate(540 ${y + h + 4}) rotate(-2)`}>
        <rect x={-300} y={-6} width={600} height={74} rx={14} fill={K.rust} />
        <text x={0} y={46} textAnchor="middle" fontFamily={SMALL} fontWeight={700} fontSize={38} letterSpacing={4} fill={K.creamLt}>
          {ribbon}
        </text>
      </g>
    </g>
  );
};

/** Label kecil di kiri atas (nama akun/merek). Lebar mengikuti teks kira-kira; w untuk mengatur sendiri. */
export const StyleLabel: React.FC<{ text: string; y?: number; w?: number }> = ({ text, y = 252, w }) => (
  <g>
    <rect x={36} y={y} width={w ?? Math.max(200, text.length * 15.6 + 22)} height={44} rx={22} fill={K.navy} opacity={0.75} />
    <text x={58} y={y + 31} fontFamily={SMALL} fontWeight={700} fontSize={27} fill={K.creamLt} letterSpacing={1}>
      {text}
    </text>
  </g>
);
