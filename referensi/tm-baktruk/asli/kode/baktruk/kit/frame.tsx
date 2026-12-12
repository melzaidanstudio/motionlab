import React from "react";
import { Grain } from "./paint";
import { C, OUT } from "./palette";

/**
 * Bingkai dan ornamen papan lukis. Dipakai untuk bak truk, papan nama warung, gerobak, becak, kap mobil.
 */

/** Bingkai lukisan klasik: pita kuning lebar, dua garis hitam, belah ketupat merah-hijau di atas & bawah. */
export const Border: React.FC<{ x: number; y: number; w: number; h: number; band?: string; dia?: [string, string] }> = ({ x, y, w, h, band = C.yellow, dia = [C.red, C.green] }) => {
  const d: React.ReactNode[] = [];
  const step = 90;
  for (let i = 0; i * step < w - 40; i++) {
    const cx = x + 45 + i * step;
    d.push(<path key={`t${i}`} d={`M${cx} ${y + 6} L${cx + 22} ${y + 28} L${cx} ${y + 50} L${cx - 22} ${y + 28} Z`} fill={i % 2 ? dia[1] : dia[0]} stroke={C.ink} strokeWidth={5} />);
    d.push(<path key={`b${i}`} d={`M${cx} ${y + h - 50} L${cx + 22} ${y + h - 28} L${cx} ${y + h - 6} L${cx - 22} ${y + h - 28} Z`} fill={i % 2 ? dia[0] : dia[1]} stroke={C.ink} strokeWidth={5} />);
  }
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={18} fill="none" stroke={band} strokeWidth={56} />
      <rect x={x - 28} y={y - 28} width={w + 56} height={h + 56} rx={30} fill="none" stroke={C.ink} strokeWidth={8} />
      <rect x={x + 28} y={y + 28} width={w - 56} height={h - 56} rx={10} fill="none" stroke={C.ink} strokeWidth={8} />
      {d}
    </g>
  );
};

/** Pita garis tiga warna mendatar (merah-kuning-hijau), tiap garis tinggi `band`. */
export const Stripes: React.FC<{ x: number; y: number; w: number; band?: number; colors?: string[] }> = ({ x, y, w, band = 16, colors = [C.red, C.yellow, C.green] }) => (
  <g>{colors.map((c, i) => <rect key={c + i} x={x} y={y + i * band} width={w} height={band} fill={c} />)}</g>
);

/** Baut krom dengan kilau yang lewat (glintX = posisi kilau, mis. ((f*14)%1400)-200). */
export const Bolts: React.FC<{ pts: [number, number][]; glintX: number; r?: number }> = ({ pts, glintX, r = 18 }) => (
  <g>
    {pts.map(([x, y], i) => (
      <g key={i}>
        <circle cx={x} cy={y} r={r} fill="url(#chrome)" stroke={C.ink} strokeWidth={5} />
        <circle cx={x - 5} cy={y - 6} r={5} fill="#fff" opacity={Math.max(0, 1 - Math.abs(glintX - x) / 120)} />
      </g>
    ))}
  </g>
);

/** Papan kayu bergaris (bilah tiap `plank` px). */
export const Planks: React.FC<{ x: number; y: number; w: number; h: number; plank?: number; fill?: string; rx?: number }> = ({ x, y, w, h, plank = 126, fill = C.wood, rx = 22 }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={rx} fill={fill} stroke={C.ink} strokeWidth={OUT} />
    {Array.from({ length: Math.max(0, Math.floor((h - 1) / plank)) }).map((_, i) => (
      <line key={i} x1={x + 6} x2={x + w - 6} y1={y + plank * (i + 1)} y2={y + plank * (i + 1)} stroke={C.woodLine} strokeWidth={5} />
    ))}
  </g>
);

/**
 * Papan lukis serbaguna (papan nama warung, sisi gerobak, sandaran becak).
 * Lapisan: kayu -> isi lukisan `panel` (sudah di-clip ke area dalam) -> bingkai -> `inner` (tokoh yang boleh
 * keluar bingkai) -> pita garis -> `top` (slogan) -> `bottom` (tulisan latin) -> baut -> bintik cat.
 * Area lukisan = kotak dalam (x+pad, y+top, w-2*pad, h-top-bottomPad). Kembalikan area itu lewat `paintArea()`.
 */
export type BoardBox = { x: number; y: number; w: number; h: number; pad?: number; head?: number; foot?: number };
export const paintArea = (b: BoardBox) => {
  const pad = b.pad ?? 60;
  const head = b.head ?? 180;
  const foot = b.foot ?? 130;
  return { x: b.x + pad, y: b.y + head, w: b.w - pad * 2, h: b.h - head - foot };
};

export const PaintedBoard: React.FC<{ box: BoardBox; f: number; panel: (a: { x: number; y: number; w: number; h: number }) => React.ReactNode; inner?: React.ReactNode; top?: React.ReactNode; bottom?: React.ReactNode; fill?: string; id: string }> = ({ box, f, panel, inner, top, bottom, fill = C.wood, id }) => {
  const a = paintArea(box);
  const glint = ((f * 14) % (box.w + 440)) - 200 + box.x;
  return (
    <g>
      <Planks x={box.x} y={box.y} w={box.w} h={box.h} fill={fill} />
      <clipPath id={`pb${id}`}><rect x={a.x} y={a.y} width={a.w} height={a.h} rx={16} /></clipPath>
      <g clipPath={`url(#pb${id})`}>{panel(a)}</g>
      <Border x={a.x} y={a.y} w={a.w} h={a.h} />
      {inner}
      <Stripes x={box.x + 6} y={box.y + 20} w={box.w - 12} />
      <Stripes x={box.x + 6} y={box.y + box.h - 100} w={box.w - 12} />
      {top}
      {bottom}
      <Bolts pts={[[box.x + 40, box.y + 40], [box.x + box.w - 40, box.y + 40], [box.x + 40, box.y + box.h - 40], [box.x + box.w - 40, box.y + box.h - 40]]} glintX={glint} />
      <Grain x={box.x} y={box.y} w={box.w} h={box.h} opacity={0.5} />
    </g>
  );
};
