import { loadFont as loadCormorant } from "@remotion/google-fonts/CormorantGaramond";
import { loadFont as loadCinzel } from "@remotion/google-fonts/Cinzel";

/** caption: Cormorant Garamond 600 italic */
export const { fontFamily: SERIF } = loadCormorant("italic", { weights: ["600"], subsets: ["latin"] });
/** huruf di benda (papan nama, angka hitungan): Cinzel 700 */
export const { fontFamily: CINZEL } = loadCinzel("normal", { weights: ["700"], subsets: ["latin"] });
