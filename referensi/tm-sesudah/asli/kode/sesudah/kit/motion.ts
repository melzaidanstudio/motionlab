import { Easing, interpolate, random, spring } from "remotion";

export const FPS = 30;
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** 0..1 dari frame a ke b, easing S. */
export const ramp = (f: number, a: number, b: number, ease = Easing.inOut(Easing.cubic)) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

/** Muncul dengan sedikit lewat-batas (chip, stiker). t = frame sejak mulai. */
export const pop = (t: number, damping = 10, stiffness = 200) =>
  t < 0 ? 0 : spring({ frame: t, fps: FPS, config: { damping, stiffness, mass: 0.7 } });

/** Spring kalem untuk handle slider yang "menjepret" ke tengah. */
export const snap = (t: number) => (t < 0 ? 0 : spring({ frame: t, fps: FPS, config: { damping: 12, stiffness: 140, mass: 0.9 } }));

/** Gerak hidup kecil supaya tidak ada yang diam mati. */
export const wobble = (frame: number, speed = 0.09, amp = 1, phase = 0) => Math.sin(frame * speed + phase) * amp;

/**
 * Keyframe sederhana: [[frame, nilai], ...] dengan easing S di tiap ruas.
 * Dipakai untuk jalur handle slider dan tangan.
 */
export const keys = (f: number, ks: Array<[number, number]>, ease = Easing.inOut(Easing.cubic)) =>
  interpolate(
    f,
    ks.map((k) => k[0]),
    ks.map((k) => k[1]),
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease },
  );

/** Angka acak tetap dari seed (bukan Math.random). */
export const rnd = (seed: string | number) => random(seed);

/**
 * Poligon (titik px) untuk sisi KANAN sebuah garis potong yang lewat (cx, cy)
 * dan miring `tilt` derajat dari vertikal (positif = atas condong ke kanan).
 * Dipakai Slider, SplitWipe, dan transisi.
 */
export const rightOfLine = (w: number, h: number, cx: number, cy: number, tilt: number) => {
  const k = Math.tan((tilt * Math.PI) / 180);
  const xt = cx + (cy - 0) * k; // garis condong: makin ke atas makin ke kanan bila tilt > 0
  const xb = cx - (h - cy) * k;
  const m = 4000;
  return `polygon(${xt}px 0px, ${w + m}px 0px, ${w + m}px ${h}px, ${xb}px ${h}px)`;
};

/** Pasangan rightOfLine: sisi KIRI garis. */
export const leftOfLine = (w: number, h: number, cx: number, cy: number, tilt: number) => {
  const k = Math.tan((tilt * Math.PI) / 180);
  const xt = cx + cy * k;
  const xb = cx - (h - cy) * k;
  const m = 4000;
  return `polygon(${-m}px 0px, ${xt}px 0px, ${xb}px ${h}px, ${-m}px ${h}px)`;
};

/** x garis potong di ketinggian y (pasangan dari rightOfLine). */
export const lineXAt = (cx: number, cy: number, tilt: number, y: number) => cx + (cy - y) * Math.tan((tilt * Math.PI) / 180);
