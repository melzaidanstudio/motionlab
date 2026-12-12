/**
 * Sketsa pensil (gambar ulang sederhana untuk berkas: adegan sejarah, saksi, tersangka). BUKAN tiruan lukisan/foto asli.
 *
 * <SketchFigure x y h dir hat mood bow headScale p />   tokoh garis pensil berdiri, kaki di (x, y).
 *    hat: "turban" | "bicorne" | "blangkon" | "cap" | "none";  mood: "calm" | "sad" | "angry" | "none" (tanpa wajah)
 *    bow 0..1 = kepala menunduk;  headScale 1 = normal (1.2-1.35 = kepala kebesaran);  robe = jubah panjang
 *    p 0..1 = garis tergambar (draw-on), pakai draw(f, a, b)
 * <Hatch x y w h />  arsiran pensil miring (bayangan/tanah).
 * Kepala: headAt(...) memberi titik pusat kepala di dunia (untuk lingkaran/panah/lensa).
 */
import React from "react";
import { clamp01, hs } from "./util";

const PENCIL = "#34343A";

export type FigProps = {
  x: number;
  y: number;
  h?: number;
  dir?: 1 | -1;
  hat?: "turban" | "bicorne" | "blangkon" | "cap" | "none";
  mood?: "calm" | "sad" | "angry" | "none";
  bow?: number;
  headScale?: number;
  robe?: boolean;
  coat?: string; // isi tipis badan (mis. "#2B3A55" untuk seragam), default kosong
  arm?: "down" | "point" | "fold" | "raise";
  p?: number;
  seed?: number;
  sw?: number;
};

/** Pusat kepala (dunia) untuk tokoh dengan parameter yang sama. */
export const headAt = (o: { x: number; y: number; h?: number; dir?: 1 | -1; bow?: number; headScale?: number }) => {
  const h = o.h ?? 300;
  const r = h * 0.085 * (o.headScale ?? 1);
  const bow = o.bow ?? 0;
  return { x: o.x + (o.dir ?? 1) * h * 0.06 * bow, y: o.y - h * 0.86 - r + h * 0.07 * bow, r };
};

const Line: React.FC<{ d: string; p: number; w: number; o?: number }> = ({ d, p, w, o = 1 }) => (
  <>
    <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} fill="none" stroke={PENCIL} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={0.9 * o} />
    <path d={d} transform="translate(1.6 1.2)" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} fill="none" stroke={PENCIL} strokeWidth={w * 0.45} strokeLinecap="round" opacity={0.35 * o} />
  </>
);

export const SketchFigure: React.FC<FigProps> = ({ x, y, h = 300, dir = 1, hat = "none", mood = "calm", bow = 0, headScale = 1, robe = false, coat, arm = "down", p = 1, seed = 1, sw = 4 }) => {
  const r = h * 0.085 * headScale;
  const sh = -h * 0.8; // bahu
  const hip = -h * 0.45;
  const bw = h * 0.13;
  const pb = clamp01(p * 1.6);
  const pl = clamp01(p * 1.6 - 0.3);
  const ph = clamp01(p * 1.6 - 0.6);
  const hc = { x: h * 0.06 * bow, y: sh - r - h * 0.06 + h * 0.07 * bow };
  const j = (i: number) => hs(seed * 17 + i) * 3;
  const body = robe
    ? `M${-bw * 0.8} ${sh} L${bw * 0.8} ${sh} L${bw * 1.25} ${-4} L${-bw * 1.25} ${-4} Z`
    : `M${-bw * 0.7} ${sh - 4} Q0 ${sh - 12} ${bw * 0.7} ${sh - 4} Q${bw * 1.12} ${sh} ${bw * 1.02} ${sh + h * 0.08} L${bw * 0.88} ${hip + h * 0.04} Q0 ${hip + h * 0.08} ${-bw * 0.88} ${hip + h * 0.04} L${-bw * 1.02} ${sh + h * 0.08} Q${-bw * 1.12} ${sh} ${-bw * 0.7} ${sh - 4} Z`;
  const armPath =
    arm === "point"
      ? `M${bw * 0.8} ${sh + 10} L${bw + h * 0.16} ${sh + h * 0.02} L${bw + h * 0.32} ${sh - h * 0.02}`
      : arm === "raise"
        ? `M${bw * 0.8} ${sh + 10} L${bw + h * 0.1} ${sh - h * 0.12} L${bw + h * 0.12} ${sh - h * 0.28}`
        : arm === "fold"
          ? `M${bw * 0.8} ${sh + 10} L${bw * 1.1} ${sh + h * 0.2} L${-bw * 0.2} ${sh + h * 0.22}`
          : `M${bw * 0.8} ${sh + 10} L${bw * 1.15} ${sh + h * 0.2} L${bw * 1.05} ${sh + h * 0.36}`;
  const backArm = `M${-bw * 0.8} ${sh + 10} L${-bw * 1.15} ${sh + h * 0.2} L${-bw * 1.0} ${sh + h * 0.36}`;
  const legs = robe ? "" : `M${-bw * 0.5} ${hip} L${-bw * 0.6 + j(1)} -2 M${bw * 0.5} ${hip} L${bw * 0.6 + j(2)} -2`;
  const ang = bow * 22;
  return (
    <g transform={`translate(${x} ${y}) scale(${dir} 1)`} filter="url(#ink)">
      {coat ? <path d={body} fill={coat} opacity={0.32 * pb} /> : <path d={body} fill="#9C9790" opacity={0.18 * pb} />}
      {coat && !robe ? (
        <g opacity={pb}>
          {[0.2, 0.4, 0.6].map((t) => (
            <circle key={t} cx={bw * 0.15} cy={sh + (hip - sh) * t + 8} r={3} fill={PENCIL} />
          ))}
          <line x1={-bw * 0.9} y1={hip - 6} x2={bw * 0.9} y2={hip - 6} stroke={PENCIL} strokeWidth={sw * 1.2} opacity={0.7} />
          <line x1={-bw * 0.95} y1={sh + 2} x2={-bw * 0.45} y2={sh + 2} stroke="#C9A44E" strokeWidth={sw * 1.4} />
          <line x1={bw * 0.45} y1={sh + 2} x2={bw * 0.95} y2={sh + 2} stroke="#C9A44E" strokeWidth={sw * 1.4} />
        </g>
      ) : null}
      {robe ? <path d={body} fill="#E9E2D2" opacity={0.6 * pb} /> : null}
      <Line d={body} p={pb} w={sw} />
      {robe ? <Line d={`M0 ${sh + 20} L${j(3)} -6 M${-bw * 0.4} ${sh + 30} L${-bw * 0.7} -8`} p={pb} w={sw * 0.5} o={0.6} /> : null}
      {legs ? <Line d={legs} p={pl} w={sw} /> : null}
      <Line d={backArm} p={pl} w={sw * 0.9} o={0.75} />
      <Line d={armPath} p={pl} w={sw} />
      <Line d={`M0 ${sh} L${hc.x * 0.6} ${sh - h * 0.05}`} p={pl} w={sw} />
      <g transform={`translate(${hc.x} ${hc.y}) rotate(${ang})`}>
        <circle r={r} fill="#F4EEE2" opacity={0.85 * ph} />
        <Line d={`M${r} 0 A${r} ${r} 0 1 1 ${r - 0.1} -1`} p={ph} w={sw} />
        {hat === "turban" ? (
          <>
            <Line d={`M${-r * 1.05} ${-r * 0.2} Q0 ${-r * 1.9} ${r * 1.05} ${-r * 0.2} Q0 ${-r * 0.75} ${-r * 1.05} ${-r * 0.2}`} p={ph} w={sw * 0.9} />
            <Line d={`M${-r * 0.8} ${-r * 0.55} Q0 ${-r * 1.1} ${r * 0.8} ${-r * 0.6}`} p={ph} w={sw * 0.6} o={0.7} />
          </>
        ) : null}
        {hat === "bicorne" ? <path d={`M${-r * 1.6} ${-r * 0.55} Q0 ${-r * 2.2} ${r * 1.6} ${-r * 0.55} Q0 ${-r * 0.95} ${-r * 1.6} ${-r * 0.55} Z`} fill={PENCIL} opacity={0.85 * ph} /> : null}
        {hat === "blangkon" ? <path d={`M${-r * 1.02} ${-r * 0.15} Q${-r} ${-r * 1.15} 0 ${-r * 1.12} Q${r} ${-r * 1.15} ${r * 1.02} ${-r * 0.15} Z`} fill={PENCIL} opacity={0.7 * ph} /> : null}
        {hat === "cap" ? <path d={`M${-r} ${-r * 0.35} L${-r * 0.9} ${-r * 1.05} L${r * 0.9} ${-r * 1.05} L${r * 1.4} ${-r * 0.35} Z`} fill={PENCIL} opacity={0.75 * ph} /> : null}
        {mood !== "none" ? (
          <g opacity={ph}>
            <circle cx={r * 0.42} cy={-r * 0.05} r={r * 0.08} fill={PENCIL} />
            {mood === "angry" ? <Line d={`M${r * 0.15} ${-r * 0.42} L${r * 0.7} ${-r * 0.22}`} p={1} w={sw * 0.8} /> : null}
            {mood === "sad" ? <Line d={`M${r * 0.15} ${-r * 0.22} L${r * 0.7} ${-r * 0.4}`} p={1} w={sw * 0.6} /> : null}
            {mood === "calm" ? <Line d={`M${r * 0.2} ${-r * 0.32} L${r * 0.68} ${-r * 0.32}`} p={1} w={sw * 0.5} /> : null}
            <Line
              d={mood === "sad" ? `M${r * 0.3} ${r * 0.52} Q${r * 0.5} ${r * 0.38} ${r * 0.72} ${r * 0.5}` : mood === "angry" ? `M${r * 0.3} ${r * 0.45} L${r * 0.72} ${r * 0.42}` : `M${r * 0.3} ${r * 0.42} Q${r * 0.5} ${r * 0.52} ${r * 0.72} ${r * 0.4}`}
              p={1}
              w={sw * 0.6}
            />
            <Line d={`M${r * 0.9} ${-r * 0.05} L${r * 1.08} ${r * 0.18} L${r * 0.88} ${r * 0.22}`} p={1} w={sw * 0.5} o={0.8} />
          </g>
        ) : null}
      </g>
    </g>
  );
};

/** Arsiran pensil di kotak (x, y, w, h). */
export const Hatch: React.FC<{ x: number; y: number; w: number; h: number; gap?: number; o?: number; seed?: number }> = ({ x, y, w, h, gap = 14, o = 0.35, seed = 1 }) => (
  <g opacity={o}>
    {Array.from({ length: Math.ceil((w + h) / gap) }, (_, i) => {
      const a = i * gap;
      const x1 = x + Math.min(a, w);
      const y1 = y + Math.max(0, a - w);
      const x2 = x + Math.max(0, a - h);
      const y2 = y + Math.min(a, h);
      return <line key={i} x1={x1 + hs(seed + i) * 2} y1={y1} x2={x2} y2={y2} stroke={PENCIL} strokeWidth={2} />;
    })}
  </g>
);
