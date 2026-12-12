import { loadFont as loadBaloo } from "@remotion/google-fonts/Baloo2";
import { loadFont as loadPatrick } from "@remotion/google-fonts/PatrickHand";

/**
 * Palet Kartun Sejarah Sederhana: kertas krem hangat, tinta coklat tua (bukan hitam murni), warna rata
 * tanpa bayangan dan tanpa gradasi pada tokoh. Peta = laut toska pucat + daratan oker.
 * Satu warna aksen (merah bata) untuk hal terpenting di layar: panah, lingkaran, kata kunci.
 */
export const W = 1080;
export const H = 1920;

export const C = {
  paper: "#F6EEDB", // latar dasar
  paperDark: "#EADFC3",
  ink: "#2E241F", // semua garis
  inkSoft: "#6B5A4E", // garis bantu, arsir, teks kecil
  red: "#D9483B", // aksen utama
  yellow: "#F2C14E", // sorot, stabilo, bintang
  white: "#FFFCF4",
  // peta
  sea: "#A9D3CF",
  seaLine: "#83BAB5",
  land: "#EDD08F",
  landDark: "#D8B46A",
  hill: "#B9CF8A",
  // set
  night: "#34395E",
  nightDeep: "#262A47",
  wall: "#F1DCAE",
  wallDark: "#E2C48C",
  floor: "#C99363",
  wood: "#9A6443",
  woodDark: "#774A31",
  lamp: "#FFE7A3",
  // kulit (pilih sesuai tokoh; tanpa karikatur warna)
  skinTan: "#C98E62",
  skinWarm: "#D9A577",
  skinLight: "#EFC9A2",
  // pakaian
  cream: "#EFE6CF",
  khaki: "#CBB98A",
  blue: "#5B83BF",
  teal: "#4F9C93",
  green: "#7BA05B",
  brown: "#8B5E3C",
  grey: "#8C8C8C",
  dark: "#3B3236",
} as const;

/** Huruf teks besar & judul: bulat, tebal, mudah dibaca di HP. */
export const BIG = loadBaloo("normal", { weights: ["800"], subsets: ["latin"] }).fontFamily;
/** Huruf balon kata, label peta, papan nama: tulisan tangan rapi. */
export const HAND = loadPatrick("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;

/** Tebal garis standar (satuan layar 1080). Tokoh 6, properti 5, detail 3. */
export const LINE = { body: 6, prop: 5, detail: 3 } as const;
