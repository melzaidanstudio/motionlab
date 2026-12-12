/**
 * Palet gaya "Denah ke Ruang 3D": visualisasi arsitektur yang bersih.
 * Kertas putih hangat dan tinta arang untuk denah; dinding putih lembut, lantai kayu oak muda,
 * dan satu aksen terakota untuk penanda, harga, dan titik pena.
 */
import { loadFont as loadManrope } from "@remotion/google-fonts/Manrope";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";

export const PAL = {
  paper: "#F7F5F0",
  ink: "#23272E", // tinta denah, potongan dinding (poché)
  inkSoft: "#6B717A",
  accent: "#C8643B", // terakota
  accentSoft: "#F3DED2",
  wall: "#F4F2ED",
  wood: "#D8B48A",
  woodDark: "#8A5B36",
  tile: "#EEF0F0",
  paving: "#B9B3A8",
  grass: "#9DB38A",
  fabric: "#A9B7A6", // sofa sage
  fabric2: "#D9CFC0", // linen
  metal: "#C9CCCF",
  glass: "#BFD6DE",
  skyTop: "#A9C8E0",
  skyMid: "#DCE8F0",
  horizon: "#F2EEE8",
  ground: "#E9E5DD",
  roof: "#5A5F66",
  card: "#FFFFFF",
} as const;

const manrope = loadManrope("normal", { weights: ["500", "600", "700", "800"], subsets: ["latin"] });
const serif = loadSerif("normal", { weights: ["400"], subsets: ["latin"] });
const serifItalic = loadSerif("italic", { weights: ["400"], subsets: ["latin"] });

/** Teks antarmuka, label denah, angka. */
export const SANS = manrope.fontFamily;
/** Nama perumahan, harga besar (elegan, gaya brosur properti). */
export const SERIF = serif.fontFamily;
export const fontsReady = () => Promise.all([manrope.waitUntilDone(), serif.waitUntilDone(), serifItalic.waitUntilDone()]);
