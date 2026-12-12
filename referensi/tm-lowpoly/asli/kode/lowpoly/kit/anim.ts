/**
 * Alat koreografi: semua gerak adalah fungsi murni dari nomor frame.
 */
import { Easing, interpolate } from "remotion";
import type { V3 } from "./geo";

type Key<T> = readonly [number, T];
export const IO = Easing.inOut(Easing.cubic);

/** Trek keyframe angka, tiap segmen ber-easing S. */
export const kf = (f: number, keys: readonly Key<number>[], ease = IO): number => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [a, va] = keys[i];
    const [b, vb] = keys[i + 1];
    if (f <= b) return interpolate(f, [a, b], [va, vb], { easing: ease, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  }
  return keys[keys.length - 1][1];
};

/** Trek keyframe titik 3D. */
export const kf3 = (f: number, keys: readonly Key<V3>[], ease = IO): V3 => [
  kf(f, keys.map(([t, v]) => [t, v[0]] as const), ease),
  kf(f, keys.map(([t, v]) => [t, v[1]] as const), ease),
  kf(f, keys.map(([t, v]) => [t, v[2]] as const), ease),
];

/** Benjolan 0..1..0 antara a dan b (langkah kaki, lompatan, kedipan panjang). */
export const bump = (f: number, a: number, b: number): number => (f <= a || f >= b ? 0 : Math.sin(((f - a) / (b - a)) * Math.PI));

/** Kedip singkat (3 frame) pada frame-frame yang disebut. */
export const blink = (f: number, at: readonly number[]): number => Math.max(0, ...at.map((t) => 1 - Math.abs(f - t) / 3));

/** Fase berulang 0..1 dengan periode p frame (gerak siklus: memetik, menyapu, mengaduk). */
export const cycle = (f: number, start: number, p: number): number => (((f - start) % p) + p) % p / p;
