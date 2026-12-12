import { Easing } from "remotion";
export { ramp, lerp } from "../../../core/ease";

export const clamp01 = (x: number): number => Math.max(0, Math.min(1, x));
export const mod10 = (n: number): number => ((n % 10) + 10) % 10;

/** Easing standar gaya ini: keluar halus (data "mendarat"). */
export const EASE_LAND = Easing.out(Easing.cubic);
export const EASE_MOVE = Easing.inOut(Easing.cubic);
/** Sedikit lewat lalu kembali: untuk ikon dan angka yang "pop". */
export const EASE_POP = Easing.out(Easing.back(1.8));

/** Denyut sekali: 0 -> 1 -> 0 dalam rentang [a, a+len]. */
export const pulse = (frame: number, a: number, len = 14): number => {
  const x = (frame - a) / len;
  return x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x);
};
