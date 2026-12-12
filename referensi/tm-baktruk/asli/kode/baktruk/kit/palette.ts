import { loadFont as loadLilita } from "@remotion/google-fonts/LilitaOne";
import { loadFont as loadPacifico } from "@remotion/google-fonts/Pacifico";

/**
 * Palet cat enamel tukang lukis bak truk: warna rata jenuh, garis hitam tebal, highlight krem/terang.
 * Tiap warna utama punya pasangan gelap (bayangan rata) dan terang (sapuan highlight). Jangan menambah
 * gradasi halus selain langit senja, krom, dan lampu (lihat paint.tsx).
 */
export const C = {
  ink: "#141014",
  red: "#D7262E",
  red2: "#9E1620",
  yellow: "#FFD21F",
  green: "#1E9E57",
  green2: "#127040",
  blue: "#1F5FB8",
  cream: "#FFF4DA",
  orange: "#F2861E",
  orangeHi: "#FFC27A",
  orangeDk: "#C45E14",
  wood: "#7A4A24",
  woodLine: "#5A3418",
  chrome: "#D9DEE5",
  pink: "#FF7FA8",
  skin: "#E0A574",
} as const;

/** Tebal garis luar standar (satuan SVG 1080x1920). Garis detail 5-7, garis loreng 14-17. */
export const OUT = 9;

/** Huruf papan: Lilita One (blok tebal membulat), untuk slogan dan caption. */
export const LILITA = loadLilita().fontFamily;
/** Huruf latin tulisan tangan: Pacifico, untuk baris kecil miring di bawah lukisan. */
export const SCRIPT = loadPacifico().fontFamily;
