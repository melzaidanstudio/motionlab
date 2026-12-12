// Alat gambar teknik: garis yang tergambar sendiri, arsiran, huruf teknik, ukuran, callout, garis sumbu.
// Semua menerima `t` (0..1) = seberapa jauh sudah tergambar. Hitung `t` dari frame dengan ramp().
import React, { useId } from "react";
import { C, COND, MONO } from "./palette";
import { Pt } from "./geom";

const safeId = (s: string) => "bp" + s.replace(/[^a-zA-Z0-9_-]/g, "");
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

type LineProps = {
  d: string;
  t?: number;
  w?: number;
  c?: string;
  op?: number;
  fill?: string;
  glow?: boolean;
  /** Pola putus-putus (garis tersembunyi). Garis putus-putus muncul memudar, bukan tergambar. */
  dash?: string;
};

/** Garis tinta yang tergambar dari awal ke akhir path, dengan pendar tipis seperti cetak biru. */
export const Line: React.FC<LineProps> = ({ d, t = 1, w = 3, c = C.line, op = 1, fill, glow = true, dash }) => {
  if (t <= 0.001) return null;
  const full = t >= 0.999;
  const draw = dash
    ? { strokeDasharray: dash }
    : full
      ? {}
      : { pathLength: 1, strokeDasharray: "1 2", strokeDashoffset: 1 - t };
  const o = dash ? op * clamp01(t * 1.5) : op;
  return (
    <g opacity={o}>
      {fill ? <path d={d} fill={fill} opacity={clamp01((t - 0.5) / 0.5)} /> : null}
      {glow ? (
        <path d={d} fill="none" stroke={c} strokeWidth={w * 3.4} opacity={0.11} strokeLinecap="round" strokeLinejoin="round" {...draw} />
      ) : null}
      <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" {...draw} />
    </g>
  );
};

/** Pola arsir. Pasang sekali per <svg> (Sheet sudah memasangnya). */
export const HatchDefs: React.FC = () => (
  <defs>
    {[
      ["a", 45, 16],
      ["b", -45, 16],
      ["c", 45, 9],
      ["d", -45, 10],
    ].map(([k, ang, gap]) => (
      <pattern key={k as string} id={`bp-hatch-${k}`} patternUnits="userSpaceOnUse" width={gap as number} height={gap as number} patternTransform={`rotate(${ang})`}>
        <line x1={0} y1={0} x2={0} y2={gap as number} stroke={C.line} strokeWidth={1.6} opacity={0.62} />
      </pattern>
    ))}
  </defs>
);

/**
 * Arsiran potongan. `outer` = bidang padat, `holes` = lubang (boleh tumpang tindih).
 * Muncul dengan sapuan dari kiri ke kanan di dalam `box` [x, y, w, h].
 * Bagian yang bersebelahan diberi arah arsir berbeda (a vs b), sesuai aturan gambar teknik.
 */
export const Hatch: React.FC<{ outer: string; holes?: string[]; t?: number; pat?: "a" | "b" | "c" | "d"; box: [number, number, number, number]; op?: number }> = ({
  outer,
  holes = [],
  t = 1,
  pat = "a",
  box,
  op = 1,
}) => {
  const id = safeId(useId());
  if (t <= 0.001) return null;
  const [x, y, w, h] = box;
  const edge = x + w * clamp01(t);
  return (
    <g opacity={op}>
      <mask id={id} maskUnits="userSpaceOnUse" x={x - 20} y={y - 20} width={w + 40} height={h + 40}>
        <path d={outer} fill="white" />
        {holes.map((d, i) => (
          <path key={i} d={d} fill="black" />
        ))}
        {t < 0.999 ? <rect x={edge} y={y - 20} width={w + 40} height={h + 40} fill="black" /> : null}
      </mask>
      <rect x={x} y={y} width={w} height={h} fill={`url(#bp-hatch-${pat})`} mask={`url(#${id})`} />
    </g>
  );
};

type Seg = { s: string; c: string };
/** "[c:teks]" = cyan, "[r:teks]" = merah pensil. */
export const parseRich = (text: string, base: string): Seg[] => {
  const out: Seg[] = [];
  const re = /\[(c|r):([^\]]*)\]/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ s: text.slice(last, m.index), c: base });
    out.push({ s: m[2], c: m[1] === "c" ? C.cyan : C.red });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ s: text.slice(last), c: base });
  return out;
};

type TxtProps = {
  x: number;
  y: number;
  text: string;
  size?: number;
  /** 0..1: huruf muncul satu per satu seperti diketik/ditulis. */
  t?: number;
  anchor?: "start" | "middle" | "end";
  font?: "mono" | "cond";
  c?: string;
  weight?: number;
  ls?: number;
  /** Kotak latar warna kertas supaya label terbaca di atas arsiran. */
  chip?: boolean;
  op?: number;
};

/** Huruf teknik. Mono = label/angka gambar, cond = judul tebal. */
export const Txt: React.FC<TxtProps> = ({ x, y, text, size = 28, t = 1, anchor = "start", font = "mono", c = C.line, weight = 500, ls = 0.06, chip, op = 1 }) => {
  if (t <= 0.001) return null;
  const segs = parseRich(text, c);
  const total = segs.reduce((a, s) => a + s.s.length, 0);
  let left = Math.round(total * clamp01(t));
  const shown = segs.map((s) => {
    const k = Math.max(0, Math.min(s.s.length, left));
    left -= k;
    return { ...s, s: s.s.slice(0, k) };
  });
  const fam = font === "mono" ? MONO : COND;
  const cw = font === "mono" ? 0.6 + ls : 0.46 + ls;
  const wFull = total * size * cw;
  const wShown = Math.round(total * clamp01(t)) * size * cw;
  const x0 = anchor === "start" ? x : anchor === "middle" ? x - wFull / 2 : x - wFull;
  return (
    <g opacity={op}>
      {chip ? <rect x={x0 - size * 0.35} y={y - size * 0.92} width={(anchor === "start" ? wShown : wFull) + size * 0.7} height={size * 1.3} fill={C.chip} rx={3} /> : null}
      <text x={x} y={y} fontFamily={fam} fontSize={size} fontWeight={weight} textAnchor={anchor} letterSpacing={`${ls}em`} fill={c}>
        {shown.map((s, i) => (
          <tspan key={i} fill={s.c}>
            {s.s}
          </tspan>
        ))}
      </text>
    </g>
  );
};

const arrowHead = (tip: Pt, dir: Pt, len = 20, half = 6.5) => {
  const [ux, uy] = dir;
  const bx = tip[0] - ux * len;
  const by = tip[1] - uy * len;
  return `M${tip[0]} ${tip[1]}L${bx - uy * half} ${by + ux * half}L${bx + uy * half} ${by - ux * half}Z`;
};

/** Garis ukuran: dua garis bantu, garis ukur berpanah dua, angka di tengah. off = jarak dari benda (tanda = sisi). */
export const Dim: React.FC<{ p1: Pt; p2: Pt; off: number; label: string; t?: number; size?: number; c?: string; w?: number }> = ({
  p1,
  p2,
  off,
  label,
  t = 1,
  size = 30,
  c = C.line,
  w = 2,
}) => {
  if (t <= 0.001) return null;
  const dx = p2[0] - p1[0];
  const dy = p2[1] - p1[1];
  const L = Math.hypot(dx, dy) || 1;
  const u: Pt = [dx / L, dy / L];
  const n: Pt = [-u[1], u[0]];
  const a: Pt = [p1[0] + n[0] * off, p1[1] + n[1] * off];
  const b: Pt = [p2[0] + n[0] * off, p2[1] + n[1] * off];
  const sg = Math.sign(off) || 1;
  const ext = (p: Pt) => `M${p[0] + n[0] * 8 * sg} ${p[1] + n[1] * 8 * sg}L${p[0] + n[0] * (off + 16 * sg)} ${p[1] + n[1] * (off + 16 * sg)}`;
  const mid: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const tl = clamp01((t - 0.55) / 0.45);
  const ta = clamp01((t - 0.3) / 0.4);
  return (
    <g>
      <Line d={ext(p1) + ext(p2)} t={clamp01(t * 2)} w={w * 0.75} c={c} op={0.8} glow={false} />
      <Line d={`M${mid[0]} ${mid[1]}L${a[0]} ${a[1]}M${mid[0]} ${mid[1]}L${b[0]} ${b[1]}`} t={ta} w={w} c={c} glow={false} />
      {ta > 0.98 ? <path d={arrowHead(a, [-u[0], -u[1]]) + arrowHead(b, u)} fill={c} /> : null}
      <Txt x={mid[0]} y={mid[1] + size * 0.35} text={label} size={size} anchor="middle" t={tl} chip c={c} weight={600} />
    </g>
  );
};

/** Callout: lingkaran bernomor, garis penunjuk ke titik sasaran, label di samping lingkaran. */
export const Callout: React.FC<{ n: string | number; at: Pt; bubble: Pt; label?: string; side?: "l" | "r" | "b"; t?: number; r?: number; c?: string; size?: number }> = ({
  n,
  at,
  bubble,
  label,
  side = "r",
  t = 1,
  r = 30,
  c = C.line,
  size = 30,
}) => {
  if (t <= 0.001) return null;
  const dx = at[0] - bubble[0];
  const dy = at[1] - bubble[1];
  const L = Math.hypot(dx, dy) || 1;
  const s: Pt = [bubble[0] + (dx / L) * r, bubble[1] + (dy / L) * r];
  const tc = clamp01(t / 0.4);
  const tl = clamp01((t - 0.3) / 0.4);
  const tt = clamp01((t - 0.55) / 0.45);
  const lx = side === "r" ? bubble[0] + r + 14 : side === "l" ? bubble[0] - r - 14 : bubble[0];
  const ly = side === "b" ? bubble[1] + r + size * 1.1 : bubble[1] + size * 0.35;
  return (
    <g>
      <Line d={`M${s[0]} ${s[1]}L${at[0]} ${at[1]}`} t={tl} w={2} c={c} glow={false} />
      {tl > 0.98 ? <circle cx={at[0]} cy={at[1]} r={6} fill={c} /> : null}
      <circle cx={bubble[0]} cy={bubble[1]} r={r} fill={C.chip} opacity={tc} />
      <Line d={`M${bubble[0] - r} ${bubble[1]}A${r} ${r} 0 1 1 ${bubble[0] + r} ${bubble[1]}A${r} ${r} 0 1 1 ${bubble[0] - r} ${bubble[1]}`} t={tc} w={2.6} c={c} />
      <Txt x={bubble[0]} y={bubble[1] + r * 0.36} text={String(n)} size={r} anchor="middle" t={tc > 0.9 ? 1 : 0} c={c} weight={600} ls={0} />
      {label ? <Txt x={lx} y={ly} text={label} size={size} anchor={side === "r" ? "start" : side === "l" ? "end" : "middle"} t={tt} c={c} weight={600} chip /> : null}
    </g>
  );
};

/** Garis lurus putus-putus yang memanjang: sumbu (titik-strip) atau tersembunyi (putus-putus). */
export const CLine: React.FC<{ a: Pt; b: Pt; t?: number; kind?: "center" | "hidden" | "cut"; c?: string; w?: number; op?: number }> = ({
  a,
  b,
  t = 1,
  kind = "center",
  c = C.faint,
  w = 1.8,
  op = 0.7,
}) => {
  if (t <= 0.001) return null;
  const e: Pt = [a[0] + (b[0] - a[0]) * clamp01(t), a[1] + (b[1] - a[1]) * clamp01(t)];
  const dash = kind === "center" ? "38 9 7 9" : kind === "cut" ? "60 10 10 10" : "14 9";
  return <path d={`M${a[0]} ${a[1]}L${e[0]} ${e[1]}`} stroke={c} strokeWidth={w} strokeDasharray={dash} fill="none" opacity={op} />;
};

/**
 * Garis konstruksi: garis bantu tipis selebar kotak yang digaris lebih dulu, sebelum garis tepi tebal.
 * h = daftar y garis mendatar, v = daftar x garis tegak, box = [x0, y0, x1, y1].
 */
export const Guides: React.FC<{ h?: number[]; v?: number[]; box: [number, number, number, number]; t?: number; op?: number; c?: string }> = ({
  h = [],
  v = [],
  box,
  t = 1,
  op = 0.26,
  c = C.faint,
}) => {
  if (t <= 0.001) return null;
  const [x0, y0, x1, y1] = box;
  const d = [...h.map((y) => `M${x0} ${y}H${x1}`), ...v.map((x) => `M${x} ${y0}V${y1}`)].join("");
  return <Line d={d} t={t} w={1.3} c={c} op={op} glow={false} />;
};

/** Panah gerak lurus/berbelok melalui titik-titik, kepala panah di ujung. */
export const Arrow: React.FC<{ pts: Pt[]; t?: number; c?: string; w?: number }> = ({ pts, t = 1, c = C.line, w = 3 }) => {
  if (t <= 0.001) return null;
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join("");
  const a = pts[pts.length - 2];
  const b = pts[pts.length - 1];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return (
    <g>
      <Line d={d} t={t} w={w} c={c} />
      {t > 0.97 ? <path d={arrowHead(b, [(b[0] - a[0]) / L, (b[1] - a[1]) / L], 24, 9)} fill={c} /> : null}
    </g>
  );
};

/** Panah melengkung (busur) dari sudut a0 ke a1 derajat, kepala di a1. */
export const ArcArrow: React.FC<{ cx: number; cy: number; r: number; a0: number; a1: number; t?: number; c?: string; w?: number }> = ({ cx, cy, r, a0, a1, t = 1, c = C.line, w = 3 }) => {
  if (t <= 0.001) return null;
  const end = a0 + (a1 - a0) * clamp01(t);
  const rad = (a: number) => (a * Math.PI) / 180;
  const pts: Pt[] = [];
  for (let i = 0; i <= 24; i++) {
    const a = a0 + ((end - a0) * i) / 24;
    pts.push([cx + Math.cos(rad(a)) * r, cy + Math.sin(rad(a)) * r]);
  }
  const tip = pts[pts.length - 1];
  const sg = Math.sign(a1 - a0);
  const dir: Pt = [-Math.sin(rad(end)) * sg, Math.cos(rad(end)) * sg];
  return (
    <g>
      <Line d={pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("")} t={1} w={w} c={c} />
      {t > 0.3 ? <path d={arrowHead(tip, dir, 24, 9)} fill={c} /> : null}
    </g>
  );
};

/** Kotak judul gambar di pojok lembar. Baris [label, isi]. */
export const TitleBlock: React.FC<{ x: number; y: number; w: number; rowH?: number; title: string; rows: [string, string][]; t?: number }> = ({
  x,
  y,
  w,
  rowH = 64,
  title,
  rows,
  t = 1,
}) => {
  if (t <= 0.001) return null;
  const h = rowH * (rows.length + 1.4);
  const split = x + w * 0.32;
  const parts: string[] = [`M${x} ${y}h${w}v${h}h${-w}Z`];
  const y1 = y + rowH * 1.4;
  parts.push(`M${x} ${y1}H${x + w}`);
  rows.forEach((_, i) => {
    if (i) parts.push(`M${x} ${y1 + rowH * i}H${x + w}`);
  });
  parts.push(`M${split} ${y1}V${y + h}`);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={C.chip} opacity={0.6 * t} />
      <Line d={parts.join("")} t={clamp01(t * 1.6)} w={2.6} />
      <Txt x={x + 24} y={y + rowH * 0.95} text={title} size={rowH * 0.62} font="cond" weight={700} t={clamp01(t * 2 - 0.6)} ls={0.04} />
      {rows.map(([k, v], i) => (
        <g key={k}>
          <Txt x={x + 20} y={y1 + rowH * i + rowH * 0.64} text={k} size={rowH * 0.36} c={C.faint} t={clamp01(t * 2 - 0.8)} />
          <Txt x={split + 20} y={y1 + rowH * i + rowH * 0.66} text={v} size={rowH * 0.42} weight={600} t={clamp01(t * 2 - 0.9)} />
        </g>
      ))}
    </g>
  );
};

/** Cap pensil merah (mis. DISETUJUI), muncul dengan sedikit hentakan. */
export const Stamp: React.FC<{ x: number; y: number; text: string; t: number; rot?: number; size?: number }> = ({ x, y, text, t, rot = -8, size = 54 }) => {
  if (t <= 0.001) return null;
  const k = 1 + (1 - clamp01(t)) * 0.35;
  const wBox = text.length * size * 0.62 + size;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`} opacity={clamp01(t * 2) * 0.92}>
      <rect x={-wBox / 2} y={-size * 0.95} width={wBox} height={size * 1.55} rx={10} fill="none" stroke={C.red} strokeWidth={5} />
      <rect x={-wBox / 2 + 9} y={-size * 0.95 + 9} width={wBox - 18} height={size * 1.55 - 18} rx={6} fill="none" stroke={C.red} strokeWidth={2} />
      <text x={0} y={size * 0.28} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={size} letterSpacing="0.12em" fill={C.red}>
        {text}
      </text>
    </g>
  );
};
