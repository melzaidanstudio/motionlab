/**
 * Waktu dan gerak gaya Flanel Jahit.
 * Semua gerak memakai frame "on twos" (dibulatkan ke kelipatan 2) supaya terasa stop-motion,
 * ditambah getar kecil per gambar (jitter) seperti boneka yang dipindah tangan tiap jepretan.
 */
import { Easing, interpolate, random } from "remotion";

export type V3 = [number, number, number];
/** Kunci animasi: [frame, nilai]. */
export type Key = readonly [number, number];

export const FPS = 30;
export const W = 1080;
export const H = 1920;

/** Frame stop-motion: dibulatkan ke kelipatan `every` (default 2 = on twos). */
export const twos = (frame: number, every = 2): number => Math.floor(frame / every) * every;

const EASE = Easing.inOut(Easing.cubic);

/** 0..1 dari frame a ke b dengan easing S. */
export const ramp = (f: number, a: number, b: number, ease: (t: number) => number = EASE): number =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/** Nilai dari daftar kunci, ber-easing antar kunci (tahan di ujung). */
export const kf = (f: number, keys: readonly Key[], ease: (t: number) => number = EASE): number => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [fa, va] = keys[i];
    const [fb, vb] = keys[i + 1];
    if (f <= fb) return lerp(va, vb, ramp(f, fa, fb, ease));
  }
  return keys[keys.length - 1][1];
};

/** Versi 3D dari kf: kunci [frame, [x,y,z]]. */
export const kf3 = (f: number, keys: readonly (readonly [number, V3])[], ease: (t: number) => number = EASE): V3 => [
  kf(f, keys.map(([k, v]) => [k, v[0]] as const), ease),
  kf(f, keys.map(([k, v]) => [k, v[1]] as const), ease),
  kf(f, keys.map(([k, v]) => [k, v[2]] as const), ease),
];

/** Getar stop-motion: angka kecil acak yang berganti tiap gambar (tiap 2 frame). */
export const jit = (seed: string | number, frame: number, amp = 1): number =>
  (random(`${seed}-${twos(frame)}`) - 0.5) * 2 * amp;

export const jit3 = (seed: string, frame: number, amp: number): V3 => [
  jit(seed + "x", frame, amp),
  jit(seed + "y", frame, amp * 0.4),
  jit(seed + "z", frame, amp),
];

/** Lonjakan 0->1->0 (pop) antara a dan b. */
export const bump = (f: number, a: number, b: number): number => {
  if (f <= a || f >= b) return 0;
  return Math.sin(((f - a) / (b - a)) * Math.PI);
};

/** Muncul dengan pantulan kecil: 0 -> 1.12 -> 1. */
export const popIn = (f: number, a: number, dur = 8): number => {
  if (f <= a) return 0;
  const t = Math.min(1, (f - a) / dur);
  return t < 0.6 ? (t / 0.6) * 1.12 : 1.12 - ((t - 0.6) / 0.4) * 0.12;
};
