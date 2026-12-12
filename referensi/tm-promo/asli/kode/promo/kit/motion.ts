import { Easing, interpolate, spring } from "remotion";

export const FPS = 30;
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** 0..1 dari frame a ke b. */
export const ramp = (f: number, a: number, b: number, ease = Easing.inOut(Easing.cubic)) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

/**
 * POP: muncul dengan lewat-batas (overshoot) khas label harga. t = frame sejak mulai.
 * Hasil 0 -> ~1.15 -> 1.
 */
export const pop = (t: number, damping = 9, stiffness = 190) =>
  t < 0 ? 0 : spring({ frame: t, fps: FPS, config: { damping, stiffness, mass: 0.8 } });

/** Spring kalem tanpa lewat-batas (untuk geser masuk kartu). */
export const glide = (t: number, damping = 18, stiffness = 120) =>
  t < 0 ? 0 : spring({ frame: t, fps: FPS, config: { damping, stiffness, mass: 1 } });

/**
 * SLAP: stiker ditempel keras. Mulai besar dan miring di "udara", jatuh ke tempat,
 * sedikit memantul. Kembalikan skala, rotasi tambahan, dan tinggi bayangan.
 */
export const slap = (t: number) => {
  if (t < 0) return { scale: 0, rot: 0, lift: 1, visible: false };
  const s = spring({ frame: t, fps: FPS, config: { damping: 11, stiffness: 260, mass: 0.6 } });
  return { scale: interpolate(s, [0, 1], [2.1, 1]), rot: interpolate(s, [0, 1], [-24, 0]), lift: 1 - s, visible: true };
};

/** Getaran sesaat (layar "dihantam") selama `dur` frame sesudah t=0. */
export const shake = (t: number, amp = 14, dur = 10) => {
  if (t < 0 || t > dur) return { x: 0, y: 0 };
  const k = 1 - t / dur;
  return { x: Math.sin(t * 2.7) * amp * k, y: Math.cos(t * 3.3) * amp * 0.7 * k };
};

/**
 * Pendulum: sudut (derajat) benda tergantung yang ikut bergoyang saat titik gantungnya bergerak.
 * `xAt(f)` = posisi x titik gantung di frame f. Disimulasikan dari frame `from` (benda diam di sana).
 * Deterministik: hanya bergantung pada nomor frame.
 */
export const pendulum = (xAt: (f: number) => number, frame: number, opts: { from?: number; period?: number; damping?: number; gain?: number; kick?: number; limit?: number } = {}) => {
  // period dalam frame; damping per frame; gain = 1/panjang tali (px).
  const { period = 34, damping = 0.09, gain = 1 / 260, kick = 0, limit = 14 } = opts;
  const from = Math.max(1, opts.from ?? frame - 140);
  const w = (2 * Math.PI) / period;
  let th = (kick * Math.PI) / 180;
  let om = 0;
  for (let f = from; f < frame; f++) {
    // percepatan titik gantung (px/frame^2) mendorong benda ke arah berlawanan
    const a = xAt(f + 1) - 2 * xAt(f) + xAt(f - 1);
    const acc = -w * w * Math.sin(th) - damping * om - a * gain;
    om += acc;
    th += om;
  }
  const deg = (th * 180) / Math.PI;
  // batas lunak: makin jauh makin berat, tidak pernah lewat `limit`
  return limit * Math.tanh(deg / limit);
};

/** Random deterministik 0..1 dari bilangan bulat. */
export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
