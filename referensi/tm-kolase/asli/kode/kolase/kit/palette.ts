import { loadFont as loadAbril } from "@remotion/google-fonts/AbrilFatface";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadArchivo } from "@remotion/google-fonts/ArchivoBlack";
import { loadFont as loadElite } from "@remotion/google-fonts/SpecialElite";
import { loadFont as loadShrikhand } from "@remotion/google-fonts/Shrikhand";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadCourier } from "@remotion/google-fonts/CourierPrime";
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadMarker } from "@remotion/google-fonts/PermanentMarker";
import { loadFont as loadGochi } from "@remotion/google-fonts/GochiHand";
import { loadFont as loadRubikMono } from "@remotion/google-fonts/RubikMonoOne";

/**
 * Palet zine fotokopi: kertas fotokopi, toner hitam, dan tiga tinta risograf
 * (pink fluoresen, biru, kuning) yang dicetak bertumpuk (multiply) sehingga
 * pink + biru = ungu, kuning + biru = hijau. Jangan menambah warna di luar ini.
 */
export const C = {
  mat: "#2B5547", // alas potong (cutting mat) di meja
  matLine: "#4D7D6C",
  matText: "#9CC2B2",
  paper: "#F3EFE4", // kertas fotokopi
  paperGrey: "#E2DDD0", // kertas koran / fotokopi kedua
  kraft: "#C9A06E",
  kraftDark: "#A87F4F",
  toner: "#1D1B1B",
  pink: "#FF4F9A",
  blue: "#2C6FD6",
  yellow: "#FFD23F",
  white: "#FFFDF7",
  skin: "#EDB892",
  skinDark: "#D59A70",
  hair: "#2A2220",
  brad: "#D9B24C",
  stampRed: "#E0314B",
} as const;

/** Huruf potongan (ransom note): dicampur acak per huruf. */
const abril = loadAbril("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const anton = loadAnton("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const archivo = loadArchivo("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const shrikhand = loadShrikhand("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const playfair = loadPlayfair("normal", { weights: ["900"], subsets: ["latin"] }).fontFamily;
const bebas = loadBebas("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const rubikMono = loadRubikMono("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const courier = loadCourier("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;

export const RANSOM_FONTS: { family: string; weight: number; size: number }[] = [
  { family: abril, weight: 400, size: 1.0 },
  { family: anton, weight: 400, size: 1.0 },
  { family: archivo, weight: 400, size: 0.86 },
  { family: shrikhand, weight: 400, size: 0.86 },
  { family: playfair, weight: 900, size: 1.0 },
  { family: bebas, weight: 400, size: 1.12 },
  { family: rubikMono, weight: 400, size: 0.8 },
  { family: courier, weight: 700, size: 1.0 },
];

/** Mesin ketik (slip kertas). */
export const TYPE_FONT = loadElite("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
/** Spidol tebal (catatan, angka besar coretan). */
export const MARKER_FONT = loadMarker("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
/** Tulisan tangan pulpen (catatan kecil). */
export const HAND_FONT = loadGochi("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
/** Huruf angka besar yang digunting. */
export const NUMBER_FONT = abril;
export const STAMP_FONT = archivo;
