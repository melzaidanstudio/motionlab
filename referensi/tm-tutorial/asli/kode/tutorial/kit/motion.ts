import { Easing, interpolate } from "remotion";
import { Rect, VIEW } from "./tokens";

export const EASE = {
  /** gerak kamera & kursor: mulai pelan, sampai pelan */
  move: Easing.bezier(0.62, 0, 0.28, 1),
  out: Easing.out(Easing.cubic),
  back: Easing.out(Easing.back(1.7)),
  inOut: Easing.inOut(Easing.cubic),
};

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** 0..1 saat frame bergerak dari a ke b. */
export const ramp = (f: number, a: number, b: number, ease = EASE.inOut): number =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

/** Muncul di a, hilang di b, dengan fade `fade` frame. */
export const visible = (f: number, a: number, b: number, fade = 8): number =>
  Math.min(ramp(f, a, a + fade, EASE.out), 1 - ramp(f, b - fade, b));

/** Tekanan klik 0..1..0 selama `len` frame mulai `at`. */
export const press = (f: number, at: number, len = 10): number => {
  const t = (f - at) / len;
  return t < 0 || t > 1 ? 0 : Math.sin(t * Math.PI);
};

export const lerpRect = (a: Rect, b: Rect, t: number): Rect => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  w: lerp(a.w, b.w, t),
  h: lerp(a.h, b.h, t),
});

/* ------------------------------------------------------------------ */
/* Kamera ZoomTo                                                       */
/* ------------------------------------------------------------------ */

/** Kamera: titik pusat (koordinat desktop) dan skala. */
export type Cam = { x: number; y: number; s: number };
/** Kunci kamera: kamera TIBA di `at`, bergerak selama `dur` frame sebelumnya. */
export type CamKey = Cam & { at: number; dur?: number };

export const camAt = (keys: CamKey[], f: number): Cam => {
  let cur: Cam = { x: keys[0].x, y: keys[0].y, s: keys[0].s };
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    const start = k.at - (k.dur ?? 24);
    if (f <= start) break;
    const t = ramp(f, start, k.at, EASE.move);
    cur = {
      x: lerp(cur.x, k.x, t),
      y: lerp(cur.y, k.y, t),
      // zoom di ruang log supaya terasa rata
      s: Math.exp(lerp(Math.log(cur.s), Math.log(k.s), t)),
    };
    if (t < 1) break;
  }
  return cur;
};

/** Titik desktop -> titik kanvas (layar video), untuk viewport `view`. */
export const project = (cam: Cam, p: { x: number; y: number }, view: Rect = VIEW) => ({
  x: view.x + view.w / 2 + (p.x - cam.x) * cam.s,
  y: view.y + view.h / 2 + (p.y - cam.y) * cam.s,
});

export const projectRect = (cam: Cam, r: Rect, view: Rect = VIEW): Rect => {
  const p = project(cam, r, view);
  return { x: p.x, y: p.y, w: r.w * cam.s, h: r.h * cam.s };
};

/* ------------------------------------------------------------------ */
/* Jalur kursor                                                        */
/* ------------------------------------------------------------------ */

/**
 * Kunci kursor: kursor TIBA di (x,y) pada `at`, berangkat `dur` frame sebelumnya.
 * `bend` melengkungkan jalur (positif = belok kanan), seperti tangan memegang mouse.
 */
export type CursorKey = { at: number; x: number; y: number; dur?: number; bend?: number };

export const cursorAt = (keys: CursorKey[], f: number) => {
  let x = keys[0].x;
  let y = keys[0].y;
  let moving = 0;
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    const start = k.at - (k.dur ?? 20);
    if (f <= start) break;
    const t = ramp(f, start, k.at, EASE.move);
    const dx = k.x - x;
    const dy = k.y - y;
    const bend = k.bend ?? 0.18;
    const cx = (x + k.x) / 2 - dy * bend;
    const cy = (y + k.y) / 2 + dx * bend;
    const u = 1 - t;
    const nx = u * u * x + 2 * u * t * cx + t * t * k.x;
    const ny = u * u * y + 2 * u * t * cy + t * t * k.y;
    moving = t < 1 ? Math.sin(t * Math.PI) : 0;
    x = nx;
    y = ny;
    if (t < 1) break;
  }
  // jitter tangan kecil supaya kursor tidak mati saat diam
  const idle = 1 - moving;
  x += Math.sin(f * 0.11) * 1.6 * idle;
  y += Math.cos(f * 0.09) * 1.3 * idle;
  return { x, y, moving };
};

/* ------------------------------------------------------------------ */
/* Ketik                                                               */
/* ------------------------------------------------------------------ */

/** Teks yang sudah terketik pada frame f: satu huruf tiap `every` frame mulai `at`. */
export const typed = (text: string, at: number, every: number, f: number): string => {
  if (f < at) return "";
  const n = Math.min(text.length, Math.floor((f - at) / every) + 1);
  return text.slice(0, n);
};

/** Daftar tombol yang ditekan untuk teks itu (untuk Keystrokes). */
export const keysOf = (text: string, at: number, every: number): KeyPress[] =>
  text.split("").map((ch, i) => ({ at: at + i * every, label: ch.toUpperCase() }));

export type KeyPress = { at: number; label: string; kind?: "key" | "click" };

/** Format Rupiah Indonesia: 129500 -> "Rp129.500". */
export const rp = (n: number): string => "Rp" + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
