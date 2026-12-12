/**
 * Palet Neon Retro 80-an. Semua warna dalam satu tempat supaya cerita baru tetap satu rasa.
 * Aturan: isian (fill) selalu gelap (INK*), cahaya hanya datang dari garis neon dan papan nama.
 */
export const C = {
  // langit: indigo di atas, magenta di cakrawala
  skyTop: "#0d0730",
  skyMid: "#2a0c5e",
  skyLow: "#b3147a",
  skyGlow: "#ff4fa3",
  // isian gelap
  ink: "#07041a",
  ink2: "#120b33",
  ink3: "#1d1248",
  glass: "#2a1840", // tabung neon yang mati
  // tabung neon
  cyan: "#29f0ff",
  magenta: "#ff2bd6",
  pink: "#ff5fa8",
  violet: "#8f5bff",
  amber: "#ffab3d",
  yellow: "#ffe14f",
  red: "#ff3150",
  mint: "#45ffbf",
  white: "#fff3fb",
  // kulit dan kertas (diterangi neon)
  paper: "#e9ddf2",
  paperDim: "#a493b8",
  box: "#3d2531",
  boxTop: "#563443",
} as const;

const hex = (h: string): [number, number, number] => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** Campur dua warna hex, t = 0..1. */
export const mix = (a: string, b: string, t: number): string => {
  const A = hex(a);
  const B = hex(b);
  const c = A.map((v, i) => Math.round(v + (B[i] - v) * t));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
};

/** Inti tabung yang hampir putih: dipakai di tengah garis neon. */
export const hot = (c: string): string => mix(c, "#ffffff", 0.62);
