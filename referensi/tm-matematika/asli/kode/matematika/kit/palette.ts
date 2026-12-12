/**
 * Palet, ukuran kanvas, dan huruf Matematika Gelap.
 *
 * Latar hampir hitam dengan sedikit nila (tinta malam), garis utama warna gading, lalu TIGA warna sorot untuk
 * suku/benda yang sedang dibicarakan. Aturan: satu warna = satu makna sepanjang video (mis. kunyit = "yang dicari",
 * delima = "selisih/celah", lembayung = "bukti/hasil"). Jangan menambah warna sorot keempat di satu layar.
 */
import { loadFont as loadStix } from "@remotion/google-fonts/STIXTwoText";
import { loadFont as loadFraunces } from "@remotion/google-fonts/Fraunces";
import { loadFont as loadInter } from "@remotion/google-fonts/InterTight";

const stix = loadStix("normal", { weights: ["400", "600"], subsets: ["latin"] });
const stixIt = loadStix("italic", { weights: ["400"], subsets: ["latin"] });
const fraun = loadFraunces("normal", { weights: ["600"], subsets: ["latin"] });
const fraunIt = loadFraunces("italic", { weights: ["500"], subsets: ["latin"] });
const inter = loadInter("normal", { weights: ["500", "600"], subsets: ["latin"] });

/** Huruf persamaan: angka tegak, variabel miring (STIX Two Text, OFL). */
export const MATH = stix.fontFamily;
/** Huruf teks besar VO: Fraunces 600 (OFL). Miring 500 untuk penekanan. */
export const SERIF = fraun.fontFamily;
/** Huruf label kecil, sumber, merek: Inter Tight 500/600 (OFL). */
export const SANS = inter.fontFamily;

/** Semua janji pemuatan huruf; ditunggu oleh <MathStage> sebelum teks diukur. */
export const FONT_WAITS: Array<() => Promise<unknown>> = [stix, stixIt, fraun, fraunIt, inter].map((x) => () => x.waitUntilDone());

export const W = 1080;
export const H = 1920;

export const C = {
  /** latar: tengah sedikit lebih terang (bg1) ke tepi hampir hitam (bg0) */
  bg0: "#05060A",
  bg1: "#0E1019",
  /** garis kisi tipis, sumbu redup */
  grid: "#262838",
  grid2: "#363950",
  dim: "#77738A",
  /** garis dan huruf utama */
  chalk: "#ECE5D6",
  chalkSoft: "#BDB6A8",
  /** tiga warna sorot */
  saffron: "#F3B562", // kunyit: yang dicari / angka utama
  rose: "#EE7092", // delima: selisih, celah, yang salah
  violet: "#A28BFF", // lembayung: bukti, hasil, yang benar
  /** isi bidang (dipakai dengan opacity 0.15-0.35) */
  saffronFill: "#F3B562",
  roseFill: "#EE7092",
  violetFill: "#A28BFF",
};

export type Hue = "chalk" | "saffron" | "rose" | "violet" | "dim";
export const hue = (h: Hue | string): string => (h in C ? (C as Record<string, string>)[h] : h);
