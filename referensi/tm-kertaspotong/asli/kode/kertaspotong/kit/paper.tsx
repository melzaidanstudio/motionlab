/**
 * Inti gaya: <Paper> mengubah isi menjadi SATU LEMBAR KERTAS POTONG
 * (tepi potong tangan bergerigi, serat, noda halus, kabut kedalaman, garis terang di tepi atas, bayangan jatuh).
 * Aturan: semua yang terlihat (kecuali langit/gradasi latar, partikel, sinar) dibungkus <Paper>.
 * Satu <Paper> = satu lapis kedalaman. Bentuk di dalam satu Paper berbagi satu bayangan.
 *  - id   : unik per adegan (dipakai sebagai id filter SVG). Dua Paper dengan id sama = bug.
 *  - seed : pola serat/tepi; beda tiap lapis supaya tepi tidak kembar.
 *  - rough: kekasaran tepi potong (2-4 tokoh/benda kecil, 5-9 latar, 14-16 kertas sobek).
 *  - shadow/shadowOp: makin dekat kamera makin besar (latar jauh 6/0.15, tengah 10/0.3, depan 16-20/0.4).
 *  - haze/hazeColor: kabut kedalaman 0..1, warna = warna udara/air di belakangnya. Jauh 0.2-0.4, gelap total 0.9.
 *  - edge: kecerahan garis terang di tepi atas (0.25-0.8).
 *  - region: luas filter. Bentuk yang keluar region terpotong! Pakai TALL/WIDE untuk lapis besar atau lokal kecil
 *    (koordinat lokal) untuk tokoh.
 */
import React from "react";
import { C, H, W } from "./palette";

/** Warna bawaan bayangan + kabut untuk semua <Paper> di dalamnya. Cerita laut tidak perlu ini (default laut). */
const PaperThemeCtx = React.createContext<{ shadowColor: string; hazeColor: string }>({ shadowColor: "#0E3442", hazeColor: C.water1 });
export const PaperTheme: React.FC<{ shadowColor: string; hazeColor: string; children: React.ReactNode }> = ({ shadowColor, hazeColor, children }) => (
  <PaperThemeCtx.Provider value={{ shadowColor, hazeColor }}>{children}</PaperThemeCtx.Provider>
);

export type Region = { x: number; y: number; w: number; h: number };
export const FULL: Region = { x: -80, y: -80, w: W + 160, h: H + 160 };
export const WIDE: Region = { x: -260, y: -260, w: W + 520, h: H + 520 };
export const TALL: Region = { x: -120, y: -120, w: W + 240, h: H + 1300 };

export const Paper: React.FC<{
  id: string;
  seed?: number;
  rough?: number;
  shadow?: number;
  shadowOp?: number;
  /** warna bayangan jatuh; default biru tua laut. Adegan hangat (sore, darat) pakai coklat-ungu tua, mis. LAND.shadow */
  shadowColor?: string;
  haze?: number;
  hazeColor?: string;
  region?: Region;
  edge?: number;
  children: React.ReactNode;
}> = ({ id, seed = 1, rough = 7, shadow = 10, shadowOp = 0.38, haze = 0, hazeColor, region = FULL, edge = 0.35, shadowColor, children }) => {
  const theme = React.useContext(PaperThemeCtx);
  shadowColor = shadowColor ?? theme.shadowColor;
  hazeColor = hazeColor ?? theme.hazeColor;
  const fid = `pp-${id}`;
  return (
    <g>
      <defs>
        <filter id={fid} filterUnits="userSpaceOnUse" x={region.x} y={region.y} width={region.w} height={region.h} colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves={2} seed={seed} result="warp" />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale={rough} xChannelSelector="R" yChannelSelector="G" result="cut" />
          <feTurbulence type="fractalNoise" baseFrequency="0.85 0.55" numOctaves={3} seed={seed + 11} result="fib" />
          <feColorMatrix in="fib" type="matrix" values="0.17 0.17 0.17 0 0.76  0.17 0.17 0.17 0 0.76  0.17 0.17 0.17 0 0.76  0 0 0 0 1" result="fibG" />
          <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves={2} seed={seed + 23} result="mot" />
          <feColorMatrix in="mot" type="matrix" values="0.12 0.12 0.12 0 0.83  0.12 0.12 0.12 0 0.83  0.12 0.12 0.12 0 0.83  0 0 0 0 1" result="motG" />
          <feComposite in="cut" in2="fibG" operator="arithmetic" k1={1} result="t1" />
          <feComposite in="t1" in2="motG" operator="arithmetic" k1={1} result="tex" />
          <feFlood floodColor={hazeColor} floodOpacity={haze} result="hz" />
          <feComposite in="hz" in2="cut" operator="in" result="hzc" />
          <feOffset in="cut" dy={2.5} result="cutS" />
          <feComposite in="cut" in2="cutS" operator="out" result="edgeA" />
          <feFlood floodColor="#FFFFFF" floodOpacity={edge} result="wf" />
          <feComposite in="wf" in2="edgeA" operator="in" result="edgeW" />
          <feGaussianBlur in="cut" stdDeviation={shadow} result="bl" />
          <feFlood floodColor={shadowColor} floodOpacity={shadowOp} result="sc" />
          <feComposite in="sc" in2="bl" operator="in" result="shA" />
          <feOffset in="shA" dx={shadow * 0.25} dy={shadow * 0.75} result="sh" />
          <feMerge>
            <feMergeNode in="sh" />
            <feMergeNode in="tex" />
            <feMergeNode in="hzc" />
            <feMergeNode in="edgeW" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#${fid})`}>{children}</g>
    </g>
  );
};
