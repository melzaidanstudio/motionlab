import { loadFont as loadNunito } from "@remotion/google-fonts/Nunito";
import { loadFont as loadYoung } from "@remotion/google-fonts/YoungSerif";
import { loadFont as loadSriracha } from "@remotion/google-fonts/Sriracha";

/** Teks UI, nama, isi testimoni: sans bulat yang ramah. */
export const UI = loadNunito("normal", { weights: ["600", "700", "800", "900"], subsets: ["latin"] }).fontFamily;
/** Judul hook dan angka rating besar: serif hangat bertubuh tebal. */
export const DISPLAY = loadYoung("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
/** Coretan tangan: catatan kecil, panah, keterangan. */
export const HAND = loadSriracha("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;

/**
 * Palet "kertas aprikot + tinta plum". Ganti nilai di sini untuk menyesuaikan merek lain
 * (brand = warna usaha, star = bintang, mark = coretan sorotan).
 */
export const C = {
  bgTop: "#FFF4E7",
  bgBottom: "#FCE1D2",
  ink: "#2F1F3B",
  ink2: "#6F5C7A",
  ink3: "#B9A9BE",
  card: "#FFFDF8",
  cardWarm: "#FFF7EC",
  line: "rgba(47,31,59,0.14)",
  brand: "#5B3B8C",
  brandSoft: "#EDE3F9",
  brandInk: "#FFF8EE",
  star: "#FFB21E",
  starEmpty: "#EFE3D8",
  mark: "#EF4E5A",
  swipe: "rgba(255,206,64,0.62)",
  blush: "#FF8A8A",
} as const;

/** Bayangan khas: tepi tinta + bayangan keras pendek + bayangan lembut jauh (kesan stiker di atas kertas). */
export const SHADOW = "0 9px 0 rgba(47,31,59,0.13), 0 30px 50px -18px rgba(47,31,59,0.30)";
export const OUTLINE = `3px solid ${C.ink}`;

export const W = 1080;
export const H = 1920;
/** Zona: bar merek di atas, jendela utas di tengah (teks penting di y 340-1520). */
export const Z = {
  barTop: 178,
  threadTop: 330,
  threadBottom: 1600,
} as const;
