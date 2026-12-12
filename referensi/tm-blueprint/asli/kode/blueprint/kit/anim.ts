// Waktu dan gerak. Semua dari nomor frame.
import { Easing, interpolate } from "remotion";
export { ramp, lerp } from "../../../core/ease";

/** 0..1 dengan easing bebas (default S). */
export const span = (f: number, a: number, b: number, ease = Easing.inOut(Easing.cubic)) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

/** Lompatan pegas: 0 sebelum f0, lalu naik ke 1 dengan sedikit lewat dan memantul. */
export const pop = (f: number, f0: number, speed = 0.55) => {
  const t = f - f0;
  if (t <= 0) return 0;
  return 1 - Math.exp(-t / 4.5) * Math.cos(t * speed);
};

/** Banyak titik waktu sekaligus: interpolasi berpotongan (nilai di antara kunci). */
export const keys = (f: number, at: number[], vals: number[], ease = Easing.inOut(Easing.cubic)) =>
  interpolate(f, at, vals, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

export { Easing };
