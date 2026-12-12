import { loadFont as loadAlfa } from "@remotion/google-fonts/AlfaSlabOne";
import { loadFont as loadFell } from "@remotion/google-fonts/IMFellEnglish";

export const W = 1080;
export const H = 1920;
export const FPS = 30;

/** Kertas cetak: krem hangat, serat lebih gelap. */
export const PAPER = {
  base: "#EEE3C9",
  light: "#F5EDDA",
  fibre: "#BFA77E",
  pencil: "#7D766B",
};

/** Tiga tinta cetak. Tidak ada warna lain di gambar (kertas = warna keempat). */
export const INK = {
  indigo: "#203062",
  red: "#C63F27",
  black: "#18140F",
};
export type InkName = keyof typeof INK;

/** Huruf pahat (kayu) dan huruf pensil/keterangan. */
export const CARVE = loadAlfa("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
export const FELL = loadFell("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;

/** Area pelat (bidang bertinta). Di luar ini kertas polos dan tanda pensil. */
export const PLATE = { x0: 34, y0: 40, x1: 1046, y1: 1788 };
