import { Easing, interpolate } from "remotion";

/** 0..1 saat frame bergerak dari a ke b, dengan easing S. */
export const ramp = (frame: number, a: number, b: number, ease = Easing.inOut(Easing.cubic)): number =>
  interpolate(frame, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

/** Opasitas beat untuk dissolve: naik di awal, turun di akhir, selama `fade` frame. */
export const beatOpacity = (frame: number, from: number, to: number, fade = 12, isFirst = false, isLast = false): number => {
  const inn = isFirst ? 1 : ramp(frame, from, from + fade);
  const out = isLast ? 1 : 1 - ramp(frame, to - fade, to);
  return Math.min(inn, out);
};

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Gerak "hidup": bergelombang halus terus, tidak pernah berhenti mati. */
export const breathe = (frame: number, speed = 0.08, amp = 1): number => Math.sin(frame * speed) * amp;

/** Animasi "on twos/threes": frame dibulatkan supaya terasa digambar tangan. */
export const stepped = (frame: number, every: number): number => Math.floor(frame / every) * every;
