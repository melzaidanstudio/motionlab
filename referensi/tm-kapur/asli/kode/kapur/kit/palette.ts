import { loadFont as loadCabinSketch } from "@remotion/google-fonts/CabinSketch";
import { loadFont as loadKalam } from "@remotion/google-fonts/Kalam";

/** Papan: hijau batu tulis, gelap di tepi. */
export const BOARD = {
  top: "#2C3F37",
  mid: "#243530",
  bottom: "#1B2925",
  edge: "#121C19",
};

/** Warna kapur. Sengaja agak pucat: kapur tidak pernah jenuh penuh. */
export const CHALK = {
  white: "#F1EFE4",
  yellow: "#F4D86A",
  blue: "#79C6EA",
  orange: "#F59A45",
  red: "#EE6F68",
  green: "#9DD48A",
  violet: "#BC9BE3",
  pink: "#F2A2BE",
};

export type ChalkColor = keyof typeof CHALK;

/** Kayu bingkai, rak kapur, penghapus. */
export const WOOD = { light: "#A9774A", mid: "#8A5B33", dark: "#5C3A1F" };
export const FELT = { face: "#4A4A4E", dusty: "#8D8D8A" };

/** Judul: huruf kapur berongga. Isi: tulisan tangan guru. */
export const HEAD = loadCabinSketch("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;
export const BODY = loadKalam("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;

export const W = 1080;
export const H = 1920;
export const FPS = 30;
