import React from "react";
import { BOARD, BODY, CHALK, FELT, WOOD } from "./palette";
import { ChalkDefs } from "./defs";
import { circle, line, pathD, poly } from "./geom";

/**
 * Papan tulis hijau batu tulis: gradasi, belang bekas hapusan lama, butir halus,
 * bekas pelajaran kemarin (sangat samar), bingkai kayu, rak kapur di bawah.
 * `ledge` = tampilkan rak (tinggi 160 px di dasar). `eraserOnLedge` = penghapus sedang istirahat di rak.
 * `warm` 0..1 = cahaya senja masuk dari kanan (dipakai adegan sore).
 */
export const Board: React.FC<{
  w?: number;
  h?: number;
  ledge?: boolean;
  eraserOnLedge?: boolean;
  warm?: number;
  cool?: number;
  children?: React.ReactNode;
}> = ({ w = 1080, h = 1920, ledge = true, eraserOnLedge = true, warm = 0, cool = 0, children }) => (
  <>
    <ChalkDefs w={w} h={h} />
    <defs>
      <linearGradient id="kp-board" x1="0" y1="0" x2="0.15" y2="1">
        <stop offset="0" stopColor={BOARD.top} />
        <stop offset="0.55" stopColor={BOARD.mid} />
        <stop offset="1" stopColor={BOARD.bottom} />
      </linearGradient>
      <radialGradient id="kp-vig" cx="0.5" cy="0.45" r="0.75">
        <stop offset="0.55" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.55" />
      </radialGradient>
      <radialGradient id="kp-warm" cx="1" cy="0.55" r="0.9">
        <stop offset="0" stopColor="#FF9A3C" stopOpacity="0.32" />
        <stop offset="0.6" stopColor="#FF7A2C" stopOpacity="0.08" />
        <stop offset="1" stopColor="#FF7A2C" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="kp-cool" cx="0.5" cy="0.1" r="0.8">
        <stop offset="0" stopColor="#7FD0FF" stopOpacity="0.14" />
        <stop offset="1" stopColor="#7FD0FF" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="kp-woodg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={WOOD.light} />
        <stop offset="0.5" stopColor={WOOD.mid} />
        <stop offset="1" stopColor={WOOD.dark} />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={w} height={h} fill="url(#kp-board)" />
    <rect x={0} y={0} width={w} height={h} filter="url(#kp-board-mottle)" opacity={0.09} />
    <rect x={0} y={0} width={w} height={h} filter="url(#kp-board-grain)" opacity={0.1} />
    <OldLesson w={w} h={h} />
    {children}
    {cool > 0 ? <rect x={0} y={0} width={w} height={h} fill="url(#kp-cool)" opacity={cool} /> : null}
    {warm > 0 ? <rect x={0} y={0} width={w} height={h} fill="url(#kp-warm)" opacity={warm} /> : null}
    <rect x={0} y={0} width={w} height={h} fill="url(#kp-vig)" />
    <Frame w={w} h={h} />
    {ledge ? <Ledge w={w} h={h} eraser={eraserOnLedge} /> : null}
  </>
);

/** Bekas pelajaran kemarin: rumus dan gambar yang sudah dihapus, nyaris tak terlihat. */
const OldLesson: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <g filter="url(#kp-ghost)" opacity={0.07} fill="none" stroke={CHALK.white} strokeWidth={7} strokeLinecap="round">
    <path d={pathD(poly([[90, h - 420], [330, h - 420], [90, h - 620], [90, h - 420]], "old-tri"))} />
    <text x={w - 70} y={h - 300} fill={CHALK.white} stroke="none" fontFamily={BODY} fontSize={64} textAnchor="end">
      a² + b² = c²
    </text>
    <path d={pathD(circle(w - 160, 240, 70, "old-c"))} />
    <path d={pathD(line([60, 210], [300, 230], "old-l"))} />
  </g>
);

const Frame: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <g filter="url(#kp-wood)">
    <rect x={0} y={0} width={w} height={30} fill="url(#kp-woodg)" />
    <rect x={0} y={0} width={22} height={h} fill={WOOD.mid} />
    <rect x={w - 22} y={0} width={22} height={h} fill={WOOD.mid} />
    <rect x={0} y={28} width={w} height={4} fill="#000" opacity={0.35} />
    <rect x={22} y={0} width={4} height={h} fill="#000" opacity={0.3} />
    <rect x={w - 26} y={0} width={4} height={h} fill="#000" opacity={0.3} />
  </g>
);

/** Rak kapur: tiga batang kapur warna dan penghapus (bila tidak sedang dipakai). */
const Ledge: React.FC<{ w: number; h: number; eraser: boolean }> = ({ w, h, eraser }) => {
  const y = h - 150;
  return (
    <g>
      <rect x={0} y={y - 26} width={w} height={26} fill="#000" opacity={0.28} filter="url(#kp-soft)" />
      <g filter="url(#kp-wood)">
        <rect x={0} y={y} width={w} height={44} fill="url(#kp-woodg)" />
        <rect x={0} y={y + 44} width={w} height={h - y - 44} fill={WOOD.dark} />
      </g>
      <rect x={0} y={y} width={w} height={5} fill="#fff" opacity={0.12} />
      {/* debu kapur di rak */}
      <rect x={120} y={y + 2} width={780} height={6} fill={CHALK.white} opacity={0.18} filter="url(#kp-halo)" />
      <ChalkStick x={180} y={y - 4} len={120} color={CHALK.white} rot={-3} />
      <ChalkStick x={330} y={y - 4} len={70} color={CHALK.yellow} rot={4} />
      <ChalkStick x={440} y={y - 4} len={95} color={CHALK.blue} rot={-2} />
      <ChalkStick x={570} y={y - 4} len={60} color={CHALK.orange} rot={6} />
      {eraser ? <EraserBlock x={820} y={y - 30} rot={0} /> : null}
    </g>
  );
};

export const ChalkStick: React.FC<{ x: number; y: number; len: number; color: string; rot: number }> = ({ x, y, len, color, rot }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={0} y={-16} width={len} height={18} rx={8} fill={color} />
    <rect x={0} y={-16} width={len} height={6} rx={3} fill="#fff" opacity={0.35} />
    <rect x={0} y={-4} width={len} height={6} rx={3} fill="#000" opacity={0.18} />
  </g>
);

/** Penghapus papan: punggung kayu + alas flanel berdebu kapur. Titik (x,y) = pojok kiri atas. */
export const EraserBlock: React.FC<{ x: number; y: number; rot: number; scale?: number }> = ({ x, y, rot, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
    <rect x={8} y={10} width={200} height={66} rx={10} fill="#000" opacity={0.35} filter="url(#kp-soft)" />
    <rect x={0} y={0} width={200} height={44} rx={10} fill="url(#kp-woodg)" filter="url(#kp-wood)" />
    <rect x={10} y={8} width={180} height={8} rx={4} fill="#fff" opacity={0.18} />
    <rect x={0} y={40} width={200} height={26} rx={6} fill={FELT.face} />
    <rect x={0} y={52} width={200} height={14} rx={5} fill={FELT.dusty} opacity={0.85} />
    <rect x={0} y={58} width={200} height={10} rx={5} fill={CHALK.white} opacity={0.5} filter="url(#kp-halo)" />
  </g>
);
