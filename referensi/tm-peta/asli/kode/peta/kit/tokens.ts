import { loadFont as loadLexend } from "@remotion/google-fonts/Lexend";
import { loadFont as loadNunito } from "@remotion/google-fonts/Nunito";

/** Judul, tag, kartu: Lexend (huruf penunjuk arah yang bulat dan tegas). */
export const DISPLAY = loadLexend("normal", { weights: ["500", "700", "800"], subsets: ["latin"] }).fontFamily;
/** Nama air (sungai) ditulis miring, kebiasaan kartografi: Nunito italic. */
export const WATER = loadNunito("italic", { weights: ["700"], subsets: ["latin"] }).fontFamily;
/** Nama jalan dan isi kartu: Nunito. */
export const BODY = loadNunito("normal", { weights: ["600", "800", "900"], subsets: ["latin"] }).fontFamily;

export const W = 1080;
export const H = 1920;

/** Palet peta: kertas hangat, blok pastel, jalan putih bertepi, sungai biru muda. */
export const C = {
  paper: "#F3EEE2",
  paperDeep: "#E9E1CF",
  ink: "#2A2838",
  ink2: "#5E5A6E",
  ink3: "#9C97A8",
  white: "#FFFFFF",
  // jalan
  casing: "#D8C8AE",
  lane: "#FFFFFF",
  collector: "#FFFDF6",
  arterial: "#FFE3A3",
  arterialCasing: "#E2B65E",
  centerLine: "#F1C766",
  bridge: "#C9B597",
  // air & hijau
  water: "#A9D8EC",
  waterDeep: "#86C3DE",
  bank: "#CFE6C0",
  park: "#C3E2A9",
  parkDeep: "#9FCF85",
  tree: "#7DBE6A",
  treeDark: "#5EA352",
  trunk: "#9A7356",
  // blok (tanah kavling) dan bangunan
  blocks: ["#F7DCCB", "#E6DEF3", "#DCEBDA", "#F6E7BE", "#DDE7F3"],
  walls: ["#F2B9A0", "#C9B9E6", "#A9D3B3", "#EFCB7C", "#A9C3E6"],
  roofs: ["#FCE6DA", "#F1ECFB", "#E7F4E6", "#FFF3D2", "#EAF1FB"],
  // merek fiktif Kedai Teduh
  brand: "#1F7A6D",
  brandDark: "#155A50",
  brandSoft: "#CFEAE3",
  cream: "#FFF6E6",
  coffee: "#7A4B32",
  route: "#FF6B4A",
  routeDark: "#D9482A",
  radius: "#2FA894",
  house: "#5B6BD6",
  shadow: "rgba(70,55,40,0.20)",
} as const;
