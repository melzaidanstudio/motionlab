import React from "react";
import { interpolateColors } from "remotion";
import { lerp } from "./motion";

/** Campur dua warna (t 0..1). Untuk cahaya kusam -> hangat. */
export const mix = (a: string, b: string, t: number) => interpolateColors(Math.max(0, Math.min(1, t)), [0, 1], [a, b]);

export type Pt = [number, number];

/** Campur dua daftar titik dengan jumlah sama (bentuk selimut kusut -> rapi). */
export const morphPts = (a: Pt[], b: Pt[], t: number): Pt[] => a.map((p, i) => [lerp(p[0], b[i][0], t), lerp(p[1], b[i][1], t)]);

/** Path tertutup yang halus (Catmull-Rom -> Bezier) dari titik-titik. Bentuk kain, noda, lumpur. */
export const smoothClosed = (pts: Pt[], k = 1): string => {
  const n = pts.length;
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1x = p1[0] + ((p2[0] - p0[0]) / 6) * k;
    const c1y = p1[1] + ((p2[1] - p0[1]) / 6) * k;
    const c2x = p2[0] - ((p3[0] - p1[0]) / 6) * k;
    const c2y = p2[1] - ((p3[1] - p1[1]) / 6) * k;
    d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + "Z";
};

/** Gumpalan tak beraturan (noda, lumpur) di sekitar (cx, cy), jari-jari r, dari seed. */
export const blobPts = (cx: number, cy: number, r: number, n: number, seedFn: (i: number) => number, squash = 1): Pt[] =>
  new Array(n).fill(0).map((_, i) => {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (0.7 + seedFn(i) * 0.55);
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * squash];
  });

/**
 * Id unik per komponen untuk gradien/filter/clip SVG. WAJIB dipakai di adegan: lapisan
 * SEBELUM dan SESUDAH tampil bersamaan, dan id kembar membuat gradien salah ambil.
 */
export const useUid = (prefix: string) => prefix + React.useId().replace(/[^a-zA-Z0-9]/g, "");
