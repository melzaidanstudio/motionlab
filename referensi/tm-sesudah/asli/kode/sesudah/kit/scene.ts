import React from "react";
import { lerp, clamp01, rnd } from "./motion";

/**
 * KONTRAK ADEGAN. Tiap adegan sebelum-sesudah punya dua lapisan dengan ukuran sama.
 * Slider, SplitWipe, dan Split hanya tahu kontrak ini, jadi adegan baru (salon, mobil,
 * dapur, taman) cukup memenuhi Scene lalu langsung bisa dipakai semua efek.
 */
export type LayerProps = { frame: number; w: number; h: number };
export interface Scene {
  w: number;
  h: number;
  before: React.FC<LayerProps>;
  after: React.FC<LayerProps>;
}

/**
 * Adegan yang bisa BERUBAH sedikit demi sedikit (t: 0 = sebelum, 1 = sesudah).
 * Dari komponen ini dibuat Scene otomatis (before = t0, after = t1), sekaligus bisa
 * dipakai untuk varian transformasi (barang bergerak sendiri ke tempatnya).
 */
export type MorphProps = { frame: number; w: number; h: number; t: number };
export const sceneFromMorph = (Comp: React.FC<MorphProps>, w: number, h: number): Scene => ({
  w,
  h,
  before: (p) => React.createElement(Comp, { ...p, t: 0 }),
  after: (p) => React.createElement(Comp, { ...p, t: 1 }),
});

/* ---------- TidyMotion: barang terbang rapi ke tempatnya ---------- */

/** Pose satu barang: posisi, putaran (derajat), skala, opasitas. */
export type Pose = { x: number; y: number; r?: number; s?: number; o?: number };

/**
 * Progres lokal barang ke-i dari n, dengan jeda (stagger) supaya barang bergerak bergantian,
 * bukan serentak. Hasil 0..1 dengan easing keluar-masuk.
 */
export const tidyProgress = (t: number, i: number, n: number, stagger = 0.55) => {
  const span = 1 - stagger;
  const start = n <= 1 ? 0 : (stagger * i) / (n - 1);
  const p = clamp01((t - start) / span);
  return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
};

/**
 * Transform SVG dari pose berantakan ke pose rapi. Barang melompat dalam busur (arc px),
 * berputar ke tegak, dan sedikit "mendarat" (squash) di akhir.
 */
export const tidyTransform = (messy: Pose, neat: Pose, p: number, arc = 120) => {
  const x = lerp(messy.x, neat.x, p);
  const y = lerp(messy.y, neat.y, p) - Math.sin(Math.PI * p) * arc;
  const r = lerp(messy.r ?? 0, neat.r ?? 0, p);
  const s = lerp(messy.s ?? 1, neat.s ?? 1, p);
  const land = p > 0.85 && p < 1 ? 1 - Math.sin(((p - 0.85) / 0.15) * Math.PI) * 0.06 : 1;
  return `translate(${x} ${y}) rotate(${r}) scale(${s * (2 - land)} ${s * land})`;
};

export const tidyOpacity = (messy: Pose, neat: Pose, p: number) => lerp(messy.o ?? 1, neat.o ?? 1, p);

/** Bintik debu melayang (hanya saat kotor). */
export const dustSpecks = (n: number, w: number, h: number, seed: string) =>
  new Array(n).fill(0).map((_, i) => ({
    x: rnd(`${seed}x${i}`) * w,
    y: rnd(`${seed}y${i}`) * h,
    r: 1.5 + rnd(`${seed}r${i}`) * 3,
    ph: rnd(`${seed}p${i}`) * 6.28,
  }));
