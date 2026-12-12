/**
 * Palet + huruf Explainer Dokumen.
 * Meja kayu gelap di bawah lampu kerja hangat, kertas krem tua, tinta hitam-biru mesin ketik,
 * SATU warna tanda: merah spidol (lingkaran, panah, benang, stempel) + kuning stabilo untuk kata kunci.
 */
import { loadFont as loadCourier } from "@remotion/google-fonts/CourierPrime";
import { loadFont as loadSpecial } from "@remotion/google-fonts/SpecialElite";
import { loadFont as loadOld } from "@remotion/google-fonts/OldStandardTT";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadKalam } from "@remotion/google-fonts/Kalam";
import { loadFont as loadMarker } from "@remotion/google-fonts/PermanentMarker";

/** Mesin ketik (monospace, lebar huruf = 0,6 x ukuran). Dipakai untuk dokumen ketikan DAN teks besar VO. */
export const { fontFamily: TYPE } = loadCourier("normal", { weights: ["400", "700"], subsets: ["latin"] });
/** Mesin ketik bertinta kasar: label, kepala berkas, cap kecil. Proporsional, jangan dipakai untuk posisi kata. */
export const { fontFamily: INK } = loadSpecial("normal", { weights: ["400"], subsets: ["latin"] });
/** Kepala koran fiktif (masthead). */
export const { fontFamily: MAST } = loadOld("normal", { weights: ["400", "700"], subsets: ["latin"] });
/** Judul berita kliping. */
export const { fontFamily: HEAD } = loadPlayfair("normal", { weights: ["700", "900"], subsets: ["latin"] });
/** Tulisan tangan pulpen (draf, catatan pinggir). */
export const { fontFamily: HAND } = loadKalam("normal", { weights: ["400", "700"], subsets: ["latin"] });
/** Spidol tebal (sticky note, coretan papan). */
export const { fontFamily: MARKER } = loadMarker("normal", { weights: ["400"], subsets: ["latin"] });

export const W = 1080;
export const H = 1920;
/** Lebar satu huruf TYPE per 1 px ukuran huruf. */
export const MONO = 0.6;

export const D = {
  // meja
  desk0: "#2A1A12",
  desk1: "#3B2519",
  desk2: "#4E3222",
  grain: "#1C110B",
  lamp: "#FFD9A0",
  // papan gabus
  cork0: "#A9764A",
  cork1: "#C08C5C",
  corkDot: "#6E4528",
  // kertas
  paper: "#F2EBDD",
  paperWarm: "#EADFC8",
  paperOld: "#E2D2AE",
  paperEdge: "#C9B48C",
  newsprint: "#E7E1D2",
  manila: "#D9B877",
  manilaDark: "#B8954F",
  index: "#FBF8F0",
  rule: "#9DB8D6",
  ruleRed: "#E08A8A",
  // tinta
  ink: "#1E1D24",
  inkBlue: "#1F2E5A",
  inkFade: "#4A4650",
  pencil: "#5B5B60",
  // tanda
  red: "#D2232A",
  redDark: "#8E1218",
  hl: "#FFE53B",
  hlPink: "#FF8FB4",
  sticky: "#FFD84A",
  stickyDark: "#E2B92C",
  stickyPink: "#FF9EBB",
  stickyBlue: "#8FD3F4",
  pin: "#D3202A",
  tape: "rgba(236,226,196,0.78)",
  string: "#C8102E",
  // gelap/layar
  night: "#120B08",
  white: "#FFFFFF",
} as const;
