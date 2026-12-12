import React, { createContext, useContext } from "react";
import { random } from "remotion";
import { roughPoly } from "./gouge";
import { FELL, H, INK, InkName, PAPER, PLATE, W } from "./palette";

/** Gerak "dicetak ulang": frame dibulatkan ke kelipatan `every` (default 3 = on threes). */
export const onThrees = (f: number, every = 3): number => Math.floor(f / every) * every;

/** Nomor cetakan: berganti tiap 3 frame. Dipakai untuk benih bintik tinta dan geser register. */
export const printStep = (f: number): number => Math.floor(f / 3);

type Mis = Record<InkName, [number, number]>;
const PrintCtx = createContext<{ mis: Mis; f: number }>({
  mis: { indigo: [0, 0], red: [0, 0], black: [0, 0] },
  f: 0,
});

/**
 * Salah register: tiap tinta dicetak dari blok sendiri, jadi sedikit bergeser.
 * Hitam = acuan. Indigo dan merah bergeser tetap per shot, plus goyang 1 px tiap cetakan.
 */
export const misreg = (f: number, shot: string): Mis => {
  const s = printStep(f);
  const j = (k: string) => (random(`${shot}-${k}-${s % 4}`) - 0.5) * 2.2;
  return {
    black: [0, 0],
    indigo: [-3 + (random(`${shot}-ix`) - 0.5) * 3 + j("ix"), 2.5 + j("iy")],
    red: [6 + (random(`${shot}-rx`) - 0.5) * 4 + j("rx"), -4 + (random(`${shot}-ry`) - 0.5) * 3 + j("ry")],
  };
};

/** Bungkus satu shot: semua <Ink> di dalamnya memakai geser register shot ini. */
export const PrintShot: React.FC<{ f: number; shot: string; children: React.ReactNode }> = ({ f, shot, children }) => (
  <PrintCtx.Provider value={{ mis: misreg(f, shot), f }}>{children}</PrintCtx.Provider>
);

/** Gambar dengan satu tinta: anak-anaknya digeser sesuai register tinta itu. */
export const Ink: React.FC<{ c: InkName; children: React.ReactNode; opacity?: number }> = ({ c, children, opacity }) => {
  const { mis } = useContext(PrintCtx);
  const [dx, dy] = mis[c];
  return (
    <g transform={`translate(${dx.toFixed(1)} ${dy.toFixed(1)})`} opacity={opacity}>
      {children}
    </g>
  );
};

/** Warna isi untuk tinta tertentu (singkatan). */
export const ink = (c: InkName): string => INK[c];

/**
 * Filter cetak. `rough`: tepi goyah seperti kayu dipahat (displacement kecil, berganti tiap cetakan).
 * `speck`: bintik kertas yang tidak kena tinta. `blot`: bercak tinta tipis yang lebar.
 * `fibre`: serat kertas.
 */
export const PrintDefs: React.FC<{ id: string; f: number }> = ({ id, f }) => {
  const s = printStep(f) % 3;
  const [pr, pg, pb] = hexRgb(PAPER.light);
  const [fr, fg, fb] = hexRgb(PAPER.fibre);
  return (
    <defs>
      <filter id={`${id}rough`} x="-3%" y="-3%" width="106%" height="106%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves={2} seed={3 + s} result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale={5} xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id={`${id}speck`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.32" numOctaves={2} seed={11 + s} />
        <feColorMatrix type="matrix" values={`0 0 0 0 ${pr} 0 0 0 0 ${pg} 0 0 0 0 ${pb} 16 0 0 0 -10.9`} />
      </filter>
      <filter id={`${id}blot`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.006 0.02" numOctaves={3} seed={23} />
        <feColorMatrix type="matrix" values={`0 0 0 0 ${pr} 0 0 0 0 ${pg} 0 0 0 0 ${pb} 5 0 0 0 -3.1`} />
      </filter>
      <filter id={`${id}fibre`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.0035 0.16" numOctaves={2} seed={41} />
        <feColorMatrix type="matrix" values={`0 0 0 0 ${fr} 0 0 0 0 ${fg} 0 0 0 0 ${fb} 6 0 0 0 -3.3`} />
      </filter>
      <filter id={`${id}grain`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={1} seed={5} />
        <feColorMatrix type="matrix" values={`0 0 0 0 ${fr} 0 0 0 0 ${fg} 0 0 0 0 ${fb} 4 0 0 0 -2.3`} />
      </filter>
      <radialGradient id={`${id}warm`} cx="50%" cy="45%" r="75%">
        <stop offset="0%" stopColor={PAPER.light} />
        <stop offset="100%" stopColor={PAPER.base} />
      </radialGradient>
      <clipPath id={`${id}plate`}>
        <path d={plateD()} />
      </clipPath>
    </defs>
  );
};

const hexRgb = (h: string): [string, string, string] => {
  const n = parseInt(h.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255].map((v) => v.toFixed(3)) as [string, string, string];
};

/** Tepi pelat sedikit tidak rata, seperti blok kayu yang dipotong tangan. */
export const plateD = (): string =>
  roughPoly(
    [
      [PLATE.x0, PLATE.y0],
      [PLATE.x1, PLATE.y0],
      [PLATE.x1, PLATE.y1],
      [PLATE.x0, PLATE.y1],
    ],
    2.2,
    "plate",
    14,
  );

/** Kertas dasar seluruh frame. */
export const Paper: React.FC<{ id: string; w?: number; h?: number }> = ({ id, w = W, h = H }) => (
  <rect x={0} y={0} width={w} height={h} fill={`url(#${id}warm)`} />
);

/**
 * Lapisan atas: tinta yang tidak rata. `amt` 0..1 menambah bintik (1 = cetakan pertama yang
 * hampir kosong, dipakai transisi tekan). Selalu digambar di atas semua tinta.
 */
export const PaperTop: React.FC<{ id: string; w?: number; h?: number; blot?: number }> = ({ id, w = W, h = H, blot = 0.2 }) => (
  <g pointerEvents="none">
    <rect x={0} y={0} width={w} height={h} filter={`url(#${id}blot)`} opacity={blot} />
    <rect x={0} y={0} width={w} height={h} filter={`url(#${id}speck)`} opacity={0.85} />
    <rect x={0} y={0} width={w} height={h} filter={`url(#${id}fibre)`} opacity={0.16} style={{ mixBlendMode: "multiply" }} />
    <rect x={0} y={0} width={w} height={h} filter={`url(#${id}grain)`} opacity={0.18} style={{ mixBlendMode: "multiply" }} />
  </g>
);

/**
 * Bintik "cetakan pertama": kertas menutupi tinta sebanyak `amt` (0..1). Untuk transisi tekan:
 * cetakan baru muncul dari sedikit tinta ke tinta penuh.
 */
export const InkLoad: React.FC<{ id: string; amt: number; seed: number }> = ({ id, amt, seed }) => {
  if (amt <= 0.01) return null;
  const [pr, pg, pb] = hexRgb(PAPER.light);
  const bias = (-12 * (1 - 0.85 * amt)).toFixed(2);
  return (
    <g pointerEvents="none">
      <defs>
        <filter id={`${id}load`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.018 0.05" numOctaves={4} seed={seed} />
          <feColorMatrix type="matrix" values={`0 0 0 0 ${pr} 0 0 0 0 ${pg} 0 0 0 0 ${pb} 12 0 0 0 ${bias}`} />
        </filter>
      </defs>
      <rect x={0} y={0} width={W} height={H} filter={`url(#${id}load)`} />
    </g>
  );
};

/** Tanda pensil di margin bawah: judul, nomor edisi, coretan tanda tangan (tanpa nama). */
export const PencilMarks: React.FC<{ title: string; edition: string; opacity?: number }> = ({ title, edition, opacity = 1 }) => (
  <g opacity={opacity} fill={PAPER.pencil} fontFamily={FELL} fontSize={34}>
    <text x={PLATE.x0 + 10} y={PLATE.y1 + 62}>
      {edition}
    </text>
    <text x={W / 2} y={PLATE.y1 + 62} textAnchor="middle">
      {title}
    </text>
    <path
      d={`M${PLATE.x1 - 210} ${PLATE.y1 + 58} c 18 -34 30 -30 24 0 s 22 -36 30 -6 s 16 -20 28 -4 c 10 10 30 -22 44 -16 s 30 10 60 -4`}
      fill="none"
      stroke={PAPER.pencil}
      strokeWidth={2.6}
      strokeLinecap="round"
    />
  </g>
);
