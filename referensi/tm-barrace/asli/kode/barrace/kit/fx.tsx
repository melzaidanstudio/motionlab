/**
 * Efek drama balapan: kamera grafik, getar, kilat, tanda "SALIP!", cincin sorot, panah keterangan, cap angka.
 * Semua fungsi murni dari frame. Posisi diambil dari barGeometry() supaya menempel ke bar yang bergerak.
 */
import React from "react";
import { Easing } from "remotion";
import { ramp } from "../../../core/ease";
import { C, H, NUM, SANS, W } from "./palette";

/** Kamera: taruh titik grafik q di titik layar s dengan perbesaran zoom. Animasikan q/s/zoom dengan ramp(). */
export const camTo = ({ q, s = { x: 540, y: 960 }, zoom = 1 }: { q: { x: number; y: number }; s?: { x: number; y: number }; zoom?: number }) =>
  `translate(${s.x.toFixed(2)} ${s.y.toFixed(2)}) scale(${zoom.toFixed(4)}) translate(${(-q.x).toFixed(2)} ${(-q.y).toFixed(2)})`;

/** Kamera netral (seluruh grafik terlihat apa adanya). */
export const CAM_REST = { q: { x: 540, y: 960 }, s: { x: 540, y: 960 }, zoom: 1 };

/** Campur dua posisi kamera, t 0..1. */
export const camMix = (a: typeof CAM_REST, b: typeof CAM_REST, t: number) => ({
  q: { x: a.q.x + (b.q.x - a.q.x) * t, y: a.q.y + (b.q.y - a.q.y) * t },
  s: { x: a.s.x + (b.s.x - a.s.x) * t, y: a.s.y + (b.s.y - a.s.y) * t },
  zoom: a.zoom + (b.zoom - a.zoom) * t,
});

/** Getar singkat (px) untuk benturan/anjlok: hilang dalam `len` frame sejak `at`. Pakai di x dan y (fase beda). */
export const shake = (f: number, at: number, len = 24, amp = 14, phase = 0) =>
  f >= at && f < at + len ? Math.sin(f * 2.7 + phase) * amp * (1 - (f - at) / len) : 0;

/** Kilat warna penuh layar. op 0..1. */
export const Flash: React.FC<{ op: number; color?: string }> = ({ op, color = "#FFFFFF" }) =>
  op > 0.002 ? <rect x={0} y={0} width={W} height={H} fill={color} opacity={op} /> : null;

/** Denyut 0..1..0 di sekitar frame `at` selebar `w` frame. */
export const pulse = (f: number, at: number, w: number) => Math.max(0, 1 - Math.abs(f - at) / w);

/**
 * Tanda "SALIP!" yang melompat dari ujung bar penyalip lalu naik dan memudar (± 34 frame).
 * Taruh di dalam grup kamera yang sama dengan grafik.
 */
export const OvertakeTag: React.FC<{ f: number; at: number; x: number; y: number; text?: string; color?: string; big?: boolean }> = ({
  f,
  at,
  x,
  y,
  text = "SALIP!",
  color = C.hi,
  big = false,
}) => {
  const t = f - at;
  if (t < 0 || t > 40) return null;
  const s = ramp(t, 0, 7, Easing.out(Easing.back(2.4)));
  const out = 1 - ramp(t, 28, 40);
  const lift = ramp(t, 0, 40, Easing.out(Easing.quad)) * 34;
  const fs = big ? 46 : 34;
  const w = text.length * fs * 0.62 + 34;
  return (
    <g transform={`translate(${x} ${y - 58 - lift}) scale(${s}) rotate(-4)`} opacity={out}>
      <rect x={-w / 2} y={-fs * 0.82} width={w} height={fs * 1.3} rx={fs * 0.32} fill={color} />
      <path d={`M -10 ${fs * 0.46} L 10 ${fs * 0.46} L 0 ${fs * 0.46 + 14} Z`} fill={color} />
      <text x={0} y={fs * 0.2} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={fs} fill="#0B0F1E">
        {text}
      </text>
    </g>
  );
};

/** Cincin sorot berdenyut di sekeliling titik (lencana/ujung bar). op 0..1. */
export const Ring: React.FC<{ f: number; x: number; y: number; r?: number; op?: number; color?: string }> = ({ f, x, y, r = 54, op = 1, color = C.hi }) =>
  op > 0.01 ? (
    <g opacity={op}>
      <circle cx={x} cy={y} r={r + 6 * Math.sin(f * 0.25)} fill="none" stroke={color} strokeWidth={5} />
      <circle cx={x} cy={y} r={r + 18 + ((f * 1.6) % 30)} fill="none" stroke={color} strokeWidth={3} opacity={1 - ((f * 1.6) % 30) / 30} />
    </g>
  ) : null;

/**
 * Panah keterangan: teks pendek di (tx,ty), panah melengkung menunjuk (x,y). p 0..1 = muncul (panah tergambar).
 * Teks dalam kotak gelap supaya terbaca di atas bar.
 */
export const Callout: React.FC<{ p: number; x: number; y: number; tx: number; ty: number; text: string; color?: string; size?: number }> = ({
  p,
  x,
  y,
  tx,
  ty,
  text,
  color = C.hi,
  size = 40,
}) => {
  if (p <= 0.001) return null;
  const mx = (x + tx) / 2 + (ty - y) * 0.25;
  const my = (y + ty) / 2 - (tx - x) * 0.25;
  const d = `M ${tx} ${ty + (ty < y ? size * 0.5 : -size * 1.1)} Q ${mx} ${my} ${x} ${y}`;
  const len = Math.hypot(x - tx, y - ty) * 1.25;
  const ang = Math.atan2(y - my, x - mx);
  const head = ramp(p, 0.6, 1);
  const w = text.length * size * 0.58 + 36;
  return (
    <g>
      <path d={d} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - ramp(p, 0.15, 0.9))} />
      <path d="M 0 0 L -22 -11 L -22 11 Z" fill={color} opacity={head} transform={`translate(${x} ${y}) rotate(${(ang * 180) / Math.PI})`} />
      <g transform={`translate(${tx} ${ty}) scale(${0.7 + 0.3 * ramp(p, 0, 0.35, Easing.out(Easing.back(2)))})`} opacity={ramp(p, 0, 0.25)}>
        <rect x={-w / 2} y={-size * 0.85} width={w} height={size * 1.3} rx={size * 0.3} fill={C.card} stroke={color} strokeWidth={3} />
        <text x={0} y={size * 0.18} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={size} fill={color}>
          {text}
        </text>
      </g>
    </g>
  );
};

/** Cap angka besar (mis. "−56%", "NO. 2") yang menghantam masuk, diam, lalu memudar. t = frame sejak muncul, life = lama tampil. */
export const Stamp: React.FC<{ t: number; x: number; y: number; text: string; color?: string; size?: number; rot?: number; life?: number }> = ({
  t,
  life = 75,
  x,
  y,
  text,
  color = C.danger,
  size = 84,
  rot = -6,
}) => {
  if (t < 0 || t > life) return null;
  const s = 1 + 1.4 * (1 - ramp(t, 0, 8, Easing.out(Easing.cubic)));
  const op = ramp(t, 0, 4) * (1 - ramp(t, life - 8, life));
  const w = text.length * size * 0.52 + 50;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={op}>
      <rect x={-w / 2} y={-size * 0.78} width={w} height={size * 1.22} rx={14} fill={color} />
      <rect x={-w / 2 + 7} y={-size * 0.78 + 7} width={w - 14} height={size * 1.22 - 14} rx={9} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={3} />
      <text x={0} y={size * 0.25} textAnchor="middle" fontFamily={NUM} fontWeight={800} fontSize={size} fill="#FFFFFF">
        {text}
      </text>
    </g>
  );
};

/**
 * Penanda pembanding: garis putus-putus tegak di x (dari y1 ke y2) dengan label pil di atasnya.
 * Contoh: tandai "2x nilai nomor dua" di atas bar pemimpin. p 0..1 = muncul.
 */
export const Marker: React.FC<{ p: number; x: number; y1: number; y2: number; text: string; color?: string; size?: number }> = ({ p, x, y1, y2, text, color = C.up, size = 34 }) => {
  if (p <= 0.001) return null;
  const yy = y2 + (y1 - y2) * ramp(p, 0, 0.6);
  const w = text.length * size * 0.56 + 36;
  const a = ramp(p, 0.5, 1, Easing.out(Easing.back(2)));
  return (
    <g>
      <line x1={x} x2={x} y1={y2} y2={yy} stroke={color} strokeWidth={5} strokeDasharray="12 9" />
      <g transform={`translate(${x} ${y1 - 30}) scale(${0.6 + 0.4 * a})`} opacity={ramp(p, 0.5, 0.8)}>
        <rect x={-w / 2} y={-size * 0.85} width={w} height={size * 1.3} rx={size * 0.65} fill={color} />
        <text x={0} y={size * 0.2} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={size} fill="#06121A">
          {text}
        </text>
      </g>
    </g>
  );
};

/**
 * Tanda "putar mundur" untuk hook spoiler: tampilkan hasil akhir dulu, lalu mundur ke awal.
 * Dua segitiga ke kiri + teks, di tengah grafik. op 0..1; garis-garis horizontal tipis bergetar seperti pita video.
 * Pakai bersama KEYS yang turun cepat (mis. [0, 2024], [16, 2024], [46, 1990]).
 */
export const Rewind: React.FC<{ op: number; f: number; text?: string; y?: number }> = ({ op, f, text = "MUNDUR", y = 960 }) => {
  if (op <= 0.01) return null;
  const w = text.length * 30 + 150;
  return (
    <g opacity={op}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={0} y={600 + ((i * 131 + f * 37) % 700)} width={W} height={3} fill="#FFFFFF" opacity={0.12} />
      ))}
      <g transform={`translate(${W / 2} ${y})`}>
        <rect x={-w / 2} y={-46} width={w} height={92} rx={18} fill={C.card} stroke={C.hi} strokeWidth={4} />
        <path d="M -0 -22 L -26 0 L 0 22 Z M 26 -22 L 0 0 L 26 22 Z" transform={`translate(${-w / 2 + 62} 0)`} fill={C.hi} />
        <text x={-w / 2 + 110} y={17} fontFamily={SANS} fontWeight={900} fontSize={50} fill={C.hi}>
          {text}
        </text>
      </g>
    </g>
  );
};
