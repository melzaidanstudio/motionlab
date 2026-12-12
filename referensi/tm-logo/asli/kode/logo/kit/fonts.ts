/**
 * Tipografi Logo Reveal (Google Fonts, lisensi OFL):
 * - BRAND (Fraunces): nama merek. Serif lembut yang terasa "mahal".
 * - SANS (Manrope): tagline, label, kontak.
 * Ganti di sini kalau merek pembeli punya huruf sendiri (yang ada di @remotion/google-fonts).
 */
import { loadFont as loadFraunces } from "@remotion/google-fonts/Fraunces";
import { loadFont as loadManrope } from "@remotion/google-fonts/Manrope";

const fraunces = loadFraunces("normal", { weights: ["500", "600", "700"], subsets: ["latin"] });
const manrope = loadManrope("normal", { weights: ["500", "600", "700", "800"], subsets: ["latin"] });

export const BRAND = fraunces.fontFamily;
export const SANS = manrope.fontFamily;
