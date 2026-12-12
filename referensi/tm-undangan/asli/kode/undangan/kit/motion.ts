import { Easing, interpolate, random } from "remotion";

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/** 0..1 dari frame a ke b dengan easing (default: S lembut). */
export const prog = (f: number, a: number, b: number, ease: (t: number) => number = Easing.inOut(Easing.cubic)): number =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

export const easeOut = Easing.out(Easing.cubic);
export const easeIn = Easing.in(Easing.cubic);
export const easeBack = Easing.out(Easing.back(1.6));

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Angka acak 0..1 yang tetap (seed string). */
export const rnd = (seed: string | number): number => random(`undangan-${seed}`);

/** Interpolasi keyframe [frame, nilai] dengan easing S di tiap ruas. */
export const keyframes = (f: number, keys: readonly (readonly [number, number])[]): number => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f1, v1] = keys[i];
    const [f0, v0] = keys[i - 1];
    if (f <= f1) return lerp(v0, v1, prog(f, f0, f1));
  }
  return keys[keys.length - 1][1];
};

/** Kilau foil: posisi pita terang 0..1 yang menyapu dari kiri ke kanan mulai frame `start`, ulang tiap `period`. */
export const glintPos = (f: number, start: number, period = 150, sweep = 40): number => {
  if (f < start) return -0.5;
  const local = (f - start) % period;
  return local > sweep ? 1.6 : lerp(-0.4, 1.4, Easing.inOut(Easing.sin)(local / sweep));
};
