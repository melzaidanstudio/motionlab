import type React from "react";
import { Easing, interpolate } from "remotion";

export const EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);
export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN = Easing.bezier(0.55, 0, 0.9, 0.4);

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/** 0..1 dari frame a ke b dengan easing (default: keluar halus, khas UI korporat). */
export const prog = (f: number, a: number, b: number, ease = EASE_OUT): number =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

/**
 * Gaya masuk-keluar satu blok: geser dari bawah (atau samping) + pudar saat masuk di `inAt`,
 * geser ke atas + pudar saat keluar di `outAt`. Semua blok di gaya ini masuk dengan cara ini.
 */
export const slide = (
  f: number,
  inAt: number,
  outAt = 99999,
  opts: { dx?: number; dy?: number; dur?: number; outDy?: number } = {},
): React.CSSProperties => {
  const { dx = 0, dy = 46, dur = 16, outDy = -40 } = opts;
  const i = prog(f, inAt, inAt + dur);
  const o = prog(f, outAt, outAt + 12, EASE_IN);
  return {
    opacity: Math.min(i, 1 - o),
    transform: `translate(${(1 - i) * dx}px, ${(1 - i) * dy + o * outDy}px)`,
  };
};

export type Rect = { x: number; y: number; w: number; h: number; r: number };

/**
 * Interpolasi persegi panjang berkunci: tiap kunci {f, r}. Antar kunci ber-easing S.
 * Dipakai MorphBlock: satu bidang warna merek yang berubah bentuk dari beat ke beat.
 */
export const rectAt = (f: number, keys: { f: number; r: Rect }[]): Rect => {
  const fs = keys.map((k) => k.f);
  const pick = (k: keyof Rect) =>
    interpolate(f, fs, keys.map((x) => x.r[k]), { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE_IO });
  return { x: pick("x"), y: pick("y"), w: pick("w"), h: pick("h"), r: pick("r") };
};

/** Kedip mata: 0 = terbuka, 1 = tertutup, tiap ~3 detik dengan offset seed. */
export const blink = (f: number, seed: number): number => {
  const t = (f + seed * 37) % 96;
  return t < 3 ? [0.6, 1, 0.5][t] : 0;
};

/** Bilangan Indonesia: 1.284 */
export const idNum = (n: number): string => Math.round(n).toLocaleString("id-ID");
