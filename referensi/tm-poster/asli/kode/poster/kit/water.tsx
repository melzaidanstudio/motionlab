/**
 * Air yang HARUS terbaca jelas: tepi berbuih putih, garis gelombang bergulir ke kamera, cipratan, getar kamera.
 * Water = pantai tenang; Flood = banjir menelan latar depan; WaveWall = dinding air lebih tinggi dari gedung;
 * WaterSheet = lembar air merayap ke kamera; Spray = cipratan.
 */
import React from "react";
import { H, W, hash } from "./palette";

export const Water: React.FC<{ f: number; top: number; tide: number; mr: number }> = ({ f, top, tide, mr }) => {
  const bottom = 1345;
  return (
    <g>
      <rect x={-20} y={top} width={W + 40} height={1440 - top} fill="url(#water)" />
      {/* reflection column */}
      {Array.from({ length: 16 }, (_, i) => {
        const y = top + 4 + i * ((bottom - top) / 16);
        const wv = mr * (0.95 - i * 0.03) * (0.6 + 0.4 * hash(i * 3 + Math.floor(f / 4)));
        return <rect key={i} x={540 - wv / 2 + Math.sin(f * 0.2 + i) * 10} y={y} width={wv} height={2.5} fill="#FFE7D2" opacity={0.55 - i * 0.02} />;
      })}
      {/* tide lines rolling toward camera */}
      {Array.from({ length: 6 }, (_, i) => {
        const ph = ((f * 0.9 + i * 14) % 84) / 84;
        const y = top + ph * (bottom - top);
        const o = Math.sin(ph * Math.PI) * (0.25 + 0.75 * tide);
        return (
          <g key={i} style={{ mixBlendMode: "screen" }}>
            <rect x={-20} y={y} width={W + 40} height={2 + 3 * ph} fill="#FFD7E6" opacity={o * 0.7} filter="url(#b2)" />
            <rect x={-20} y={y - 6} width={W + 40} height={14} fill="#FFB3CF" opacity={o * 0.25} filter="url(#b6)" />
          </g>
        );
      })}
      <rect x={-20} y={top - 2} width={W + 40} height={3} fill="#FFE0EA" opacity={0.5 + 0.4 * tide} />
    </g>
  );
};
export const Flood: React.FC<{ f: number; y: number; mr: number; hit: number }> = ({ f, y, mr, hit }) => (
  <g>
    <defs>
      <linearGradient id="floodG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8A4C88" stopOpacity="0.93" />
        <stop offset="0.25" stopColor="#4E2A5E" stopOpacity="0.95" />
        <stop offset="1" stopColor="#170A22" stopOpacity="0.97" />
      </linearGradient>
    </defs>
    <path d={`M${W + 100},${H + 100} L${W + 100},${y} ${wavyEdge(f * 1.6, y)} L-100,${H + 100} Z`} fill="url(#floodG)" />
    {/* moon reflection */}
    {Array.from({ length: 18 }, (_, i) => {
      const yy = y + 8 + Math.pow(i / 18, 1.3) * (H - y);
      const wv = mr * (0.9 + i * 0.05) * (0.5 + 0.5 * hash(i * 3 + Math.floor(f / 3)));
      return <rect key={i} x={540 - wv / 2 + Math.sin(f * 0.25 + i) * 16} y={yy} width={wv} height={3 + i * 0.4} fill="#FFE7D2" opacity={0.42 - i * 0.015} />;
    })}
    {/* swells rolling toward camera */}
    {Array.from({ length: 6 }, (_, i) => {
      const ph = ((f * 1.4 + i * 16) % 96) / 96;
      const yy = y + Math.pow(ph, 1.5) * (H + 60 - y);
      const o = Math.sin(ph * Math.PI);
      return (
        <g key={i} style={{ mixBlendMode: "screen" }}>
          <rect x={-100} y={yy} width={W + 200} height={3 + 9 * ph} fill="#FFE2EE" opacity={o * 0.55} filter="url(#b2)" />
          <rect x={-100} y={yy - 10} width={W + 200} height={24 + 30 * ph} fill="#FFB3CF" opacity={o * 0.18} filter="url(#b6)" />
        </g>
      );
    })}
    <rect x={-100} y={y - 3} width={W + 200} height={5} fill="#FFF0F4" opacity={0.6} filter="url(#b2)" />
    {/* foam ring + spray where the waves hit the monument */}
    <ellipse cx={540} cy={y + 4} rx={110 + 20 * Math.sin(f * 0.3)} ry={14} fill="#FFF4F6" opacity={0.8} filter="url(#b2)" />
    {[0, 1, 2].map((k) => {
      const ph = ((f + k * 10) % 30) / 30;
      return <ellipse key={k} cx={540} cy={y + 6} rx={100 + ph * 260} ry={12 + ph * 34} fill="none" stroke="#FFEAF2" strokeWidth={3} opacity={0.6 * (1 - ph)} />;
    })}
    {Array.from({ length: 46 }, (_, i) => {
      const ph = ((f * 0.05 + hash(i * 7.3)) % 1);
      const side = i % 2 ? 1 : -1;
      const x = 540 + side * (50 + hash(i * 2.1) * 110 + ph * 120 * hash(i * 5.5));
      const yy = y - Math.sin(ph * Math.PI) * (90 + hash(i) * 320) * (0.55 + 0.45 * hit);
      const r = 3 + hash(i * 3.9) * 8;
      return <circle key={i} cx={x} cy={yy} r={r} fill="#FFF3F6" opacity={0.8 * (1 - ph * 0.6)} filter={r > 7 ? "url(#b2)" : undefined} />;
    })}
  </g>
);

/** Dinding air raksasa di belakang plaza, lebih tinggi dari gedung; h = tinggi puncak (px di atas dasar). */
export const WaveWall: React.FC<{ f: number; h: number; base: number }> = ({ f, h, base }) => {
  if (h < 4) return null;
  const pts = Array.from({ length: 31 }, (_, i) => {
    const x = -120 + i * ((W + 240) / 30);
    const y = base - h * (0.86 + 0.1 * Math.sin(i * 0.7 + f * 0.12) + 0.06 * hash(i * 3.1));
    return { x, y };
  });
  const top = pts.map((p) => `L${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const line = `M-120,${pts[0].y.toFixed(1)} ${top}`;
  return (
    <g>
      <defs>
        <linearGradient id='wallG' x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0' stopColor='#F6E6F2' stopOpacity='0.96' />
          <stop offset='0.12' stopColor='#B47AAE' stopOpacity='0.97' />
          <stop offset='0.5' stopColor='#5A2E6A' stopOpacity='0.98' />
          <stop offset='1' stopColor='#24102E' stopOpacity='1' />
        </linearGradient>
      </defs>
      <path d={`M-120,${base + 40} ${top} L${W + 120},${base + 40} Z`} fill="url(#wallG)" />
      {/* vertical water streaks */}
      {Array.from({ length: 26 }, (_, i) => {
        const x = hash(i * 5.7) * W;
        const y0 = base - h * (0.2 + 0.6 * hash(i * 2.2));
        const len = 60 + hash(i * 8.1) * 200;
        return <rect key={i} x={x} y={y0 + ((f * 6 + i * 30) % 80)} width={2 + hash(i) * 3} height={len} fill='#E9C6E4' opacity={0.18} filter='url(#b2)' />;
      })}
      {/* moon reflection on the wall face */}
      <ellipse cx={540} cy={base - h * 0.55} rx={180} ry={h * 0.35} fill='#FFE7D2' opacity={0.18} filter='url(#b40)' />
      {/* foam crest */}
      <path d={line} fill="none" stroke="#FFF6FA" strokeWidth={26} opacity={0.9} filter="url(#b6)" />
      <path d={line} fill="none" stroke="#FFFFFF" strokeWidth={8} opacity={0.95} />
      {Array.from({ length: 60 }, (_, i) => {
        const p = pts[i % 31];
        const ph = ((f * 0.06 + hash(i * 4.3)) % 1);
        return <circle key={i} cx={p.x + (hash(i * 9.1) - 0.5) * 60} cy={p.y - ph * (60 + hash(i) * 120)} r={3 + hash(i * 1.9) * 9} fill='#FFF4F8' opacity={0.85 * (1 - ph)} filter={i % 3 ? undefined : 'url(#b2)'} />;
      })}
    </g>
  );
};

/** Garis atas air bergelombang dari kanan ke kiri (untuk dipakai di dalam path setelah titik kanan). */
export const wavyEdge = (f: number, y: number): string =>
  Array.from({ length: 25 }, (_, i) => {
    const x = W + 100 - i * ((W + 200) / 24);
    return `L${x.toFixed(1)},${(y + Math.sin(i * 1.3 + f * 0.15) * 14 + hash(i) * 10).toFixed(1)}`;
  }).join(" ");

/** Puncak ombak yang naik dari garis `edge`; crest 0..1 = tinggi (maks ~450 px). */
export const crestPts = (f: number, crest: number, edge = 1500): string =>
  Array.from({ length: 25 }, (_, i) => {
    const x = W + 100 - i * ((W + 200) / 24);
    const h = crest * (360 + 90 * Math.sin(i * 0.9 + f * 0.2)) * (0.75 + 0.25 * hash(i * 2.7));
    return `L${x.toFixed(1)},${(edge - h).toFixed(1)}`;
  }).join(" ");

/** Cipratan putih: n butir terlempar dari garis y (amp = tinggi lempar, 0..1 = kekuatan). */
export const Spray: React.FC<{ f: number; y: number; x0?: number; x1?: number; n?: number; amp?: number; power: number; seed?: number }> = ({
  f,
  y,
  x0 = 0,
  x1 = W,
  n = 60,
  amp = 260,
  power,
  seed = 0,
}) => {
  if (power < 0.01) return null;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const k = i + seed * 101;
        const x = x0 + hash(k * 3.3) * (x1 - x0);
        const ph = (f * 0.045 + hash(k * 7.1)) % 1;
        const yy = y - Math.sin(ph * Math.PI) * (80 + hash(k) * amp) * power;
        const r = 3 + hash(k * 2.2) * 9;
        return <circle key={i} cx={x} cy={yy} r={r} fill="#FFF1F4" opacity={0.75 * power} filter={r > 8 ? "url(#b2)" : undefined} />;
      })}
    </g>
  );
};

/** Lembar air yang menyapu dari garis `edge` sampai `front` (makin besar = makin dekat kamera). Pakai di lapisan depan. */
export const WaterSheet: React.FC<{ f: number; edge: number; front: number }> = ({ f, edge, front }) => {
  if (front - edge < 1) return null;
  return (
    <g>
      <defs>
        <linearGradient id="sheetK" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#C07AA6" stopOpacity="0.95" />
          <stop offset="0.5" stopColor="#7A4682" stopOpacity="0.93" />
          <stop offset="1" stopColor="#3A1E4E" stopOpacity="0.92" />
        </linearGradient>
      </defs>
      <path d={`M-100,${edge} L${W + 100},${edge} ${wavyEdge(f, front)} Z`} fill="url(#sheetK)" />
      {Array.from({ length: 9 }, (_, k) => {
        const ph = ((f * 0.8 + k * 11) % 99) / 99;
        const y = edge + ph * (front - edge);
        return <rect key={k} x={-100} y={y} width={W + 200} height={2 + ph * 3} fill="#FFE6F0" opacity={0.35 * Math.sin(ph * Math.PI)} filter="url(#b2)" />;
      })}
      <path d={`M${W + 100},${front} ${wavyEdge(f, front)}`} fill="none" stroke="#FFF1F4" strokeWidth={5} opacity={0.85} filter="url(#b2)" />
    </g>
  );
};
