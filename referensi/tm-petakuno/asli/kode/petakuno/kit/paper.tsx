/**
 * Perkamen: lembar sobek, filter tekstur, lapisan usia (noda, serat, foxing, tepi gosong, lipatan), bingkai neatline.
 *
 * Urutan pakai di dalam <svg> 1080x1920 (lihat stories/uji-selat-sunda.tsx, paling ringkas):
 *   <PaperDefs/>                         // sekali per svg: filter & pola (id "pk-*")
 *   <World cam={cam}>                    // kamera (camera.tsx)
 *     <Sheet after={<AgeLayers/>}>       // meja gelap + bayangan + lembar sobek
 *       <MapClip> ...peta... </MapClip>  // isi peta dipotong di dalam bingkai
 *       <Neatline region={R}/>           // bingkai berkotak skala
 *       ...pita, kartus...
 *     </Sheet>
 *     ...segel (boleh keluar lembar)...
 *   </World>
 *   <Vignette/>
 */
import React from "react";
import { hash } from "./geo";
import type { Region } from "./geo";
import { DESK2, H, INK, PAPER, W, WAX } from "./palette";
import { worldTransform } from "./camera";
import type { Cam } from "./camera";

/** Bingkai peta (neatline) di koordinat lembar. IN = lebar pita kotak skala. */
export const FRAME = { x0: 34, y0: 140, x1: 1046, y1: 1780 };
export const IN = 13;
export const FRAME_INNER = { x: FRAME.x0 + IN, y: FRAME.y0 + IN, w: FRAME.x1 - FRAME.x0 - 2 * IN, h: FRAME.y1 - FRAME.y0 - 2 * IN };

/** Batas kertas sobek: poligon di sekeliling 0..w x 0..h. */
export const tornEdge = (w: number, h: number): string => {
  const pts: string[] = [];
  const step = 9;
  const off = (t: number, side: number) => {
    const s = t * 0.013 + side * 10;
    let o = 6 + Math.sin(s) * 3 + Math.sin(s * 2.7 + 1.3) * 2.5 + (hash(Math.floor(t / step) + side * 1000) - 0.5) * 5;
    const notch = hash(Math.floor(t / 140) * 7 + side * 31);
    if (notch > 0.8) {
      const local = (t % 140) / 140;
      o += Math.sin(local * Math.PI) * 16 * (notch - 0.8) * 5;
    }
    return o;
  };
  for (let x = 0; x <= w; x += step) pts.push(`${x},${off(x, 0).toFixed(1)}`);
  for (let y = 0; y <= h; y += step) pts.push(`${(w - off(y, 1)).toFixed(1)},${y}`);
  for (let x = w; x >= 0; x -= step) pts.push(`${x},${(h - off(x, 2)).toFixed(1)}`);
  for (let y = h; y >= 0; y -= step) pts.push(`${off(y, 3).toFixed(1)},${y}`);
  return pts.join(" ");
};

export const TORN = tornEdge(W, H);

/** Bercak "foxing" deterministik. */
export const FOX = Array.from({ length: 70 }).map((_, i) => ({
  x: hash(i * 2.17 + 1) * 1080,
  y: hash(i * 3.91 + 5) * 1920,
  r: 1.2 + Math.pow(hash(i * 5.3 + 2), 3) * 7,
  o: 0.25 + hash(i * 1.7) * 0.4,
}));

/** Semua filter, gradien, dan pola gaya ini. Taruh sekali di tiap <svg> yang memakai komponen kit. */
export const PaperDefs: React.FC = () => (
  <defs>
    <clipPath id="pk-sheet">
      <polygon points={TORN} />
    </clipPath>
    <clipPath id="pk-map">
      <rect x={FRAME_INNER.x} y={FRAME_INNER.y} width={FRAME_INNER.w} height={FRAME_INNER.h} />
    </clipPath>
    <filter id="pk-wobble" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={7} />
      <feDisplacementMap in="SourceGraphic" scale={3.2} xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <filter id="pk-mottle" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse">
      <feTurbulence type="fractalNoise" baseFrequency="0.0042" numOctaves={4} seed={3} />
      <feColorMatrix type="matrix" values="0 0 0 0 0.42  0 0 0 0 0.25  0 0 0 0 0.08  1.5 0 0 0 -0.62" />
    </filter>
    <filter id="pk-fibre" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse">
      <feTurbulence type="fractalNoise" baseFrequency="0.035 0.6" numOctaves={3} seed={11} />
      <feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.22  0 0 0 0 0.1  3.2 0 0 0 -1.95" />
    </filter>
    <filter id="pk-fibre2" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse">
      <feTurbulence type="fractalNoise" baseFrequency="0.25 0.012" numOctaves={2} seed={21} />
      <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 0.97  0 0 0 0 0.88  2.4 0 0 0 -1.45" />
    </filter>
    <filter id="pk-grain" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={5} />
      <feColorMatrix type="matrix" values="0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0 0.1  0.9 0 0 0 -0.35" />
    </filter>
    <filter id="pk-stain" x="-30%" y="-30%" width="160%" height="160%">
      <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={3} seed={9} />
      <feDisplacementMap in="SourceGraphic" scale={18} xChannelSelector="R" yChannelSelector="G" />
      <feGaussianBlur stdDeviation={1.2} />
    </filter>
    <filter id="pk-blur3">
      <feGaussianBlur stdDeviation={3} />
    </filter>
    <filter id="pk-blur14" x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur stdDeviation={14} />
    </filter>
    <filter id="pk-blur34" x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur stdDeviation={34} />
    </filter>
    <filter id="pk-blur2" x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur stdDeviation={2} />
    </filter>
    <filter id="pk-wash" x="-5%" y="-5%" width="110%" height="110%">
      <feGaussianBlur stdDeviation={3.5} />
    </filter>
    <radialGradient id="pk-wax" cx="40%" cy="35%" r="70%">
      <stop offset={0} stopColor={WAX.light} />
      <stop offset={0.55} stopColor={WAX.mid} />
      <stop offset={1} stopColor={WAX.dark} />
    </radialGradient>
    <radialGradient id="pk-blotch">
      <stop offset={0} stopColor="#8a5a22" stopOpacity={0.22} />
      <stop offset={0.7} stopColor="#8a5a22" stopOpacity={0.1} />
      <stop offset={1} stopColor="#8a5a22" stopOpacity={0} />
    </radialGradient>
    <pattern id="pk-hatch" width={5} height={5} patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
      <line x1={0} y1={0} x2={0} y2={5} stroke={INK} strokeWidth={0.9} />
    </pattern>
    <radialGradient id="pk-vig" cx="50%" cy="45%" r="75%">
      <stop offset={0.55} stopColor="#000" stopOpacity={0} />
      <stop offset={1} stopColor="#140a03" stopOpacity={0.5} />
    </radialGradient>
  </defs>
);

/** Meja gelap + bayangan + lembar perkamen sobek. Isi `children` dipotong mengikuti tepi sobek; `after` digambar di atasnya (AgeLayers). */
export const Sheet: React.FC<{ children: React.ReactNode; after?: React.ReactNode }> = ({ children, after }) => (
  <>
    <rect x={-1400} y={-1400} width={W + 2800} height={H + 2800} fill={DESK2} />
    <polygon points={TORN} fill="#000" opacity={0.55} transform="translate(10 16)" filter="url(#pk-blur14)" />
    <g clipPath="url(#pk-sheet)">
      <rect x={0} y={0} width={W} height={H} fill={PAPER} />
      {children}
      {after}
    </g>
  </>
);

/** Potong isi ke dalam bingkai peta. */
export const MapClip: React.FC<{ children: React.ReactNode }> = ({ children }) => <g clipPath="url(#pk-map)">{children}</g>;

/** Bercak cokelat besar [x, y, rx, ry, opacity]. Pindahkan supaya tidak menutupi pusat cerita. */
export const BLOTCHES: [number, number, number, number, number][] = [
  [180, 1180, 170, 120, 1],
  [930, 300, 190, 140, 1],
  [600, 1650, 260, 130, 1],
  [700, 760, 120, 90, 0.7],
];

/** Lapisan usia kertas. Selalu digambar terakhir di dalam Sheet (prop `after`). */
export const AgeLayers: React.FC<{ blotches?: [number, number, number, number, number][]; folds?: boolean }> = ({ blotches = BLOTCHES, folds = true }) => (
  <>
    <g style={{ mixBlendMode: "multiply" }}>
      <rect x={0} y={0} width={W} height={H} filter="url(#pk-mottle)" opacity={0.75} />
      <rect x={0} y={0} width={W} height={H} filter="url(#pk-fibre)" opacity={0.4} />
      <rect x={0} y={0} width={W} height={H} filter="url(#pk-grain)" opacity={0.35} />
      {blotches.map(([cx, cy, rx, ry, o], i) => (
        <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill="url(#pk-blotch)" opacity={o === 1 ? undefined : o} />
      ))}
      <g filter="url(#pk-stain)">
        <circle cx={918} cy={1640} r={92} fill="#7a4a1a" fillOpacity={0.07} stroke="#6b3d12" strokeWidth={5} strokeOpacity={0.32} />
        <circle cx={150} cy={330} r={64} fill="none" stroke="#6b3d12" strokeWidth={3.5} strokeOpacity={0.22} />
      </g>
      <g filter="url(#pk-blur2)">
        {FOX.map((f, i) => (
          <circle key={i} cx={f.x} cy={f.y} r={f.r} fill="#8b5a26" opacity={f.o} />
        ))}
      </g>
      <polygon points={TORN} fill="none" stroke="#5a3210" strokeWidth={200} opacity={0.45} filter="url(#pk-blur34)" />
      <polygon points={TORN} fill="none" stroke="#3b1c06" strokeWidth={46} opacity={0.75} filter="url(#pk-blur14)" />
    </g>
    <rect x={0} y={0} width={W} height={H} filter="url(#pk-fibre2)" opacity={0.2} />
    <polygon points={TORN} fill="none" stroke="#1c0c03" strokeWidth={7} opacity={0.85} filter="url(#pk-blur2)" />
    {folds ? (
      <>
        <line x1={540} y1={0} x2={540} y2={H} stroke="#6b4720" strokeWidth={3} opacity={0.12} filter="url(#pk-blur2)" />
        <line x1={541} y1={0} x2={541} y2={H} stroke="#fff6dc" strokeWidth={1.5} opacity={0.18} />
        <line x1={0} y1={960} x2={W} y2={960} stroke="#6b4720" strokeWidth={3} opacity={0.1} filter="url(#pk-blur2)" />
      </>
    ) : null}
  </>
);

/**
 * Bingkai neatline: tiga garis + kotak skala hitam tiap 2 derajat (mengikuti proyeksi wilayah).
 * lons/lats = rentang derajat kotak skala (default: semua yang muat di bingkai).
 */
export const Neatline: React.FC<{ region: Region; lons?: [number, number]; lats?: [number, number] }> = ({ region, lons = [-180, 180], lats = [-90, 90] }) => {
  const K = region.k;
  const xs: number[] = [];
  const ys: number[] = [];
  for (let lo = Math.ceil(lons[0] / 2) * 2; lo <= lons[1]; lo += 2) {
    const x = region.proj(lo, 0).x;
    if (x + K <= FRAME.x1 - IN && x >= FRAME.x0 + IN) xs.push(x);
  }
  for (let la = Math.floor(lats[1] / 2) * 2; la >= lats[0]; la -= 2) {
    const y = region.proj(0, la).y;
    if (y + K <= FRAME.y1 - IN && y >= FRAME.y0 + IN) ys.push(y);
  }
  return (
    <>
      <g fill="none" stroke={INK}>
        <rect x={FRAME.x0} y={FRAME.y0} width={FRAME.x1 - FRAME.x0} height={FRAME.y1 - FRAME.y0} strokeWidth={3} />
        <rect x={FRAME_INNER.x} y={FRAME_INNER.y} width={FRAME_INNER.w} height={FRAME_INNER.h} strokeWidth={1.2} />
        <rect x={FRAME.x0 + 5} y={FRAME.y0 + 5} width={FRAME.x1 - FRAME.x0 - 10} height={FRAME.y1 - FRAME.y0 - 10} strokeWidth={0.6} />
      </g>
      <g fill={INK}>
        {xs.map((x) => (
          <g key={`x${x}`}>
            <rect x={x} y={FRAME.y0 + 5} width={K} height={IN - 5} />
            <rect x={x} y={FRAME.y1 - IN} width={K} height={IN - 5} />
          </g>
        ))}
        {ys.map((y) => (
          <g key={`y${y}`}>
            <rect x={FRAME.x0 + 5} y={y} width={IN - 5} height={K} />
            <rect x={FRAME.x1 - IN} y={y} width={IN - 5} height={K} />
          </g>
        ))}
      </g>
    </>
  );
};

/** Vinyet layar (taruh di luar kamera, paling akhir di svg peta). */
export const Vignette: React.FC = () => <rect x={0} y={0} width={W} height={H} fill="url(#pk-vig)" />;

/** Grup dunia yang mengikuti kamera (lihat camera.ts). */
export const World: React.FC<{ cam: Cam; children: React.ReactNode }> = ({ cam, children }) => <g transform={worldTransform(cam)}>{children}</g>;
