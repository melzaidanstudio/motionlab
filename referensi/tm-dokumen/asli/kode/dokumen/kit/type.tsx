/**
 * Tulisan di atas dokumen.
 *
 * <Typed>  ketikan mesin tik, huruf demi huruf (monospace Courier Prime, lebar huruf = 0,6 x size).
 *          Tiap huruf sedikit beda tinta/posisi (hash), huruf yang baru diketik "menghentak" lebih gelap.
 *          Posisi kata bisa dihitung tepat: typedBox(...) -> kotak untuk stabilo/lingkaran.
 * <Hand>   tulisan tangan (Kalam) yang "ditulis" kiri ke kanan (clip melebar).
 */
import React from "react";
import { D, HAND, MONO, TYPE } from "./palette";
import { hash, hs } from "./util";

export type TypedProps = {
  f: number;
  x: number;
  y: number; // garis dasar baris pertama
  lines: string[];
  size?: number;
  lineH?: number; // x size
  start?: number; // frame mulai mengetik (negatif = sudah sebagian terketik di frame 0)
  cps?: number; // huruf per frame (mesin tik cepat 0.8-1.5)
  color?: string;
  bold?: boolean;
  caret?: boolean;
  seed?: number;
  anchor?: "start" | "middle";
};

/** Jumlah huruf (tanpa spasi akhir baris) seluruh baris = durasi ketik / cps. */
export const typedLen = (lines: string[]) => lines.reduce((a, l) => a + l.length, 0);
export const typedEnd = (lines: string[], start: number, cps: number) => start + typedLen(lines) / cps;

/** Kotak (x, y atas, w, h) untuk huruf ke-c0..c1 (c1 eksklusif) di baris `row`. Pakai untuk Highlight/Circle. */
export const typedBox = (o: { x: number; y: number; size: number; lineH?: number; lineLen?: number; anchor?: "start" | "middle" }, row: number, c0: number, c1: number) => {
  const lh = (o.lineH ?? 1.5) * o.size;
  const cw = o.size * MONO;
  const x0 = o.anchor === "middle" ? o.x - ((o.lineLen ?? 0) * cw) / 2 : o.x;
  return { x: x0 + c0 * cw, y: o.y + row * lh - o.size * 0.82, w: (c1 - c0) * cw, h: o.size * 1.08 };
};

export const Typed: React.FC<TypedProps> = ({ f, x, y, lines, size = 34, lineH = 1.5, start = 0, cps = 1, color = D.ink, bold = false, caret = true, seed = 1, anchor = "start" }) => {
  const shown = Math.floor((f - start) * cps);
  const cw = size * MONO;
  let k = 0;
  let caretPos: { x: number; y: number } | null = null;
  const out: React.ReactNode[] = [];
  lines.forEach((line, r) => {
    const x0 = anchor === "middle" ? x - (line.length * cw) / 2 : x;
    for (let c = 0; c < line.length; c++, k++) {
      const ch = line[c];
      if (k >= shown) {
        if (!caretPos) caretPos = { x: x0 + c * cw, y: y + r * lineH * size };
        continue;
      }
      if (ch === " ") continue;
      const age = shown - k; // 0 = baru diketik
      const strike = age < 2 ? 1 : 0;
      const n = seed * 1000 + k;
      out.push(
        <text
          key={k}
          x={x0 + c * cw + hs(n) * 0.9}
          y={y + r * lineH * size + hs(n + 0.5) * 1.3 + strike * 1.5}
          fontFamily={TYPE}
          fontWeight={bold ? 700 : 400}
          fontSize={size}
          fill={color}
          opacity={0.72 + hash(n + 0.3) * 0.28}
          transform={`rotate(${(hs(n + 0.7) * 1.2).toFixed(2)} ${x0 + c * cw + cw / 2} ${y + r * lineH * size})`}
        >
          {ch}
        </text>,
      );
    }
  });
  if (!caretPos && shown < typedLen(lines)) caretPos = { x, y };
  const blink = Math.floor(f / 7) % 2 === 0;
  return (
    <g filter="url(#ink)">
      {out}
      {caret && caretPos && f >= start - 10 && blink ? (
        <rect x={(caretPos as { x: number; y: number }).x} y={(caretPos as { x: number; y: number }).y + size * 0.12} width={cw * 0.9} height={size * 0.09} fill={color} opacity={0.8} />
      ) : null}
    </g>
  );
};

/** Tulisan tangan yang ditulis kiri ke kanan. p 0..1 (pakai draw(f, a, b)). id unik (clipPath). */
export const Hand: React.FC<{
  id: string;
  x: number;
  y: number;
  text: string;
  p: number;
  size?: number;
  color?: string;
  rot?: number;
  bold?: boolean;
  anchor?: "start" | "middle";
  width?: number; // perkiraan lebar teks (default 0,5 x size x huruf)
}> = ({ id, x, y, text, p, size = 40, color = D.inkBlue, rot = 0, bold = true, anchor = "start", width }) => {
  const wEst = width ?? text.length * size * 0.5;
  const x0 = anchor === "middle" ? -wEst / 2 : 0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <clipPath id={id}>
        <rect x={x0 - 10} y={-size * 1.3} width={(wEst + 30) * p} height={size * 2} />
      </clipPath>
      <g clipPath={`url(#${id})`} filter="url(#ink)">
        <text x={0} y={0} textAnchor={anchor} fontFamily={HAND} fontWeight={bold ? 700 : 400} fontSize={size} fill={color}>
          {text}
        </text>
      </g>
    </g>
  );
};
