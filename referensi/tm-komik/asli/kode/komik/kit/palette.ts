import { loadFont as loadBangers } from "@remotion/google-fonts/Bangers";
import { loadFont as loadComicNeue } from "@remotion/google-fonts/ComicNeue";

/**
 * Palet cetak terbatas: kertas, tinta hitam, dan tiga tinta proses (merah, kuning, biru).
 * Semua warna lain dibangun dari TITIK di atas kertas atau di atas tinta lain, bukan dari hex baru.
 */
export const P = {
  paper: "#F2E6CC",
  paperShade: "#E6D5B2",
  ink: "#16120E",
  red: "#D8392B",
  yellow: "#F3C21F",
  blue: "#2B66B0",
  white: "#FFFBF0",
  desk: "#3A2A20",
} as const;

/** Huruf efek bunyi (judul tebal, condong). */
export const SFX_FONT = loadBangers("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
/** Huruf balon kata: tulisan komik, kapital. */
export const LETTER_FONT = loadComicNeue("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;
export const LETTER_ITALIC = loadComicNeue("italic", { weights: ["700"], subsets: ["latin"] }).fontFamily;

/** Salah cetak: lapisan warna bergeser sedikit dari garis tinta. Dalam satuan halaman. */
export const MISREG = { x: 4, y: -3 } as const;
