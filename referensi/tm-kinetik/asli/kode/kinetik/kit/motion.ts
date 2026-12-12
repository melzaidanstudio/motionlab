import { Easing, interpolate, random } from "remotion";

export const clamp01 = (t: number): number => Math.max(0, Math.min(1, t));

/** Easing standar gaya ini. Tidak ada gerak linear, tidak ada potong keras. */
export const E = {
  /** Hentakan masuk: cepat lalu mengendap. */
  slam: Easing.out(Easing.exp),
  /** Masuk dengan sedikit lewat lalu kembali (overshoot). */
  pop: Easing.out(Easing.back(1.7)),
  /** Perpindahan kamera dan bentuk: S lembut. */
  move: Easing.inOut(Easing.cubic),
  /** Keluar: pelan lalu cepat. */
  exit: Easing.in(Easing.cubic),
  soft: Easing.out(Easing.cubic),
};

/** 0..1 saat frame bergerak dari a ke b. */
export const ramp = (f: number, a: number, b: number, ease: (t: number) => number = E.move): number =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/**
 * Guncangan setelah hentakan: sinus yang meluruh. `hits` = frame-frame hentakan.
 * Mengembalikan pergeseran {x,y} dalam px layar.
 */
export const shake = (f: number, hits: number[], amp = 18): { x: number; y: number } => {
  let x = 0;
  let y = 0;
  for (const h of hits) {
    const d = f - h;
    if (d < 0 || d > 14) continue;
    const k = Math.exp(-d / 3.2) * amp;
    x += Math.sin(d * 2.1 + h) * k * 0.6;
    y += Math.cos(d * 2.7 + h) * k;
  }
  return { x, y };
};

/** Angka acak tetap dari seed (bukan Math.random). Rentang -1..1. */
export const rnd = (seed: string): number => random(seed) * 2 - 1;

/** Kunci kamera: posisi pusat dunia (x,y), zoom z, putar r (derajat), miring 3D tilt (derajat). */
export type CamKey = { f: number; x: number; y: number; z: number; r?: number; tilt?: number };
export type Cam = { x: number; y: number; z: number; r: number; tilt: number };

/**
 * Kamera dari daftar kunci. Di antara dua kunci dipakai easing S, jadi kamera selalu
 * mempercepat dan memperlambat sendiri. Kunci berurutan menurut f.
 */
export const camAt = (f: number, keys: CamKey[]): Cam => {
  const k0 = keys[0];
  if (f <= k0.f) return { x: k0.x, y: k0.y, z: k0.z, r: k0.r ?? 0, tilt: k0.tilt ?? 0 };
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (f <= b.f) {
      const t = ramp(f, a.f, b.f, E.move);
      // zoom diinterpolasi logaritmik supaya tarikan mundur terasa rata
      const z = Math.exp(lerp(Math.log(a.z), Math.log(b.z), t));
      return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z, r: lerp(a.r ?? 0, b.r ?? 0, t), tilt: lerp(a.tilt ?? 0, b.tilt ?? 0, t) };
    }
  }
  const l = keys[keys.length - 1];
  return { x: l.x, y: l.y, z: l.z, r: l.r ?? 0, tilt: l.tilt ?? 0 };
};
