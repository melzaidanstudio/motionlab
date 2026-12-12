import React from "react";
import { Easing } from "remotion";
import { ramp } from "../../../core/ease";
import { clamp01 } from "./motion";
import { C, LILITA, SCRIPT } from "./palette";

/**
 * Huruf tukang lukis: bayangan blok, outline tebal, isi, dan garis highlight tipis putih.
 * Semua huruf di DALAM lukisan (slogan, tulisan papan, plat) memakai komponen ini.
 */
export type LetterProps = { t: string; x: number; y: number; size: number; fill: string; outline?: string; shadow?: string; font?: string; wob?: number; rot?: number };

export const Letter: React.FC<LetterProps> = ({ t, x, y, size, fill, outline = C.ink, shadow = C.ink, font = LILITA, wob = 0, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) translate(0 ${wob})`} style={{ fontFamily: font }} textAnchor="middle">
    <text x={size * 0.07} y={size * 0.09} fontSize={size} fill={shadow} stroke={shadow} strokeWidth={size * 0.14} strokeLinejoin="round">{t}</text>
    <text fontSize={size} fill={fill} stroke={outline} strokeWidth={size * 0.12} strokeLinejoin="round" paintOrder="stroke">{t}</text>
    <text fontSize={size} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={size * 0.025} transform={`translate(${-size * 0.02} ${-size * 0.03})`}>{t}</text>
  </g>
);

/** Baris latin miring di bawah lukisan (Pacifico, krem, bayangan merah tua). */
export const ScriptLine: React.FC<{ t: string; x?: number; y: number; size?: number; fill?: string; shadow?: string }> = ({ t, x = 540, y, size = 58, fill = C.cream, shadow = C.red2 }) => (
  <Letter t={t} x={x} y={y} size={size} fill={fill} outline={C.ink} shadow={shadow} font={SCRIPT} rot={-2} />
);

export type Ch = { c: string; dy: number; rot: number; op: number };

/** Huruf per karakter (tspan) supaya tiap huruf bisa loncat/berputar sendiri. */
export const CharLetter: React.FC<Omit<LetterProps, "t"> & { chars: Ch[] }> = ({ chars, x, y, size, fill, outline = C.ink, shadow = C.ink, font = LILITA, wob = 0 }) => {
  const spans = (key: string) => {
    let prev = 0;
    return chars.map((ch, i) => {
      const d = ch.dy - prev;
      prev = ch.dy;
      return (
        <tspan key={key + i} dy={d} rotate={ch.rot} fillOpacity={ch.op} strokeOpacity={ch.op}>
          {ch.c}
        </tspan>
      );
    });
  };
  return (
    <g transform={`translate(${x} ${y + wob})`} style={{ fontFamily: font, whiteSpace: "pre" }} textAnchor="middle">
      <text x={size * 0.07} y={size * 0.09} fontSize={size} fill={shadow} stroke={shadow} strokeWidth={size * 0.14} strokeLinejoin="round">{spans("s")}</text>
      <text fontSize={size} fill={fill} stroke={outline} strokeWidth={size * 0.12} strokeLinejoin="round" paintOrder="stroke">{spans("f")}</text>
      <text fontSize={size} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={size * 0.025} transform={`translate(${-size * 0.02} ${-size * 0.03})`}>{spans("h")}</text>
    </g>
  );
};

/**
 * Slogan yang hurufnya copot satu per satu (mulai t0) lalu tersusun jadi slogan baru dengan pantulan.
 * from="" = huruf baru muncul dari kosong. Lama total ≈ from.length*1.5 + to.length*2 + 16 frame.
 */
export const SwapLetter: React.FC<Omit<LetterProps, "t"> & { from: string; to: string; t0: number; f: number }> = ({ from, to, t0, f, ...rest }) => {
  if (f < t0 && from) return <Letter t={from} {...rest} />;
  const outEnd = from ? t0 + from.length * 1.5 + 6 : t0;
  if (f < outEnd) {
    const chars = from.split("").map((c, i) => {
      const p = ramp(f, t0 + i * 1.5, t0 + i * 1.5 + 9, Easing.in(Easing.quad));
      return { c, dy: -170 * p + 30 * Math.sin(p * 3), rot: p * (i % 2 ? 50 : -50), op: 1 - p };
    });
    return <CharLetter chars={chars} {...rest} />;
  }
  const settled = outEnd + to.length * 2 + 10;
  if (f >= settled) return <Letter t={to} {...rest} />;
  const chars = to.split("").map((c, j) => {
    const st = outEnd + j * 2;
    const p = ramp(f, st, st + 10, Easing.out(Easing.back(2.2)));
    return { c, dy: -160 * (1 - p), rot: (1 - p) * (j % 2 ? -35 : 35), op: clamp01((f - st) / 3) };
  });
  return <CharLetter chars={chars} {...rest} />;
};

/**
 * Tulisan yang dihapus kuas lalu dilukis ulang dari kiri ke kanan (t0..t1). Kuas kuning ikut terlihat.
 * id harus unik per pemakaian (dipakai untuk clipPath). x0/x1 = rentang sapuan.
 */
export const ScriptWipe: React.FC<{ from: string; to: string; t0: number; t1: number; f: number; id: string; y: number; size: number; sizeTo: number; x?: number; x0?: number; x1?: number; font?: string; fill?: string; shadow?: string; rot?: number }> = ({
  from, to, t0, t1, f, id, y, size, sizeTo, x = 540, x0 = 60, x1 = 1020, font = SCRIPT, fill = C.cream, shadow = C.red2, rot = -2,
}) => {
  const p = ramp(f, t0, t1, Easing.inOut(Easing.quad));
  const wx = x0 + p * (x1 - x0);
  const L = (t: string, s: number) => <Letter t={t} x={x} y={y} size={s} fill={fill} outline={C.ink} shadow={shadow} font={font} rot={rot} />;
  if (p <= 0) return L(from, size);
  if (p >= 1) return L(to, sizeTo);
  return (
    <g>
      <clipPath id={`swA${id}`}><rect x={wx} y={y - 120} width={2200} height={200} /></clipPath>
      <clipPath id={`swB${id}`}><rect x={-1100} y={y - 120} width={wx + 1100} height={200} /></clipPath>
      <g clipPath={`url(#swA${id})`}>{L(from, size)}</g>
      <g clipPath={`url(#swB${id})`}>{L(to, sizeTo)}</g>
      <rect x={wx - 14} y={y - 70} width={28} height={100} rx={12} fill={C.yellow} stroke={C.ink} strokeWidth={5} />
    </g>
  );
};
