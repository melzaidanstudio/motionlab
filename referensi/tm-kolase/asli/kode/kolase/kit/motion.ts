import { Easing, interpolate, random, spring } from "remotion";

/**
 * Gerak stop-motion: semua animasi dihitung dari frame yang dibulatkan ke kelipatan 2
 * ("on twos"), dan tiap potongan kertas bergetar sedikit tiap 2 frame (tangan animator
 * menyentuhnya). Semua acak dari random(seed), tidak pernah Math.random().
 */
export const twos = (f: number) => Math.floor(f / 2) * 2;

export const rnd = (seed: string, i = 0) => random(`${seed}#${i}`);
export const rr = (seed: string, i: number, a: number, b: number) => a + (b - a) * rnd(seed, i);
export const pick = <T,>(arr: readonly T[], seed: string, i = 0): T => arr[Math.floor(rnd(seed, i) * arr.length) % arr.length];

/** Getar stop-motion: offset kecil yang berganti tiap 2 frame. amp dalam px. */
export const jitter = (frame: number, seed: string, amp = 1) => {
  const s = Math.floor(frame / 2);
  return {
    x: (rnd(seed, s * 3) - 0.5) * 2 * amp,
    y: (rnd(seed, s * 3 + 1) - 0.5) * 2 * amp,
    r: (rnd(seed, s * 3 + 2) - 0.5) * amp * 0.6,
  };
};

/** 0..1 dengan easing, dihitung on twos. */
export const step = (frame: number, a: number, b: number, ease = Easing.inOut(Easing.cubic)) =>
  interpolate(twos(frame), [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

/** 0..1 halus (untuk kamera). */
export const smooth = (frame: number, a: number, b: number, ease = Easing.inOut(Easing.cubic)) =>
  interpolate(frame, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * "Tempel!": benda dijatuhkan ke kertas. Mulai terangkat (besar, bayangan jauh, miring),
 * lalu menghantam kertas dengan sedikit pantulan. Hasil:
 *  vis   sudah muncul?
 *  s     skala
 *  rot   tambahan putar (derajat)
 *  lift  0 = menempel, 1 = terangkat tinggi (untuk bayangan)
 */
export const slap = (frame: number, at: number, seed = "s", fps = 30) => {
  const f = twos(frame) - at;
  if (f < 0) return { vis: false, s: 1, rot: 0, lift: 1 };
  const sp = spring({ frame: f, fps, config: { damping: 11, stiffness: 260, mass: 0.7 } });
  const s = 1 + 0.42 * (1 - sp);
  const rot = (rnd(seed, 99) - 0.5) * 18 * (1 - sp);
  const lift = Math.max(0, 1 - sp);
  return { vis: true, s, rot, lift };
};

/** Benda bergetar keras (jam weker berdering), on twos. */
export const shake = (frame: number, seed: string, amp: number) => {
  const s = Math.floor(frame / 2);
  return { x: (rnd(seed, s) - 0.5) * 2 * amp, r: (rnd(seed, s + 500) - 0.5) * amp * 1.4 };
};
