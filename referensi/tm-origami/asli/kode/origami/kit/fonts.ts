/**
 * Tipografi gaya Origami: Zen Maru Gothic (Google Fonts, lisensi OFL). Bulat, tenang, seperti tulisan di label kertas.
 */
import { loadFont } from "@remotion/google-fonts/ZenMaruGothic";

const zen = loadFont("normal", { weights: ["500", "700", "900"], subsets: ["latin"] });

export const PAPER_FONT = zen.fontFamily;
