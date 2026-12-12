/**
 * Palet gaya "Potongan Tanah 3D": blok tanah semi-realistis yang dipotong seperti irisan kue.
 * Warna tanah hangat (humus coklat tua, lempung bata, pasir kerikil, batu abu kebiruan),
 * kayu dan beton yang jujur, langit siang krem-biru, dan satu aksen kuning helm proyek
 * untuk caption dan penghitung langkah.
 */
import { loadFont as loadArchivo } from "@remotion/google-fonts/ArchivoBlack";
import { loadFont as loadBarlow } from "@remotion/google-fonts/BarlowCondensed";

const archivo = loadArchivo("normal", { weights: ["400"], subsets: ["latin"] });
const barlow = loadBarlow("normal", { weights: ["600", "800"], subsets: ["latin"] });

/** Huruf caption: satu kata tebal. */
export const DISPLAY = archivo.fontFamily;
/** Huruf kecil: penghitung langkah, label lompatan waktu. */
export const COND = barlow.fontFamily;

export const PAL = {
  // tanah (dari atas ke bawah)
  grass: "#6E8F3A",
  grassDry: "#8C9A4A",
  topsoil: "#4A3222", // humus + akar
  topsoil2: "#5C3E28",
  clay: "#A2603A", // lempung
  clay2: "#B87448",
  sand: "#C8A06A", // pasir
  gravel: "#8E8576", // kerikil
  rock: "#6C6E72", // batuan dasar
  rock2: "#55585E",
  root: "#C9A27A",
  wetTint: "#2A5A78", // tanah jenuh air
  backfill: "#6A4A33", // tanah urug
  // air
  river: "#4F7F7A",
  flood: "#C9A66A", // air banjir keruh
  foam: "#E9E2D2",
  // bahan bangunan
  concrete: "#B9B5AC",
  concreteDark: "#8F8B83",
  rebar: "#7A4B32",
  wood: "#A87444",
  woodLight: "#C99862",
  woodDark: "#6E4527",
  bamboo: "#D2B26E",
  bambooDark: "#A5833F",
  zinc: "#A9B0B4",
  rust: "#9A5A34",
  brick: "#B5532F",
  mortar: "#D8CDBB",
  // tokoh
  skin: "#C98E62",
  skin2: "#B07A50",
  skin3: "#D9A27A",
  hair: "#1E1A18",
  shirtA: "#2F6E8E",
  shirtB: "#D06A2C",
  shirtC: "#E3C23A",
  shirtD: "#7C4B8C",
  shirtE: "#3E7F55",
  pants: "#3A3F4A",
  pants2: "#5A4A3A",
  hijab: "#C2546A",
  helmet: "#F2B705",
  // layar
  ink: "#24170F",
  accent: "#F2B705",
  paper: "#FFF7E8",
  skyTop: "#8EB8D8",
  skyMid: "#D7E6EE",
  skyLow: "#F4E6CC",
  stormTop: "#56636F",
  stormMid: "#8A949B",
  stormLow: "#AEB2AD",
};
