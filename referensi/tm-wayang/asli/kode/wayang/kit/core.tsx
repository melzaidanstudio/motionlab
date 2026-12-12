/**
 * Wayang Kelir: alat dasar. Semua tokoh dan properti dibangun dari "Part" (satu lembar kulit berukir):
 * siluet + lubang tatahan yang benar-benar tembus (mask), diwarnai sunggingan bertingkat di tepinya.
 */
import React, { createContext, useContext } from "react";

// ---------- id unik per lapisan (bayangan / warna / adegan) ----------
export const Pfx = createContext("x");
export const usePid = (name: string): string => `${useContext(Pfx)}-${name}`;

// ---------- matriks 2D kecil: dipakai untuk gambar DAN untuk menghitung titik sentuh ----------
export type Mat = [number, number, number, number, number, number];
export const I: Mat = [1, 0, 0, 1, 0, 0];
export const mul = (m: Mat, n: Mat): Mat => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];
export const chain = (...ms: Mat[]): Mat => ms.reduce((a, b) => mul(a, b), I);
export const T = (x: number, y: number): Mat => [1, 0, 0, 1, x, y];
export const R = (deg: number): Mat => {
  const r = (deg * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [c, s, -s, c, 0, 0];
};
export const S = (sx: number, sy = sx): Mat => [sx, 0, 0, sy, 0, 0];
export type Pt = { x: number; y: number };
export const ap = (m: Mat, x: number, y: number): Pt => ({ x: m[0] * x + m[2] * y + m[4], y: m[1] * x + m[3] * y + m[5] });
export const mstr = (m: Mat): string => `matrix(${m.map((v) => v.toFixed(4)).join(" ")})`;
export const rot = (p: Pt, deg: number): Pt => ap(R(deg), p.x, p.y);
export const deg = (rad: number): number => (rad * 180) / Math.PI;
export const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
export const mixPt = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

/** IK dua tulang. bend = +1 / -1 memilih sisi siku; tanpa bend dipilih siku paling bawah (menggantung). */
export const ik2 = (s: Pt, t: Pt, l1: number, l2: number, bend?: 1 | -1): { upper: number; fore: number; e: Pt; w: Pt } => {
  if (bend === undefined) {
    const a = ik2(s, t, l1, l2, 1);
    const b = ik2(s, t, l1, l2, -1);
    return a.e.y >= b.e.y ? a : b;
  }
  const dx = t.x - s.x;
  const dy = t.y - s.y;
  const d = clamp(Math.hypot(dx, dy), Math.abs(l1 - l2) + 1, l1 + l2 - 0.5);
  const a = Math.atan2(dy, dx);
  const cb = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
  const upper = a + bend * Math.acos(cb);
  const e = { x: s.x + l1 * Math.cos(upper), y: s.y + l1 * Math.sin(upper) };
  const w = { x: s.x + d * Math.cos(a), y: s.y + d * Math.sin(a) };
  const fore = Math.atan2(w.y - e.y, w.x - e.x);
  return { upper: deg(upper), fore: deg(fore), e, w };
};

// ---------- Part: satu lembar kulit berukir ----------
export type Perf = {
  d: string;
  /** dot = deret lubang bulat, slit = sayatan pendek, line = sayatan panjang utuh */
  k?: "dot" | "slit" | "line";
  w?: number;
  gap?: number;
  len?: number;
  tf?: string;
};

export const perfStroke = (p: Perf) => {
  const k = p.k ?? "dot";
  const w = p.w ?? 5;
  if (k === "dot") return { strokeWidth: w, strokeDasharray: `0 ${p.gap ?? w * 2.2}`, strokeLinecap: "round" as const };
  if (k === "slit") return { strokeWidth: w, strokeDasharray: `${p.len ?? w * 2.4} ${p.gap ?? w * 1.6}`, strokeLinecap: "round" as const };
  return { strokeWidth: w, strokeLinecap: "round" as const };
};

export type PartProps = {
  name: string;
  d: string;
  fill: string;
  /** pita sunggingan dari tepi ke dalam, contoh ["#f6d27a","#c97a2a","#7a2e12"] */
  bands?: string[];
  bandW?: number;
  outline?: string;
  /** gigi tepi: lubang setengah lingkaran di sepanjang tepi (ukiran bubukan) */
  scallop?: number;
  perfs?: Perf[];
  /** lubang bidang (path tertutup) */
  holes?: string;
  /** bidang renda: wilayah yang dilubangi rapat (pola titik tatahan) */
  lace?: { d: string; tf?: string; fine?: boolean };
  rule?: "nonzero" | "evenodd";
  transform?: string;
  opacity?: number;
  children?: React.ReactNode;
  /** lukisan di atas sunggingan (mata, garis wajah) */
  over?: React.ReactNode;
};

export const Part: React.FC<PartProps> = ({
  name,
  d,
  fill,
  bands = [],
  bandW = 4,
  outline = "#1c0f08",
  scallop = 0,
  perfs = [],
  holes,
  lace,
  rule = "nonzero",
  transform,
  opacity,
  children,
  over,
}) => {
  const id = usePid(name);
  return (
    <g transform={transform} opacity={opacity}>
      <mask id={id} maskUnits="userSpaceOnUse" x={-3000} y={-3000} width={6000} height={6000}>
        <path d={d} fill="#fff" fillRule={rule} />
        {scallop > 0 ? (
          <path d={d} fill="none" stroke="#000" strokeWidth={scallop} strokeDasharray={`0 ${scallop * 1.9}`} strokeLinecap="round" />
        ) : null}
        {perfs.map((p, i) => (
          <path key={i} d={p.d} transform={p.tf} fill="none" stroke="#000" {...perfStroke(p)} />
        ))}
        {holes ? <path d={holes} fill="#000" /> : null}
        {lace ? <path d={lace.d} transform={lace.tf} fill={lace.fine ? "url(#wy-lace-fine)" : "url(#wy-lace)"} /> : null}
      </mask>
      <g mask={`url(#${id})`}>
        <path d={d} fill={fill} fillRule={rule} />
        {children}
        {bands
          .map((c, i) => ({ c, w: (bands.length - i) * bandW * 2 }))
          .map((b, i) => (
            <path key={i} d={d} fill="none" stroke={b.c} strokeWidth={b.w} strokeLinejoin="round" />
          ))}
        <path d={d} fill="none" stroke={outline} strokeWidth={3.2} strokeLinejoin="round" />
        {over}
      </g>
    </g>
  );
};

/** Paku sendi (pen kuningan) */
export const Rivet: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 5 }) => (
  <g>
    <circle cx={x} cy={y} r={r + 1.6} fill="#2a160a" />
    <circle cx={x} cy={y} r={r} fill="url(#wy-brass)" />
    <circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.32} fill="#fff4c8" opacity={0.85} />
  </g>
);

/** Tuding / gapit: batang kendali tipis dari tanduk, menjulur ke bawah keluar layar. */
export const Rod: React.FC<{ a: Pt; b: Pt; w?: number; knot?: boolean }> = ({ a, b, w = 3.2, knot = true }) => {
  // tanduk: meruncing ke atas, jadi ujung di tangan paling tipis dan tidak menutupi aksi
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l = Math.hypot(dx, dy) || 1;
  const nx = -dy / l;
  const ny = dx / l;
  const wa = w * 0.32;
  const wb = w * 0.9;
  const d = `M${a.x + nx * wa},${a.y + ny * wa} L${b.x + nx * wb},${b.y + ny * wb} L${b.x - nx * wb},${b.y - ny * wb} L${a.x - nx * wa},${a.y - ny * wa} Z`;
  return (
    <g>
      <path d={d} fill="#1a0f08" />
      <line x1={a.x + dx * 0.04} y1={a.y + dy * 0.04} x2={b.x - nx * wb * 0.4} y2={b.y - ny * wb * 0.4} stroke="#9a6a34" strokeWidth={w * 0.22} strokeLinecap="round" opacity={0.6} />
      {knot ? <circle cx={a.x} cy={a.y} r={w * 0.8} fill="#1a0f08" /> : null}
    </g>
  );
};

/**
 * Jalur tuding: mulai dari sudut `lean` (derajat dari tegak lurus, + ke kanan), lalu didorong
 * menjauh dari lingkaran `avoid` (wajah, titik aksi). Dorongannya kontinu, jadi batang tidak meloncat.
 */
export const routeRod = (a: Pt, lean: number, avoid: { x: number; y: number; r: number }[] = [], len = 1700): Pt => {
  let ang = lean;
  for (let it = 0; it < 4; it++) {
    const r = (ang * Math.PI) / 180;
    const dir = { x: Math.sin(r), y: Math.cos(r) };
    let push = 0;
    for (const c of avoid) {
      const vx = c.x - a.x;
      const vy = c.y - a.y;
      const t = Math.max(0, vx * dir.x + vy * dir.y);
      const px = a.x + dir.x * t;
      const py = a.y + dir.y * t;
      const dist = Math.hypot(c.x - px, c.y - py);
      if (dist < c.r && t > 0) {
        const side = (c.x - px) * dir.y - (c.y - py) * dir.x >= 0 ? 1 : -1;
        // dorong menjauh: makin dekat ke pusat, makin besar
        push -= side * ((c.r - dist) / c.r) * (deg(Math.atan2(c.r, Math.max(t, 1))) * 0.9);
      }
    }
    ang = clamp(ang + push, -40, 40);
  }
  const r = (ang * Math.PI) / 180;
  return { x: a.x + Math.sin(r) * len, y: a.y + Math.cos(r) * len };
};

/** Gapit: batang utama berbelah yang menjepit badan, lebih tebal, ujung bawah meruncing. */
export const Gapit: React.FC<{ top: Pt; bottom: Pt; w?: number }> = ({ top, bottom, w = 9 }) => {
  const mx = (top.x + bottom.x) / 2 + 3;
  const my = (top.y + bottom.y) / 2;
  const d = `M${top.x},${top.y} Q${mx},${my} ${bottom.x},${bottom.y}`;
  return (
    <g>
      <path d={d} fill="none" stroke="#140a05" strokeWidth={w} strokeLinecap="round" />
      <path d={d} fill="none" stroke="#6b3f1c" strokeWidth={w * 0.3} strokeLinecap="round" transform={`translate(${-w * 0.2},0)`} opacity={0.8} />
      <path d={d} fill="none" stroke="#140a05" strokeWidth={1.2} strokeDasharray="2 22" />
    </g>
  );
};

// ---------- palet ----------
export const PAL = {
  ink: "#1c0f08",
  gold: "url(#wy-gold)",
  goldHex: "#d9a441",
  goldLight: "#f6d98a",
  cream: "#f3e3bd",
  maroon: "#8a2a1f",
  maroonDeep: "#5c1810",
  indigo: "#1f3f5c",
  indigoDeep: "#11263a",
  teal: "#2c6b6a",
  sogan: "#5e3417",
  wood: "#7a4a22",
  woodDeep: "#4a2a12",
  catOrange: "#d8742a",
  catLight: "#f2b25c",
  skin: "url(#wy-skin)",
};

/** Sunggingan bertingkat yang dipakai berulang */
export const BANDS = {
  gold: ["#fff0b8", "#e9b84f", "#a8681c"],
  red: ["#f6c46a", "#d8662c", "#8a2a1f"],
  indigo: ["#e8c46a", "#6fa3b8", "#2c587a"],
  wood: ["#f0c47a", "#b5743a", "#6a3c18"],
  green: ["#f2d27a", "#7fb08a", "#3a6a4a"],
  orange: ["#fff0b0", "#f6b452", "#d8742a"],
  cream: ["#e0a94a", "#f3d79a"],
};

/** Gradien dan pola bersama. Dipasang satu kali di <defs> Film. */
export const SharedDefs: React.FC = () => (
  <>
    <linearGradient id="wy-gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#fff2b8" />
      <stop offset="0.35" stopColor="#e8b648" />
      <stop offset="0.7" stopColor="#b7791f" />
      <stop offset="1" stopColor="#f2cf6a" />
    </linearGradient>
    <radialGradient id="wy-brass" cx="0.4" cy="0.35" r="0.7">
      <stop offset="0" stopColor="#fff2b8" />
      <stop offset="0.6" stopColor="#d49a32" />
      <stop offset="1" stopColor="#7a4a10" />
    </radialGradient>
    <linearGradient id="wy-skin" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#f6d48a" />
      <stop offset="0.55" stopColor="#dca24c" />
      <stop offset="1" stopColor="#b97a2c" />
    </linearGradient>
    <linearGradient id="wy-glass" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#fff8e6" stopOpacity="0.55" />
      <stop offset="0.3" stopColor="#ffffff" stopOpacity="0.18" />
      <stop offset="0.8" stopColor="#fff2d0" stopOpacity="0.3" />
      <stop offset="1" stopColor="#fff8e6" stopOpacity="0.6" />
    </linearGradient>
    <linearGradient id="wy-coffee" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#7a3f14" />
      <stop offset="1" stopColor="#2a1206" />
    </linearGradient>
    {/* batik parang: lereng diagonal */}
    <pattern id="wy-parang" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
      <rect width="34" height="34" fill="#5e3417" />
      <path d="M0,17 C6,7 11,7 17,17 C23,27 28,27 34,17" fill="none" stroke="#e9c27a" strokeWidth="4.5" />
      <path d="M0,4 L34,4" stroke="#2c1608" strokeWidth="3" />
      <circle cx="8.5" cy="27" r="1.8" fill="#e9c27a" />
      <circle cx="25.5" cy="8" r="1.8" fill="#e9c27a" />
    </pattern>
    {/* kawung kecil untuk kebaya */}
    <pattern id="wy-kawung" width="22" height="22" patternUnits="userSpaceOnUse">
      <rect width="22" height="22" fill="#8a2a1f" />
      <ellipse cx="11" cy="5" rx="3" ry="4.4" fill="#b8462a" />
      <ellipse cx="11" cy="17" rx="3" ry="4.4" fill="#b8462a" />
      <ellipse cx="5" cy="11" rx="4.4" ry="3" fill="#b8462a" />
      <ellipse cx="17" cy="11" rx="4.4" ry="3" fill="#b8462a" />
      <circle cx="11" cy="11" r="1.3" fill="#f3c46a" />
    </pattern>
    {/* tenunan kain kelir */}
    <pattern id="wy-weave" width="6" height="6" patternUnits="userSpaceOnUse">
      <rect width="6" height="6" fill="#000" fillOpacity="0" />
      <path d="M0,1.5 H6 M0,4.5 H6" stroke="#5a3a1a" strokeWidth="0.8" strokeOpacity="0.16" />
      <path d="M1.5,0 V6 M4.5,0 V6" stroke="#fff" strokeWidth="0.7" strokeOpacity="0.12" />
    </pattern>
    {/* pola renda tatahan untuk mask: putih = kulit, hitam = lubang */}
    {/* inten-intenan (belah ketupat) + bubukan (bulat) + sayatan bulan sabit */}
    <pattern id="wy-lace" width="24" height="20" patternUnits="userSpaceOnUse">
      <path d="M6,1.5 L9.5,5 L6,8.5 L2.5,5 Z" fill="#000" />
      <circle cx="18" cy="15" r="2.6" fill="#000" />
      <path d="M14,3 C16,6 20,6 22,3" fill="none" stroke="#000" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M2,14 C4,17 8,17 10,14" fill="none" stroke="#000" strokeWidth="1.6" strokeLinecap="round" />
    </pattern>
    <pattern id="wy-lace-fine" width="14" height="12" patternUnits="userSpaceOnUse">
      <path d="M3.5,1 L6,3.5 L3.5,6 L1,3.5 Z" fill="#000" />
      <circle cx="10.5" cy="9" r="1.7" fill="#000" />
    </pattern>
    <pattern id="wy-blirik" width="16" height="16" patternUnits="userSpaceOnUse">
      <rect width="16" height="16" fill="#2c6b5a" />
      <circle cx="4" cy="4" r="2.2" fill="#e8f0e0" opacity="0.8" />
      <circle cx="12" cy="11" r="1.6" fill="#e8f0e0" opacity="0.7" />
      <circle cx="9" cy="2" r="1" fill="#e8f0e0" opacity="0.6" />
    </pattern>
  </>
);
