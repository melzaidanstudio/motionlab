import React from "react";
import { random } from "remotion";
import { beadD, beads, bez, Pt } from "./geom";
import { KREM, SOGA } from "./palette";

/**
 * Latar: kain soga lebar tempat semuanya terjadi. Bidang cokelat soga dengan sulur samar
 * (garis malam yang sudah dilorod), dan pinggiran atas-bawah berisi pita lengkung miring.
 * Statis (dihitung sekali), supaya tidak berkedip.
 */
const caches = new Map<string, { sulur: string; dots: string; band: string }>();

const build = (W: number, H: number) => {
  const hit = caches.get(W + "x" + H);
  if (hit) return hit;
  let sulur = "";
  let dots = "";
  // sulur: batang melengkung dengan pilin dan daun
  for (let k = 0; k < 9; k++) {
    const sd = "sl" + k;
    const x0 = random(sd + "x") * W;
    const y0 = 260 + random(sd + "y") * (H - 520);
    const pts: Pt[] = [];
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      pts.push([x0 + (t - 0.5) * 520 + Math.sin(t * 7 + k) * 40, y0 + Math.sin(t * 5 + k * 2) * 70]);
    }
    sulur += beadD(beads(pts, 3, sd, 3.4));
    for (let j = 1; j < 6; j++) {
      const p = pts[j * 10];
      const side = j % 2 ? 1 : -1;
      const a = -0.6 * side;
      const c = Math.cos(a), s = Math.sin(a);
      const len = 52;
      const leaf = bez([p, [p[0] + 18 * c, p[1] - 40 * side], [p[0] + len * c, p[1] - 30 * side], [p[0] + len * c + 10, p[1] - 44 * side * Math.abs(s + 1)]], 10);
      const back = bez([leaf[leaf.length - 1], [p[0] + 50, p[1] - 6 * side], [p[0] + 24, p[1]], p], 10);
      sulur += beadD(beads([...leaf, ...back], 2.5, sd + "l" + j, 3.2));
      // pilin kecil
      const sp: Pt[] = [];
      for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        const r = 26 * (1 - t);
        sp.push([p[0] - 10 + Math.cos(t * 9) * r, p[1] + side * 34 + Math.sin(t * 9) * r]);
      }
      sulur += beadD(beads(sp, 2.2, sd + "s" + j, 3.2));
      dots += beadD([0, 1, 2].map((q) => ({ x: p[0] + 30 + q * 12, y: p[1] + side * 24, r: 3 })));
    }
  }
  // pinggiran: dua garis tepi + rantai lengkung miring
  let band = "";
  for (const [ya, yb] of [[70, 230], [H - 230, H - 70]]) {
    band += beadD(beads([[0, ya], [W, ya]], 4, "bt" + ya));
    band += beadD(beads([[0, yb], [W, yb]], 4, "bb" + ya));
    band += beadD(beads([[0, ya + 14], [W, ya + 14]], 2.2, "bt2" + ya));
    band += beadD(beads([[0, yb - 14], [W, yb - 14]], 2.2, "bb2" + ya));
    for (let x = -60; x < W + 60; x += 92) {
      const m = (ya + yb) / 2;
      band += beadD(beads(bez([[x - 30, yb - 30], [x + 60, yb - 40], [x - 50, ya + 40], [x + 40, ya + 30]], 20), 3.6, "bs" + x + ya));
      band += beadD([{ x: x + 46, y: m, r: 6 }, { x: x + 40, y: m - 30, r: 3.4 }, { x: x + 52, y: m + 30, r: 3.4 }]);
    }
  }
  const cached = { sulur, dots, band };
  caches.set(W + "x" + H, cached);
  return cached;
};

export const Backdrop: React.FC<{ w?: number; h?: number; idp: string }> = ({ w = 1080, h = 1920, idp }) => {
  const b = build(w, h);
  return (
    <g>
      <defs>
        <radialGradient id={idp + "bg"} cx="0.5" cy="0.45" r="0.75">
          <stop offset="0" stopColor={SOGA.mid} />
          <stop offset="0.7" stopColor={SOGA.deep} />
          <stop offset="1" stopColor={SOGA.night} />
        </radialGradient>
        <filter id={idp + "bm"} x={0} y={0} width={w} height={h} filterUnits="userSpaceOnUse">
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.011" numOctaves={3} seed={21} />
          <feColorMatrix type="matrix" values="0 0 0 0 0.16  0 0 0 0 0.07  0 0 0 0 0.02  0 0 0 -1.5 1.0" />
        </filter>
        <pattern id={idp + "bw"} width={6} height={6} patternUnits="userSpaceOnUse">
          <rect width={6} height={3} fill="#000" opacity={0.12} />
          <rect width={3} height={6} fill="#000" opacity={0.08} />
          <rect width={1} height={1} fill="#fff" opacity={0.06} />
        </pattern>
      </defs>
      <rect width={w} height={h} fill={`url(#${idp}bg)`} />
      <rect width={w} height={h} opacity={0.7} filter={`url(#${idp}bm)`} />
      <path d={b.sulur} fill={KREM} opacity={0.12} />
      <path d={b.dots} fill={KREM} opacity={0.14} />
      <path d={b.band} fill={KREM} opacity={0.55} />
      <rect width={w} height={h} fill={`url(#${idp}bw)`} />
    </g>
  );
};
