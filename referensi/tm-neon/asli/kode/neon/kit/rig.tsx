import React from "react";
import { Glow, Limb } from "./glow";

/**
 * Rangka tokoh neon: titik, IK dua tulang (bahu-siku-tangan, pinggul-lutut-kaki), dan tangan berjari.
 * Semua dalam satuan lokal tokoh (kaki di y 0, tinggi ~1000).
 */

export type Pt = readonly [number, number];

export const rotP = (p: Pt, c: Pt, deg: number): Pt => {
  const a = (deg * Math.PI) / 180;
  const dx = p[0] - c[0];
  const dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)];
};

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const lerpP = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
export const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];

/**
 * IK dua tulang. Mengembalikan [siku, ujung]. `out` = arah tekuk: +1 siku ke kanan layar, -1 ke kiri.
 * Kalau target terlalu jauh, ujung berhenti di jangkauan maksimum (cek pose supaya tangan tetap sampai).
 */
export const ik = (root: Pt, target: Pt, l1: number, l2: number, out: 1 | -1, down = 0.35): [Pt, Pt] => {
  const dx = target[0] - root[0];
  const dy = target[1] - root[1];
  const dRaw = Math.hypot(dx, dy);
  const d = Math.min(l1 + l2 - 0.5, Math.max(Math.abs(l1 - l2) + 1, dRaw));
  const a = Math.atan2(dy, dx);
  const cosA = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
  const al = Math.acos(Math.max(-1, Math.min(1, cosA)));
  const c1: Pt = [root[0] + l1 * Math.cos(a + al), root[1] + l1 * Math.sin(a + al)];
  const c2: Pt = [root[0] + l1 * Math.cos(a - al), root[1] + l1 * Math.sin(a - al)];
  // pilih siku yang ke arah `out`, sedikit condong ke bawah (lengan wajar)
  const score = (c: Pt) => c[0] * out + c[1] * down;
  const elbow = score(c1) >= score(c2) ? c1 : c2;
  const end: Pt = [root[0] + (dx / (dRaw || 1)) * d, root[1] + (dy / (dRaw || 1)) * d];
  return [elbow, end];
};

/** Ruas tangan/kaki: guratan isian gelap di atas guratan neon, meruncing dari pangkal ke ujung. */
export const Segmen: React.FC<{ a: Pt; b: Pt; w0: number; w1: number; color: string; fill: string; edge?: number }> = ({
  a,
  b,
  w0,
  w1,
  color,
  fill,
  edge = 7,
}) => {
  // ruas meruncing = poligon dengan ujung bulat
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L;
  const ny = dx / L;
  const circ = (c: Pt, r: number) => `M${c[0] - r} ${c[1]}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const poly = (e: number) => {
    const r0 = w0 / 2 + e;
    const r1 = w1 / 2 + e;
    return [`M${a[0] + nx * r0} ${a[1] + ny * r0}L${b[0] + nx * r1} ${b[1] + ny * r1}L${b[0] - nx * r1} ${b[1] - ny * r1}L${a[0] - nx * r0} ${a[1] - ny * r0}Z`, circ(a, r0), circ(b, r1)];
  };
  return (
    <g>
      <Glow size="s">
        {poly(edge / 2).map((d, i) => <path key={i} d={d} fill={color} />)}
      </Glow>
      {poly(0).map((d, i) => <path key={i} d={d} fill={fill} />)}
    </g>
  );
};

export type ModeTangan = "buka" | "pegang" | "genggam" | "telapak";

const SKIN = "#b26d9e";
const SKIN_HI = "#d48ab8";
const SKIN_DK = "#3a1438";

/**
 * Tangan berjari. (x,y) = pergelangan, `a` = arah jari (derajat, 0 = ke kanan layar, 90 = ke bawah),
 * `sisi` = +1 tangan yang ibu jarinya di sisi "kiri" arah jari (tangan kanan tokoh tampak depan), -1 cermin.
 * Mode:
 *  - buka: lima jari renggang (menunjuk, menahan, mengangkat bahu)
 *  - telapak: telapak menghadap kamera, jari rapat ke atas (kaget, menolak)
 *  - pegang: empat jari rapat sedikit melengkung (memegang tepi benda; gambar SESUDAH benda)
 *  - genggam: kepalan (setang, gagang payung)
 */
export const Tangan: React.FC<{ x: number; y: number; a: number; sisi?: 1 | -1; mode?: ModeTangan; color: string; s?: number; skin?: string }> = ({
  x,
  y,
  a,
  sisi = 1,
  mode = "pegang",
  color,
  s = 1,
  skin = SKIN,
}) => {
  type F = { ang: number; len: number; w: number; base: Pt; curl?: number };
  const fingers: F[] = [];
  let palm: { rx: number; ry: number; cx: number } = { rx: 26, ry: 23, cx: 20 };
  let thumb: F | null = null;
  if (mode === "buka") {
    [-27, -9, 9, 25].forEach((d, i) => fingers.push({ ang: d, len: [32, 38, 36, 28][i], w: 12, base: [36, d * 0.55] }));
    thumb = { ang: -72 * sisi, len: 28, w: 14, base: [16, -18 * sisi] };
  } else if (mode === "telapak") {
    palm = { rx: 28, ry: 27, cx: 24 };
    [-21, -7, 7, 20].forEach((d, i) => fingers.push({ ang: d * 0.6, len: [30, 36, 34, 27][i], w: 12.5, base: [44, d * 0.95] }));
    thumb = { ang: -58 * sisi, len: 27, w: 14, base: [18, -22 * sisi] };
  } else if (mode === "pegang") {
    [-15, -5, 5, 15].forEach((d, i) => fingers.push({ ang: d * 0.35 + 10 * sisi, len: [30, 34, 32, 26][i], w: 12.5, base: [34, d * 1.05], curl: 0.35 }));
    // ibu jari di balik benda (tidak digambar); hanya pangkalnya yang mengintip
    thumb = { ang: -30 * sisi, len: 10, w: 14, base: [14, -22 * sisi] };
  } else {
    palm = { rx: 27, ry: 25, cx: 22 };
    [-15, -5, 5, 15].forEach((d) => fingers.push({ ang: 100 * sisi, len: 16, w: 13, base: [40, d * 1.15] }));
    thumb = { ang: 70 * sisi, len: 22, w: 14, base: [26, -20 * sisi] };
  }
  const fingerD = (fg: F) => {
    const r = (fg.ang * Math.PI) / 180;
    const ex = fg.base[0] + Math.cos(r) * fg.len;
    const ey = fg.base[1] + Math.sin(r) * fg.len;
    if (!fg.curl) return `M${fg.base[0]} ${fg.base[1]}L${ex} ${ey}`;
    const mx = fg.base[0] + Math.cos(r) * fg.len * 0.6;
    const my = fg.base[1] + Math.sin(r) * fg.len * 0.6;
    const cr = r + fg.curl * sisi;
    return `M${fg.base[0]} ${fg.base[1]}L${mx} ${my}L${mx + Math.cos(cr) * fg.len * 0.45} ${my + Math.sin(cr) * fg.len * 0.45}`;
  };
  const all = thumb ? [...fingers, thumb] : fingers;
  const palmD = `M${palm.cx - palm.rx} 0A${palm.rx} ${palm.ry} 0 1 0 ${palm.cx + palm.rx} 0A${palm.rx} ${palm.ry} 0 1 0 ${palm.cx - palm.rx} 0Z`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
      {/* tepi neon menyatu di belakang seluruh tangan */}
      <Glow size="s">
        <path d={palmD} fill={color} stroke={color} strokeWidth={8} />
        {all.map((fg, i) => (
          <path key={i} d={fingerD(fg)} stroke={color} strokeWidth={fg.w + 8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        ))}
        <path d="M-6 0H14" stroke={color} strokeWidth={30} strokeLinecap="round" />
      </Glow>
      <path d="M-8 0H16" stroke={skin} strokeWidth={24} strokeLinecap="round" />
      <path d={palmD} fill={skin} />
      {/* jari satu per satu: garis gelap tipis memisahkan jari yang bersebelahan */}
      {all.map((fg, i) => (
        <g key={i}>
          <path d={fingerD(fg)} stroke={SKIN_DK} strokeWidth={fg.w + 3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d={fingerD(fg)} stroke={i === all.length - 1 ? SKIN_HI : skin} strokeWidth={fg.w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      ))}
      {mode === "genggam" ? <path d={`M38 -20Q46 0 38 20`} stroke={SKIN_DK} strokeWidth={3} fill="none" /> : null}
    </g>
  );
};

/** Kaki celana dua ruas + sepatu. */
export const Kaki: React.FC<{ hip: Pt; foot: Pt; out: 1 | -1; color: string; edgeColor: string; fill?: string; l1?: number; l2?: number }> = ({
  hip,
  foot,
  out,
  color,
  edgeColor,
  fill = "#120c2c",
  l1 = 228,
  l2 = 220,
}) => {
  const [knee, end] = ik(hip, [foot[0], foot[1] - 20], l1, l2, out, -0.2);
  return (
    <g>
      <Segmen a={hip} b={knee} w0={88} w1={70} color={edgeColor} fill={fill} />
      <Segmen a={knee} b={end} w0={70} w1={58} color={edgeColor} fill={fill} />
      <path d={`M${end[0] - 54} ${end[1] + 6}Q${end[0] + out * 8} ${end[1] - 30} ${end[0] + 54} ${end[1] + 6}Q${end[0]} ${end[1] + 26} ${end[0] - 54} ${end[1] + 6}Z`} fill="#0b0820" />
      <Glow size="s">
        <path
          d={`M${end[0] - 54} ${end[1] + 6}Q${end[0] + out * 8} ${end[1] - 30} ${end[0] + 54} ${end[1] + 6}Q${end[0]} ${end[1] + 26} ${end[0] - 54} ${end[1] + 6}Z`}
          fill="none"
          stroke={color}
          strokeWidth={4}
        />
      </Glow>
    </g>
  );
};

export { Limb };
