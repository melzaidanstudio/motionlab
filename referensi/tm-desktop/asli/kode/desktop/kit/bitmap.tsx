/**
 * Ikon piksel dari peta huruf. Tiap baris = satu string, tiap huruf = satu piksel OS (lihat PIX untuk arti huruf).
 *   <Bitmap map={ICON.folder} x={20} y={40} />            // 16x16 piksel OS
 *   <Bitmap map={ICON.error} x={10} y={30} px={2} />      // diperbesar 2x (ikon dialog 32x32)
 * Ikon baru: salin salah satu peta di bawah, ganti huruf. Semua baris harus sama panjang. "." = transparan.
 */
import React, { useMemo } from "react";
import { K } from "./palette";

/** Arti huruf di peta ikon. */
export const PIX: Record<string, string> = {
  k: K.dark,
  w: K.light,
  g: K.face,
  m: K.mid,
  s: K.shade,
  y: K.canary,
  Y: K.canaryDark,
  r: K.red,
  b: K.blue,
  c: K.title1,
  t: K.title0,
  o: K.orange,
  e: K.green,
  p: K.wall1,
  n: "#7A4A22",
  x: K.glass,
};

type Run = { x: number; y: number; w: number; c: string };

/** Ubah peta huruf menjadi potongan horizontal (satu rect per deret warna sama). */
export const toRuns = (map: readonly string[], pal: Record<string, string> = PIX): Run[] => {
  const out: Run[] = [];
  map.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      let e = x + 1;
      while (e < row.length && row[e] === ch) e++;
      if (ch !== "." && pal[ch]) out.push({ x, y, w: e - x, c: pal[ch] });
      x = e;
    }
  });
  return out;
};

export const Bitmap: React.FC<{
  map: readonly string[];
  x?: number;
  y?: number;
  px?: number;
  pal?: Record<string, string>;
  /** Ganti semua warna dengan satu warna (bayangan / siluet / ikon terpilih). */
  tint?: string;
  opacity?: number;
}> = ({ map, x = 0, y = 0, px = 1, pal, tint, opacity }) => {
  const runs = useMemo(() => toRuns(map, pal), [map, pal]);
  return (
    <g transform={`translate(${x} ${y}) scale(${px})`} opacity={opacity} shapeRendering="crispEdges">
      {runs.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={1} fill={tint ?? r.c} />
      ))}
    </g>
  );
};

/** Ikon bawaan KENARI 2000 (16x16 kecuali kursor). */
export const ICON = {
  folder: [
    "................",
    ".kkkkk..........",
    "kyyyyyk.........",
    "kyyyyyykkkkkkkk.",
    "kywwwwwwwwwwwwyk",
    "kyyyyyyyyyyyyyyk",
    "kyyyyyyyyyyyyyyk",
    "kyyyyyyyyyyyyyyk",
    "kyyyyyyyyyyyyyyk",
    "kyyyyyyyyyyyyyyk",
    "kyyyyyyyyyyyyyYk",
    "kyyyyyyyyyyyyyYk",
    "kYYYYYYYYYYYYYYk",
    "kkkkkkkkkkkkkkkk",
    "................",
    "................",
  ],
  computer: [
    "..kkkkkkkkkkkk..",
    "..kgggggggggsk..",
    "..kgkkkkkkkgsk..",
    "..kgkbbbbbkgsk..",
    "..kgkbcbbbkgsk..",
    "..kgkbbbbbkgsk..",
    "..kgkbbbbbkgsk..",
    "..kgkkkkkkkgsk..",
    "..kggggggggesk..",
    "..kssssssssssk..",
    "..kkkkkkkkkkkk..",
    ".....kgggk......",
    "...kkkkkkkkkk...",
    "..kgwgwgwgwgwk..",
    "..kkkkkkkkkkkk..",
    "................",
  ],
  trash: [
    "................",
    ".....kkkkkk.....",
    "..kkkkggggkkkk..",
    "..kwwwwwwwwwwk..",
    "..kkkkkkkkkkkk..",
    "...kgwgsgwgsk...",
    "...kgwgsgwgsk...",
    "...kgwgsgwgsk...",
    "...kgwgsgwgsk...",
    "...kgwgsgwgsk...",
    "...kgwgsgwgsk...",
    "...kgwgsgwgsk...",
    "...kgwgsgwgsk...",
    "...kgwgsgwgsk...",
    "...kkkkkkkkkk...",
    "................",
  ],
  doc: [
    ".kkkkkkkkk......",
    ".kwwwwwwwkk.....",
    ".kwwwwwwwkwk....",
    ".kwwwwwwwkkkk...",
    ".kwwwwwwwwwwk...",
    ".kwsssssssswk...",
    ".kwwwwwwwwwwk...",
    ".kwsssssssswk...",
    ".kwwwwwwwwwwk...",
    ".kwsssssswwwk...",
    ".kwwwwwwwwwwk...",
    ".kwsssssssswk...",
    ".kwwwwwwwwwwk...",
    ".kwwwwwwwwwwk...",
    ".kkkkkkkkkkkk...",
    "................",
  ],
  image: [
    ".kkkkkkkkk......",
    ".kwwwwwwwkk.....",
    ".kwwwwwwwkwk....",
    ".kwwwwwwwkkkk...",
    ".kwwwwwwwwwwk...",
    ".kwbbbbbbbbwk...",
    ".kwbbbbbbyywk...",
    ".kwbbbbbbyywk...",
    ".kwbbbbebbbwk...",
    ".kwbbbeeebbwk...",
    ".kwbbeeeeebwk...",
    ".kweeeeeeeewk...",
    ".kwwwwwwwwwwk...",
    ".kwwwwwwwwwwk...",
    ".kkkkkkkkkkkk...",
    "................",
  ],
  chat: [
    "................",
    "..kkkkkkkkkkkk..",
    ".kccccccyccccck.",
    ".kcccccyyccccck.",
    ".kccccyyyccccck.",
    ".kcccyyyyyyccck.",
    ".kccccccyyyccck.",
    ".kcccccyyccccck.",
    ".kccccyccccccck.",
    "..kkkkcckkkkkk..",
    ".....kck........",
    "....kk..........",
    "................",
    "................",
    "................",
    "................",
  ],
  clock: [
    "................",
    ".....kkkkkk.....",
    "...kkwwwwwwkk...",
    "..kwwwwkwwwwwk..",
    ".kwwwwwkwwwwwwk.",
    ".kwwwwwkwwwwwwk.",
    "kwwwwwwkwwwwwwwk",
    "kwwwwwwkkkkkwwwk",
    "kwwwwwwwwwwwwwwk",
    "kwwwwwwwwwwwwwwk",
    ".kwwwwwwwwwwwwk.",
    ".kwwwwwwwwwwwwk.",
    "..kwwwwwwwwwwk..",
    "...kkwwwwwwkk...",
    ".....kkkkkk.....",
    "................",
  ],
  error: [
    ".....kkkkkk.....",
    "...kkrrrrrrkk...",
    "..krrrrrrrrrrk..",
    ".krrwwrrrrwwrrk.",
    ".krrwwwrrwwwrrk.",
    "krrrrwwwwwwrrrrk",
    "krrrrrwwwwrrrrrk",
    "krrrrrwwwwrrrrrk",
    "krrrrwwwwwwrrrrk",
    ".krrwwwrrwwwrrk.",
    ".krrwwrrrrwwrrk.",
    "..krrrrrrrrrrk..",
    "...kkrrrrrrkk...",
    ".....kkkkkk.....",
    "................",
    "................",
  ],
  warn: [
    ".......kk.......",
    "......kyyk......",
    "......kyyk......",
    ".....kyyyyk.....",
    ".....kykkyk.....",
    "....kyykkyyk....",
    "....kyykkyyk....",
    "...kyyykkyyyk...",
    "...kyyykkyyyk...",
    "..kyyyyyyyyyyk..",
    "..kyyyykkyyyyk..",
    ".kyyyyykkyyyyyk.",
    ".kyyyyyyyyyyyyk.",
    "kkkkkkkkkkkkkkkk",
    "................",
    "................",
  ],
  info: [
    ".....kkkkkk.....",
    "...kkbbbbbbkk...",
    "..kbbbbwwbbbbk..",
    ".kbbbbbwwbbbbbk.",
    ".kbbbbbbbbbbbbk.",
    "kbbbbbwwwbbbbbbk",
    "kbbbbbbwwbbbbbbk",
    "kbbbbbbwwbbbbbbk",
    "kbbbbbbwwbbbbbbk",
    ".kbbbbbwwbbbbbk.",
    ".kbbbbwwwwbbbbk.",
    "..kbbbbbbbbbbk..",
    "...kkbbbbbbkk...",
    ".....kkkkkk.....",
    "................",
    "................",
  ],
  /** Logo KENARI: burung kenari kuning menghadap kanan. */
  kenari: [
    "................",
    "........kkkk....",
    ".......kyyyyk...",
    "......kyyykyk...",
    ".....kyyyyyyyoo.",
    ".....kyyyyyyyk..",
    "..kkkyyyyyyyk...",
    ".kYYYyyyyyyyyk..",
    "kYYYYYyyyyyyyk..",
    ".kYYYYYyyyyyk...",
    "..kkYYYYyyyk....",
    "....kkkkkkk.....",
    "......o..o......",
    ".....oo.oo......",
    "................",
    "................",
  ],
  cursor: [
    "k...........",
    "kk..........",
    "kwk.........",
    "kwwk........",
    "kwwwk.......",
    "kwwwwk......",
    "kwwwwwk.....",
    "kwwwwwwk....",
    "kwwwwwwwk...",
    "kwwwwwwwwk..",
    "kwwwwwwwwwk.",
    "kwwwwwwkkkkk",
    "kwwwkwwk....",
    "kwwkkwwk....",
    "kwk..kwwk...",
    "kk...kwwk...",
    "k.....kwwk..",
    "......kwwk..",
    ".......kk...",
  ],
  busy: [
    "kkkkkkkkkkk",
    "kwwwwwwwwwk",
    ".kyyyyyyyk.",
    ".kwyyyyywk.",
    "..kwyyywk..",
    "...kwywk...",
    "....kyk....",
    "....kwk....",
    "...kwwwk...",
    "..kwwywwk..",
    ".kwwyyywwk.",
    ".kwyyyyywk.",
    "kwwwwwwwwwk",
    "kkkkkkkkkkk",
  ],
} as const;

export type IconName = keyof typeof ICON;
