/**
 * Palet + huruf Poster Sinematik.
 * Judul: Cinzel (serif kapital) berisi gradasi GOLD/CREAM. Teks kecil & label: Montserrat.
 * Semua acak lewat hash(n) (deterministik), jangan Math.random.
 */
import { interpolateColors } from "remotion";
import { loadFont as loadCinzel } from "@remotion/google-fonts/Cinzel";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";

export const { fontFamily: SERIF } = loadCinzel("normal", { weights: ["600", "700", "800"], subsets: ["latin"] });
export const { fontFamily: SANS } = loadMontserrat("normal", { weights: ["500", "600", "700"], subsets: ["latin"] });

export const W = 1080;
export const H = 1920;

/** Deterministic pseudo-random 0..1 (no Math.random). */
export const hash = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Isi huruf judul (CSS background-clip:text). GOLD = kata kunci/angka, CREAM = baris pengantar. */
export const GOLD = "linear-gradient(180deg, #FFF3CF 0%, #F8D98E 38%, #E3A94F 62%, #F6D489 82%, #B87B33 100%)";
export const CREAM = "linear-gradient(180deg, #FFFFFF 0%, #FFF1E2 55%, #F4D6C4 100%)";

/** Warna lepas yang sering dipakai. */
export const P = {
  bg: "#1A0D24", // latar AbsoluteFill
  gold: "#F8D98E",
  goldLight: "#FFF3CF",
  cream: "#FFEBD0",
  ink: "#2A1236", // teks gelap di atas emas
  silhouette: "#170C1D", // siluet terdekat
  silhouetteFar: "#2A1730",
  rim: "#FFC9B8", // cahaya tepi dari benda langit
  glowWarm: "#FFB37A",
  night: "#0A0418",
} as const;

/** 6 titik gradasi langit (atas -> cakrawala): [malam biasa, malam terang, malam pekat]. */
export const NIGHT = [
  ["#24104A", "#3A1C66", "#0B0420"],
  ["#4F2475", "#6A3290", "#170A36"],
  ["#A2468E", "#C45A9C", "#36185A"],
  ["#E57390", "#F48A9A", "#5E2A6C"],
  ["#FFA86E", "#FFBC7C", "#8A3E70"],
  ["#FFD49A", "#FFE2AE", "#A85C72"],
];
/** bright 0..1 = malam biasa -> malam terang; dark 0..1 = menuju malam pekat (twist). */
export const skyOf = (bright: number, dark = 0): string[] =>
  NIGHT.map(([a, b, d]) => interpolateColors(dark, [0, 1], [interpolateColors(bright, [0, 1], [a, b]), d]));

/** Langit siap pakai lain (6 warna atas -> cakrawala). */
export const SKY = {
  /** senja vulkanik / api */
  ember: ["#1A0620", "#3A0E36", "#7A2440", "#C4482E", "#F07A38", "#FFB060"],
  /** fajar keemasan (matahari terbit) */
  dawn: ["#1E1446", "#3E2468", "#8C4A86", "#E2827C", "#FFB774", "#FFE0A6"],
  /** badai / laut gelap */
  storm: ["#0E0A1E", "#1C1636", "#352A55", "#4E3E6E", "#6E5A86", "#9A7EA0"],
};
