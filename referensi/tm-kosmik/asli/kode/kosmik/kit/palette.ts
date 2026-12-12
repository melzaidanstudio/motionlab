/**
 * Palet + huruf Explainer Datar Kosmik.
 * - Judul/teks VO: Baloo 2 ExtraBold (bulat, tebal) putih dengan bayangan tinta nila; kata kunci warna MADU.
 * - Teks kecil (label, sumber, merek): Nunito.
 * - Semua "acak" lewat hash(n), jangan Math.random.
 */
import { interpolateColors } from "remotion";
import { loadFont as loadBaloo } from "@remotion/google-fonts/Baloo2";
import { loadFont as loadNunito } from "@remotion/google-fonts/Nunito";

export const { fontFamily: ROUND } = loadBaloo("normal", { weights: ["700", "800"], subsets: ["latin"] });
export const { fontFamily: SMALL } = loadNunito("normal", { weights: ["700", "800", "900"], subsets: ["latin"] });

export const W = 1080;
export const H = 1920;

/** Deterministik 0..1 (pengganti Math.random). */
export const hash = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const mix = (a: string, b: string, t: number) => interpolateColors(Math.max(0, Math.min(1, t)), [0, 1], [a, b]);

/** Warna inti. Ruang angkasa nila-plum, cahaya koral-madu, aksen mint. */
export const K = {
  // angkasa (atas -> bawah)
  space0: "#0B0A2E",
  space1: "#1E1257",
  space2: "#3A1872",
  space3: "#5C1F7E",
  nebulaPink: "#E2489A",
  nebulaMint: "#2ED3B7",
  nebulaBlue: "#3D6BFF",
  star: "#FFF4DD",
  // matahari
  sunCore: "#FFF8D6",
  sunMid: "#FFCB47",
  sunEdge: "#FF7A3D",
  sunGlow: "#FF9A4A",
  // bumi
  ocean0: "#38D1E0",
  ocean1: "#1F7FC2",
  ocean2: "#173E8A",
  land0: "#A6EB6E",
  land1: "#4FBF5A",
  cloud: "#FFFFFF",
  night: "#120C38",
  // teks
  ink: "#1A0F45", // bayangan teks & pupil
  honey: "#FFD24A", // kata kunci
  coral: "#FF6F61",
  mint: "#5EF2C6",
  white: "#FFFFFF",
  // siang (pantai)
  day0: "#3FA9FF",
  day1: "#8FD8FF",
  day2: "#FFE7B8",
  sea0: "#22B8D6",
  sea1: "#127FB8",
  sand0: "#FFD99A",
  sand1: "#F2B66E",
} as const;

/** Warna tubuh tokoh Bulet: [terang, dasar, gelap]. Tambah warna baru dengan pola yang sama. */
export const BODY = {
  persik: ["#FFC6A8", "#FF9A76", "#E06A55"],
  mint: ["#B8FFE6", "#5EE0B8", "#2AA88C"],
  lila: ["#E2CCFF", "#B28BFF", "#7D58D6"],
  madu: ["#FFF0A8", "#FFD24A", "#E0A21E"],
  langit: ["#C9EDFF", "#6CC6FF", "#3A8AD6"],
} as const;
export type BodyColor = keyof typeof BODY;
