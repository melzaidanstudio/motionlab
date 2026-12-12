/**
 * Garis bilangan yang bisa di-zoom tanpa batas dan bidang koordinat yang kisinya bisa berubah (matriks / lengkung).
 *
 *   // garis bilangan: rentang dunia lo..hi dipetakan ke x0..x1 layar. Animasikan lo/hi untuk zoom.
 *   <NumberLine y={1000} lo={0.9} hi={1.02} />
 *   const x = nlX(0.99, 0.9, 1.02);           // posisi layar bilangan 0,99
 *
 *   // bidang: titik asal O di layar, 1 satuan = unit px, matriks M = [a, b, c, d] (x' = a x + b y, y' = c x + d y)
 *   const map = planeMap({ x: 540, y: 1000 }, 90, [1, 0.6, 0, 1]);
 *   <Plane map={map} n={6} />  ...  <Stroke pts={fnPts(Math.sin, -6, 6, 200, map)} />
 */
import React from "react";
import { lerp } from "../../../core/ease";
import { clamp01, P } from "./geom";
import { C, MATH, hue } from "./palette";

export const NL_X0 = 70;
export const NL_X1 = 1010;
/** Bilangan v -> x layar untuk garis bilangan lo..hi. */
export const nlX = (v: number, lo: number, hi: number, x0 = NL_X0, x1 = NL_X1) => x0 + ((v - lo) / (hi - lo)) * (x1 - x0);

const fmtTick = (i: number, k: number): string => {
  // nilai = i * 10^k, ditulis dengan koma desimal; bilangan bulat tanpa koma
  if (k >= 0) return String(i * Math.pow(10, k));
  const dec = -k;
  const neg = i < 0;
  const s = String(Math.abs(i)).padStart(dec + 1, "0");
  let body = s.slice(0, s.length - dec) + "," + s.slice(s.length - dec);
  body = body.replace(/,?0+$/, (m) => (m.startsWith(",") ? "" : m.replace(/0+$/, "")));
  if (body.endsWith(",")) body = body.slice(0, -1);
  return (neg ? "−" : "") + body;
};

/**
 * Garis bilangan dengan tanda bertingkat: tanda tiap 10^k muncul halus saat jaraknya di layar cukup lebar,
 * label muncul saat jaraknya >= ~140 px. Jadi zoom 1000x tetap rapi tanpa mengatur apa pun.
 */
export const NumberLine: React.FC<{
  y: number;
  lo: number;
  hi: number;
  x0?: number;
  x1?: number;
  color?: string;
  labelSize?: number;
  opacity?: number;
  /** pecahan 0..1: garis tergambar dari kiri */
  p?: number;
  /** label tanda di bawah garis (false = tanpa angka) */
  labels?: boolean;
}> = ({ y, lo, hi, x0 = NL_X0, x1 = NL_X1, color = C.chalk, labelSize = 36, opacity = 1, p = 1, labels = true }) => {
  const pxPerUnit = (x1 - x0) / (hi - lo);
  const top = Math.floor(Math.log10(hi - lo)) + 1;
  const ticks: React.ReactNode[] = [];
  const col = hue(color);
  let labelled = false;
  const xEnd = lerp(x0 - 30, x1 + 30, clamp01(p));
  for (let k = top; k >= top - 4; k--) {
    const step = Math.pow(10, k);
    const px = step * pxPerUnit;
    const a = clamp01((px - 5) / 40);
    if (a <= 0) break;
    const h = 10 + 26 * clamp01((px - 20) / 300);
    // label butuh ruang selebar teksnya: (jumlah digit + koma) x ~0,55 ukuran huruf
    const need = (Math.max(1, -k) + 2.5) * labelSize * 0.55 + 24;
    const la = labelled ? 0 : clamp01((px - need) / 40);
    if (la >= 1) labelled = true;
    const i0 = Math.ceil(lo / step);
    const i1 = Math.floor(hi / step);
    if (i1 - i0 > 400) continue;
    for (let i = i0; i <= i1; i++) {
      if (k < top && i % 10 === 0) continue; // sudah digambar oleh tingkat di atasnya
      const x = x0 + (i * step - lo) * pxPerUnit;
      if (x > xEnd) continue;
      ticks.push(<line key={`t${k}_${i}`} x1={x} x2={x} y1={y - h} y2={y + h} stroke={col} strokeWidth={k === top ? 3 : 2} opacity={a * 0.9} />);
      if (labels && la > 0 && x > x0 - 10 && x < x1 + 10) {
        ticks.push(
          <text key={`l${k}_${i}`} x={x} y={y + h + labelSize * 1.15} textAnchor="middle" fontFamily={MATH} fontSize={labelSize} fill={C.chalkSoft} opacity={la}>
            {fmtTick(i, k)}
          </text>,
        );
      }
    }
  }
  return (
    <g opacity={opacity}>
      <line x1={x0 - 30} x2={xEnd} y1={y} y2={y} stroke={col} strokeWidth={3} strokeLinecap="round" />
      {ticks}
    </g>
  );
};

export type PlaneMap = (x: number, y: number) => P;
/** Peta bidang: koordinat matematika (y ke atas) -> layar, dengan matriks M dan lengkung warp opsional. */
export const planeMap =
  (O: P, unit: number, M: [number, number, number, number] = [1, 0, 0, 1], warp?: (x: number, y: number) => P): PlaneMap =>
  (x, y) => {
    const q = warp ? warp(x, y) : { x, y };
    const X = M[0] * q.x + M[1] * q.y;
    const Y = M[2] * q.x + M[3] * q.y;
    return { x: O.x + X * unit, y: O.y - Y * unit };
  };

/** Lerp dua matriks 2x2 (untuk animasi transformasi kisi). */
export const lerpM = (a: [number, number, number, number], b: [number, number, number, number], t: number): [number, number, number, number] =>
  [0, 1, 2, 3].map((i) => lerp(a[i], b[i], t)) as [number, number, number, number];

/**
 * Kisi bidang koordinat -n..n melalui map. Garis kisi tipis, sumbu lebih terang. p 0..1 = kisi tumbuh dari tengah.
 * samples > 2 bila map memakai warp (garis jadi lengkung).
 */
export const Plane: React.FC<{ map: PlaneMap; n?: number; p?: number; samples?: number; axisColor?: string; gridColor?: string; opacity?: number; half?: boolean }> = ({
  map,
  n = 6,
  p = 1,
  samples = 2,
  axisColor = C.chalkSoft,
  gridColor = C.grid2,
  opacity = 1,
  half = true,
}) => {
  const lines: React.ReactNode[] = [];
  const ext = n * clamp01(p);
  const seg = (a: (u: number) => P) => {
    let d = "";
    for (let i = 0; i < samples; i++) {
      const q = a(i / (samples - 1));
      d += (i ? "L" : "M") + q.x.toFixed(1) + " " + q.y.toFixed(1);
    }
    return d;
  };
  const stepList: number[] = [];
  for (let i = -n * (half ? 2 : 1); i <= n * (half ? 2 : 1); i++) stepList.push(half ? i / 2 : i);
  for (const v of stepList) {
    if (Math.abs(v) > ext + 1e-6 || v === 0) continue;
    const major = Number.isInteger(v);
    const st = hue(gridColor);
    const sw = major ? 1.6 : 0.8;
    const op = major ? 0.9 : 0.5;
    lines.push(<path key={`v${v}`} d={seg((u) => map(v, lerp(-ext, ext, u)))} stroke={st} strokeWidth={sw} opacity={op} fill="none" />);
    lines.push(<path key={`h${v}`} d={seg((u) => map(lerp(-ext, ext, u), v))} stroke={st} strokeWidth={sw} opacity={op} fill="none" />);
  }
  // sumbu digambar terakhir supaya di atas
  lines.push(<path key="ax" d={seg((u) => map(lerp(-ext, ext, u), 0))} stroke={hue(axisColor)} strokeWidth={3} fill="none" />);
  lines.push(<path key="ay" d={seg((u) => map(0, lerp(-ext, ext, u)))} stroke={hue(axisColor)} strokeWidth={3} fill="none" />);
  return <g opacity={opacity}>{lines}</g>;
};

/** Jendela garis bilangan yang menyelam ke target dari kiri: lebar 10^-z (z naik 1 = zoom 10x). */
export const diveWindow = (target: number, z: number, left = 0.82) => {
  const w = Math.pow(10, -z);
  return { lo: target - left * w, hi: target + (1 - left) * w };
};

const arcPts = (a: P, b: P, h: number): P[] =>
  Array.from({ length: 30 }, (_, i) => {
    const u = i / 29;
    return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u - h * Math.sin(Math.PI * u) };
  });

/**
 * Barisan yang mendekati target di garis bilangan yang menyelam (zoom z). Titik barisan kunyit dengan lompatan
 * melengkung, target lembayung, celah ke target merah delima dengan label. Dipakai untuk limit, deret, pembulatan.
 *   <Approach f={f} z={z} target={1} seq={[0.9, 0.99, 0.999, ...]} label={(v, i) => fmtID(v, i + 1)} />
 * gap = 0..1 (kekuatan celah merah), merge = 0..1 (titik-titik melebur ke target, untuk "celahnya nol").
 */
export const Approach: React.FC<{
  f: number;
  z: number;
  target: number;
  seq: number[];
  label: (v: number, i: number) => string;
  gapLabel?: (gap: number, i: number) => string;
  y?: number;
  gap?: number;
  merge?: number;
  targetLabel?: string;
  /** titik barisan tampil bila jaraknya ke target >= minGap px (92 = tampil tepat saat z melewati bilangan bulat) */
  minGap?: number;
}> = ({ f, z, target, seq, label, gapLabel, y = 1000, gap = 1, merge = 0, targetLabel, minGap = 92 }) => {
  const { lo, hi } = diveWindow(target, z);
  const xT = nlX(target, lo, hi);
  const pts: { i: number; x: number; v: number }[] = [];
  seq.forEach((v, i) => {
    const x0 = nlX(v, lo, hi);
    const x = lerp(x0, xT, merge);
    if (xT - x0 > minGap && x0 > -40) pts.push({ i, x, v });
  });
  const last = pts[pts.length - 1];
  const col = { s: hue("saffron"), r: hue("rose"), v: hue("violet") };
  return (
    <g>
      <NumberLine y={y} lo={lo} hi={hi} />
      {pts.slice(0, -1).map((p, k) => {
        const q = pts[k + 1];
        const d = arcPts({ x: p.x, y: y - 14 }, { x: q.x, y: y - 14 }, Math.min(240, (q.x - p.x) * 0.45));
        return <path key={p.i} d={d.map((o, j) => `${j ? "L" : "M"}${o.x.toFixed(1)} ${o.y.toFixed(1)}`).join("")} stroke={col.s} strokeWidth={3} fill="none" opacity={0.55 * (1 - merge)} />;
      })}
      {gap > 0 && last ? (
        <g opacity={gap * (1 - merge)}>
          <line x1={last.x} x2={xT} y1={y} y2={y} stroke={col.r} strokeWidth={10} strokeLinecap="round" filter="url(#glow)" />
          {gapLabel ? (
            <g>
              <path d={`M${(last.x + xT) / 2} ${y + 16} L${(last.x + xT) / 2} ${y + 110} L${(last.x + xT) / 2 - 36} ${y + 140}`} stroke={col.r} strokeWidth={2.5} fill="none" opacity={0.8} />
              <text x={(last.x + xT) / 2 - 46} y={y + 175} textAnchor="end" fontFamily={MATH} fontSize={46} fill={col.r}>
                {gapLabel(target - last.v, last.i)}
              </text>
            </g>
          ) : null}
        </g>
      ) : null}
      {pts.map((p, k) => {
        const next = pts[k + 1];
        const room = Math.min(xT - p.x, next ? next.x - p.x : 999);
        return (
          <g key={p.i}>
            <circle cx={p.x} cy={y} r={10} fill={col.s} />
            <circle cx={p.x} cy={y} r={4} fill="#FFF" opacity={0.85} />
            {p === last ? <circle cx={p.x} cy={y} r={26} fill={col.s} opacity={0.3} filter="url(#glowBig)" /> : null}
            <text x={p.x} y={y - 46} textAnchor="middle" fontFamily={MATH} fontSize={40} fill={col.s} opacity={clamp01((room - 130) / 60) * (1 - merge)}>
              {label(p.v, p.i)}
            </text>
          </g>
        );
      })}
      <circle cx={xT} cy={y} r={26 + 8 * merge} fill={col.v} opacity={0.3 + 0.3 * merge} filter="url(#glowBig)" />
      <circle cx={xT} cy={y} r={13} fill={col.v} />
      <circle cx={xT} cy={y} r={5} fill="#FFF" />
      <circle cx={xT} cy={y} r={34 + 6 * Math.sin(f * 0.2)} fill="none" stroke={col.v} strokeWidth={2} opacity={0.5} />
      <text x={xT} y={y - 54} textAnchor="middle" fontFamily={MATH} fontSize={58} fill={col.v}>
        {targetLabel ?? String(target).replace(".", ",")}
      </text>
    </g>
  );
};
