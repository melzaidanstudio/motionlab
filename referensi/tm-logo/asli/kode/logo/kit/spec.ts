/**
 * Data logo + tata letak + alat ukur path. Semua resep membaca LogoSpec yang sama,
 * jadi logo pembeli cukup ditulis SATU kali (stories/<merek>.tsx).
 */
import { Easing, interpolate } from "remotion";

export type Finish = "metal" | "gloss" | "satin";

/** Satu keping logo = satu path SVG tertutup di kotak 0..200 x 0..200 (y ke bawah, seperti SVG biasa). */
export type LogoPart = {
  id: string;
  d: string;
  /** Warna di latar terang. */
  fill: string;
  /** Warna di latar gelap (versi "negatif" logo). */
  fillDark: string;
  /** Bahan di resep 3D. */
  finish?: Finish;
};

export type LogoSpec = {
  parts: LogoPart[];
  name: string;
  tagline: string;
  social: string;
  website: string;
  colors: {
    /** Latar gelap utama (resep garis). */
    dark: string;
    /** Latar terang (resep kepingan, kartu penutup). */
    paper: string;
    /** Tinta di latar terang. */
    ink: string;
    /** Aksen: ujung pena, kilau, garis. */
    accent: string;
    /** Teks di latar gelap. */
    light: string;
    /** Latar studio 3D. */
    studio: string;
  };
};

export const BOX = 200;

export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
export const ramp = (frame: number, a: number, b: number, ease: (t: number) => number = Easing.inOut(Easing.cubic)): number =>
  interpolate(frame, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const OUT_BACK = Easing.out(Easing.back(1.6));

/**
 * Tata letak bersama untuk 9:16, 1:1, 16:9. `size` = sisi kotak logo dalam px.
 * `lift` menggeser blok ke atas (0..1 dari sisa ruang) untuk resep yang butuh ruang di bawah (pantulan 3D).
 */
export const layout = (w: number, h: number, lift = 0) => {
  if (w > h * 1.4) {
    // layar lebar (16:9): logo di kiri, nama + tagline di kanan, rata kiri
    const size = h * 0.5;
    const nameSize = size * 0.2;
    const tagSize = Math.max(size * 0.07, 34);
    const gap = size * 0.12;
    const textW = nameSize * 5.4;
    const left = (w - (size + gap + textW)) / 2;
    const cy = h / 2;
    return {
      size, nameSize, tagSize,
      cx: left + size / 2, cy,
      logoLeft: left, logoTop: cy - size / 2,
      nameY: cy - nameSize * 0.95, tagY: cy + nameSize * 0.45,
      textLeft: left + size + gap as number | undefined,
      unit: Math.min(w, h) / 1080, portrait: false,
    };
  }
  const size = Math.min(w * 0.56, h * 0.44);
  const nameSize = Math.max(size * 0.19, 64);
  const tagSize = Math.max(size * 0.07, 34);
  const gap = size * 0.1;
  const block = size + gap + nameSize * 1.25 + tagSize * 2;
  const top = (h - block) / 2 - lift * (h - block) * 0.5;
  return {
    size,
    nameSize,
    tagSize,
    cx: w / 2,
    cy: top + size / 2,
    logoLeft: w / 2 - size / 2,
    logoTop: top,
    nameY: top + size + gap,
    tagY: top + size + gap + nameSize * 1.25,
    /** Skala 1 px kanvas = berapa satuan desain (dasar 1080 lebar vertikal). */
    textLeft: undefined as number | undefined,
    unit: Math.min(w, h) / 1080,
    portrait: h > w,
  };
};

// ---------------- alat ukur path (pakai DOM browser, jalan saat render Remotion) ----------------

export type Sampler = {
  length: number;
  at: (t: number) => { x: number; y: number };
  bbox: { x: number; y: number; w: number; h: number; cx: number; cy: number };
};

const cache = new Map<string, Sampler>();

export const sampler = (d: string): Sampler => {
  const hit = cache.get(d);
  if (hit) return hit;
  const el = document.createElementNS("http://www.w3.org/2000/svg", "path");
  el.setAttribute("d", d);
  const length = el.getTotalLength();
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i <= 120; i++) {
    const p = el.getPointAtLength((length * i) / 120);
    x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y);
  }
  const s: Sampler = {
    length,
    at: (t) => {
      const p = el.getPointAtLength(clamp01(t) * length);
      return { x: p.x, y: p.y };
    },
    bbox: { x: x0, y: y0, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 },
  };
  cache.set(d, s);
  return s;
};
