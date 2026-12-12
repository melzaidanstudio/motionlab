/**
 * Token gaya Demo Aplikasi. Ganti objek THEME untuk merek lain: semua komponen kit membaca dari sini.
 *
 * - bg*: latar video (di luar HP).
 * - ui*: warna aplikasi di layar HP.
 * - phone*: bahan badan HP 3D.
 * Hindari warna khas aplikasi belanja/sosial nyata (oranye terang, hijau toko, gradasi pink-ungu-oranye).
 */
import { loadFont as loadSerif } from "@remotion/google-fonts/Fraunces";
import { loadFont as loadSans } from "@remotion/google-fonts/Manrope";

const serif = loadSerif("normal", { weights: ["500", "600", "700"], subsets: ["latin"] });
const serifItalic = loadSerif("italic", { weights: ["500", "600"], subsets: ["latin"] });
const sans = loadSans("normal", { weights: ["500", "600", "700", "800"], subsets: ["latin"] });

export const SERIF = serif.fontFamily;
export const SANS = sans.fontFamily;
export const fontsReady = (): Promise<unknown> =>
  Promise.all([serif.waitUntilDone(), serifItalic.waitUntilDone(), sans.waitUntilDone()]);

export const THEME = {
  // latar video
  bgTop: "#2a1533",
  bgBottom: "#140a1c",
  glowA: "#8b5fbf",
  glowB: "#f2c14e",
  yarn: "#c9a8e8",
  caption: "#fbf3e4",
  captionSoft: "#d9c7ea",
  // aplikasi
  paper: "#fbf6ee",
  card: "#ffffff",
  ink: "#2b1633",
  inkSoft: "#7a6684",
  line: "#eadfd3",
  primary: "#4b2357", // tombol utama (plum)
  primaryInk: "#fbf3e4",
  accent: "#f2c14e", // mentega: harga, badge
  accentInk: "#3a2110",
  success: "#4b2357",
  // badan HP
  phoneFrame: "#cbb8dc",
  phoneBack: "#a68cbd",
  phoneGlass: "#07060a",
} as const;

export type Theme = typeof THEME;

/** Warna rajutan per produk/varian (dipakai KnitBag dan latar foto produk). */
export const YARN = {
  plum: { body: "#6b3478", dark: "#4a2054", light: "#9a5aa8", bg: "#efe2f2", name: "Plum" },
  mentega: { body: "#efc152", dark: "#c7972a", light: "#f8dc8f", bg: "#fbf0d2", name: "Mentega" },
  langit: { body: "#7fa6dd", dark: "#567fb8", light: "#b4cdf0", bg: "#e3edf9", name: "Langit" },
  mawar: { body: "#e48aa0", dark: "#bf607a", light: "#f4b9c7", bg: "#fbe6ea", name: "Mawar" },
  krem: { body: "#eadbc2", dark: "#c6b291", light: "#f7efe1", bg: "#f5efe5", name: "Krem" },
  bata: { body: "#b9574a", dark: "#8f3b31", light: "#d98679", bg: "#f6e3df", name: "Bata" },
} as const;
export type YarnKey = keyof typeof YARN;

/** Layar logis 360x780 (dirender 2x supaya tajam). */
export const SCREEN_W = 360;
export const SCREEN_H = 780;
export const SCREEN_ZOOM = 2;

/** 189000 -> "Rp189.000" (titik ribuan, tanpa bergantung locale browser). */
export const rupiah = (n: number): string => "Rp" + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
