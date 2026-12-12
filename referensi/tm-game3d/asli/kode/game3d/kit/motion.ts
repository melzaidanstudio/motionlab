/**
 * Helper gerak gaya Karakter 3D Game. Semua dari nomor frame, tanpa Math.random().
 * Akting game: pose ditahan sebentar lalu pindah cepat dengan easing (sedikit kaku, seperti cutscene game lama).
 */
import { Easing, interpolate } from "remotion";

export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const mix3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

export const easeInOut = Easing.inOut(Easing.cubic);
export const easeOut = Easing.out(Easing.cubic);
export const easeBack = Easing.out(Easing.back(2.2));

/** 0..1 saat frame bergerak dari a ke b. */
export const ramp = (f: number, a: number, b: number, ease = easeInOut) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

/** Naik di a..a+inn, tahan, turun di b-out..b. */
export const hold = (f: number, a: number, b: number, inn = 6, out = 6, ease = easeInOut) =>
  Math.min(ramp(f, a, a + inn, ease), 1 - ramp(f, b - out, b, ease));

/** Pantulan per siklus (0..1..0) selama n kali, panjang tiap siklus `len` frame. */
export const bounce = (f: number, start: number, len: number, n = 1) => {
  const t = f - start;
  if (t < 0 || t > len * n) return 0;
  return Math.sin(((t % len) / len) * Math.PI);
};

/** Kedip mata: true selama 3 frame tiap ~3-4 detik, beda tiap tokoh (seed). */
export const blinkAt = (f: number, seed: number) => {
  const period = 97 + (seed * 37) % 41;
  return (f + seed * 23) % period < 3;
};

/** Getar (gemetar takut / tawa): -1..1 cepat, deterministik. */
export const shiver = (f: number, speed = 2.3, seed = 0) => Math.sin(f * speed + seed) * 0.6 + Math.sin(f * speed * 1.7 + seed * 2) * 0.4;

/** Lompatan parabola dari a ke b dengan puncak `h` di atas garis lurus. */
export const jumpArc = (t: number, a: V3, b: V3, h: number): V3 => {
  const p = mix3(a, b, t);
  return [p[0], p[1] + 4 * h * t * (1 - t), p[2]];
};
