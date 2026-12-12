import { Easing, random } from "remotion";
export { ramp, lerp } from "../../../core/ease";

export const clamp01 = (x: number): number => Math.max(0, Math.min(1, x));
export const span = (f: number, a: number, b: number): number => (b <= a ? (f >= a ? 1 : 0) : clamp01((f - a) / (b - a)));

export const EASE_OUT = Easing.out(Easing.cubic);
export const EASE_IO = Easing.inOut(Easing.cubic);
export const EASE_POP = Easing.out(Easing.back(1.8));

/** Naik ke 1 dalam `up` frame mulai a, tahan, turun di [b-down, b]. */
export const bump = (f: number, a: number, b: number, up = 8, down = 10): number => {
  if (f < a || f > b) return 0;
  const i = EASE_OUT(clamp01((f - a) / up));
  const o = 1 - EASE_IO(clamp01((f - (b - down)) / down));
  return Math.min(i, o);
};

/** Getaran mereda: 1 di frame a, habis setelah `len`. */
export const decay = (f: number, a: number, len = 22): number => (f < a || f > a + len ? 0 : Math.exp(-((f - a) / len) * 4));

/** Bilangan acak tetap dari seed (tidak pernah Math.random). */
export const rnd = (seed: string | number): number => random(seed);

/** Kedip: true selama 4 frame di jadwal yang berbeda tiap seed. */
export const isBlinking = (f: number, seed: number): boolean => {
  const period = 70 + Math.floor(rnd(`blink${seed}`) * 50);
  const phase = Math.floor(rnd(`blinkp${seed}`) * period);
  return (f + phase) % period < 4;
};
