/**
 * Palet, ukuran kanvas, dan huruf Papan Tulis Tangan.
 *
 * Aturan warna: hampir semua gambar memakai tinta HITAM. Warna (INK.red/blue/green/orange) hanya aksen kecil:
 * satu benda atau satu kata per layar. Papan selalu putih bersih; jangan beri latar berwarna.
 */
import { loadFont as loadMali } from "@remotion/google-fonts/Mali";
import { loadFont as loadPatrick } from "@remotion/google-fonts/PatrickHand";

/** Mali 700: huruf spidol rapi untuk teks besar (caption VO, judul). */
export const MARKER = loadMali("normal", { weights: ["600", "700"], subsets: ["latin"] }).fontFamily;
/** Patrick Hand: label kecil di gambar (nama tokoh, angka kecil, keterangan). */
export const NOTE = loadPatrick("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;

export const W = 1080;
export const H = 1920;

/** Tinta spidol papan tulis. */
export const INK = {
  black: "#1B1D21",
  gray: "#6B7078",
  red: "#E0402F",
  blue: "#2467D6",
  green: "#2E9B57",
  orange: "#F08A1C",
  yellow: "#F5C518",
} as const;
export type InkName = keyof typeof INK;

/** Papan putih: sedikit dingin di tengah, sedikit abu di tepi (pantulan lampu). */
export const BOARD = {
  base: "#FBFBF9",
  sheen: "#FFFFFF",
  edge: "#E9EAE8",
  ghost: "#C9CCCF",
  frame: "#B9BEC4",
  frameDark: "#8E949B",
};

/** Kulit dan lengan baju tangan penggambar. Ganti `SKIN` untuk warna kulit lain (lihat SKIN_TAN). */
export const SKIN = {
  base: "#E7B595",
  light: "#F6D4BE",
  mid: "#D99E7D",
  shade: "#B97A5B",
  deep: "#8E5640",
  nail: "#F0C9B6",
  nailTip: "#FBEAE0",
  line: "#9C6248",
};
export type Skin = typeof SKIN;
export const SKIN_TAN: Skin = {
  base: "#C98E68",
  light: "#E2AE8A",
  mid: "#B97D58",
  shade: "#9A6142",
  deep: "#6E4130",
  nail: "#E2B39C",
  nailTip: "#F1D6C7",
  line: "#7E4C35",
};
export const SLEEVE = { base: "#2F4A6B", light: "#46658A", dark: "#1F3350" };

/** Badan spidol (abu muda); ujung + tutup belakang memakai warna tinta yang sedang dipakai. */
export const MARKER_BODY = { light: "#FAFBFC", mid: "#DADDE1", dark: "#9EA4AB", cone: "#C9CDD2" };
