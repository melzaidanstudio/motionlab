/**
 * Palet, ukuran kanvas, dan huruf Kertas Potong Berlapis.
 * C = palet laut-fajar dari cerita contoh. Untuk tempat lain lihat palet LAND/NIGHT di bawah, atau buat palet
 * baru dengan aturan yang sama: 4-6 nada per keluarga warna, makin jauh makin pucat dan makin dekat warna kabut.
 */
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";

/** Caveat 700: tulisan tangan pada kartu kertas. */
export const HAND = loadCaveat("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;

export const W = 1080;
export const H = 1920;

/** Palet laut + fajar (cerita contoh). */
export const C = {
  sky0: "#FBEFE2",
  sky1: "#F6E2CE",
  sun: "#F7C9A0",
  sunHalo: "#FADDC2",
  cloud: "#FFF6EC",
  cloud2: "#F8E6D4",
  island: "#C7DCD6",
  island2: "#B3CEC9",
  water0: "#D3E8E5",
  water1: "#A9CDD0",
  water2: "#86B2BA",
  wave0: "#C3DFDB",
  wave1: "#A2CACA",
  wave2: "#78AAB1",
  far: "#B4D1D3",
  far2: "#A0C3C8",
  mid: "#86ACB6",
  mid2: "#7299A5",
  near: "#557F8D",
  near2: "#46707E",
  fg: "#2E5664",
  fg2: "#244653",
  whale: "#45707F",
  whaleBelly: "#CFE1DF",
  whaleFin: "#7FA8B2",
  jelly: "#EE8357",
  jellyIn: "#F6A878",
  jellyRim: "#F9C9A0",
  jellyArm: "#E66F45",
  fish: "#F2AE7C",
  fish2: "#F7CDA6",
  wood: "#C8764A",
  wood2: "#E3A06B",
  woodDark: "#9C5535",
  skin: "#E5AF86",
  shirt: "#F1DDBB",
  pants: "#4A6C7A",
  hat: "#E8C27D",
  hatDark: "#C99A55",
  hair: "#3A2E2A",
  ink: "#2A3A40",
  rope: "#E4CFA3",
  snow: "#F5FBF8",
  card: "#FBF3E6",
  cardInk: "#1F3540",
};

/**
 * Palet darat senja (sawah bertingkat, gunung, kerbau, layangan) dari cerita uji. Aturan sama dengan laut:
 * langit/gunung jauh pucat keunguan, sawah makin dekat makin hijau tua, satu warna pekat (layangan merah) untuk
 * benda utama supaya mata langsung menemukannya. Kartu teks tetap C.card / C.cardInk.
 */
export const LAND = {
  sky0: "#EFC3A6",
  sky1: "#F8E2C6",
  sun: "#F5B489",
  sunHalo: "#F9D3B0",
  cloud: "#FBEBDA",
  mtFar: "#C2B6C8",
  mtMid: "#A8A2BF",
  mtNear: "#8E93B0",
  terr0: "#CCD3A8",
  terr1: "#B5C590",
  terr2: "#9BB57B",
  terr3: "#7FA064",
  terr4: "#638552",
  terr5: "#4A6A40",
  water: "#F0DCC4",
  dike: "#A27E58",
  dike2: "#7E6044",
  rice: "#6F9150",
  riceDark: "#4B6A37",
  palm: "#4D6848",
  palmTrunk: "#806752",
  buffalo: "#5F6870",
  buffaloDark: "#4A535B",
  buffaloBelly: "#7C868D",
  horn: "#EBDFC6",
  hornDark: "#C8B998",
  kite: "#E25B44",
  kite2: "#F2C04E",
  kiteSpar: "#6B4A33",
  /** bayangan kertas hangat: <PaperTheme shadowColor={LAND.shadow} hazeColor={LAND.sky1}> */
  shadow: "#3B2A33",
  ink: "#2B2A33",
};
