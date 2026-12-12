import { Easing } from "remotion";
export { ramp, lerp, breathe } from "../../../core/ease";

export const clamp01 = (x: number): number => Math.max(0, Math.min(1, x));
/** Bagian 0..1 dari rentang [a, b]. */
export const span = (f: number, a: number, b: number): number => clamp01((f - a) / (b - a));

export const EASE_OUT = Easing.out(Easing.cubic);
export const EASE_IO = Easing.inOut(Easing.cubic);
/** Lewat sedikit lalu kembali: gelembung dan kartu yang "mendarat". */
export const EASE_POP = Easing.out(Easing.back(1.7));

/** Denyut sekali 0 -> 1 -> 0 dalam [a, a+len]. */
export const pulse = (f: number, a: number, len = 14): number => {
  const x = (f - a) / len;
  return x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x);
};

/** Format ribuan Indonesia: 1284 -> "1.284". */
export const ribuan = (n: number): string => {
  const s = Math.round(n).toString();
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

/** 4.9 -> "4,9" */
export const koma = (v: number, digits = 1): string => v.toFixed(digits).replace(".", ",");
