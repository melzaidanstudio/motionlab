/**
 * Kamera peta: kunci (frame, x, y, zoom) di koordinat dunia, diinterpolasi Catmull-Rom berwaktu
 * (tidak pernah berhenti mati; zoom diinterpolasi secara logaritmis supaya zoom-in terasa rata).
 *
 *   const KEYS = [pin(0, BANTEN, 540, 700, 3.2), { f: 90, x: 540, y: 960, s: 0.95 }, ...];
 *   const cam = camAt(KEYS, frame);           // { x, y, s }
 *   <World cam={cam}> ...lembar & peta... </World>
 *   const scr = toScreen(cam, titikDunia);    // untuk menaruh hal di lapisan layar
 *
 * Titik jangkar kamera di layar = (540, AY). AY = 800 (peta sedikit di atas, caption di bawah).
 * Tambahkan satu kunci sebelum frame 0 (mis. f: -40) supaya gerak sudah berjalan di frame 0.
 */
import type { P } from "./geo";
import { W } from "./palette";

export const AY = 800;

export type Key = { f: number; x: number; y: number; s: number };
export type Cam = { x: number; y: number; s: number };

/** Kunci kamera yang menaruh titik dunia p di posisi layar (sx, sy) pada zoom s. */
export const pin = (f: number, p: P, sx: number, sy: number, s: number): Key => ({ f, x: p.x - (sx - W / 2) / s, y: p.y - (sy - AY) / s, s });

export const camAt = (keys: Key[], f: number): Cam => {
  let i = 1;
  while (i < keys.length - 2 && f > keys[i + 1].f) i++;
  const k0 = keys[i - 1];
  const k1 = keys[i];
  const k2 = keys[i + 1];
  const k3 = keys[Math.min(keys.length - 1, i + 2)];
  const t = Math.max(0, Math.min(1, (f - k1.f) / (k2.f - k1.f)));
  const h = (a: number, b: number, c: number, d: number, fa: number, fb: number, fc: number, fd: number) => {
    const dt = fc - fb;
    const m1 = ((c - a) / (fc - fa)) * dt;
    const m2 = ((d - b) / (fd - fb)) * dt;
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * b + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * c + (t3 - t2) * m2;
  };
  const g = (sel: (k: Key) => number) => h(sel(k0), sel(k1), sel(k2), sel(k3), k0.f, k1.f, k2.f, k3.f);
  return { x: g((k) => k.x), y: g((k) => k.y), s: Math.exp(g((k) => Math.log(k.s))) };
};

/** Titik dunia -> titik layar. */
export const toScreen = (cam: Cam, p: P): P => ({ x: (p.x - cam.x) * cam.s + W / 2, y: (p.y - cam.y) * cam.s + AY });

/** Transform SVG untuk grup dunia. */
export const worldTransform = (cam: Cam) => `translate(${W / 2} ${AY}) scale(${cam.s}) translate(${-cam.x} ${-cam.y})`;
