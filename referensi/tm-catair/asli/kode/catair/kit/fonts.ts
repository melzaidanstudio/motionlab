import { loadFont as loadFraunces } from "@remotion/google-fonts/Fraunces";
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";

/** Caption: serif buku cerita miring. Tulisan tangan: papan nama, catatan kecil. */
export const SERIF = loadFraunces("italic", { weights: ["500"], subsets: ["latin"] }).fontFamily;
export const HAND = loadCaveat("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;
