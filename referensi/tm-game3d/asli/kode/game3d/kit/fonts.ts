/**
 * Tipografi gaya Karakter 3D Game (Google Fonts, lisensi OFL):
 * - Montserrat 900: kata caption besar, putih dengan garis hitam tebal (gaya teks meme reel).
 * - Bangers: kata efek bunyi kecil ("meong~", "PLAK!", "wkwk").
 * - Oswald: tulisan cat di papan warung dan stiker (tekstur kanvas).
 */
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadBangers } from "@remotion/google-fonts/Bangers";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";

const mont = loadMontserrat("normal", { weights: ["800", "900"], subsets: ["latin"] });
const bang = loadBangers("normal", { weights: ["400"], subsets: ["latin"] });
const osw = loadOswald("normal", { weights: ["600", "700"], subsets: ["latin"] });

export const CAPTION = mont.fontFamily;
export const SFX = bang.fontFamily;
export const SIGN = osw.fontFamily;

/** Selesai saat semua font siap; tekstur tulisan baru digambar sesudah ini. */
export const fontsReady = (): Promise<unknown> => Promise.all([mont.waitUntilDone(), bang.waitUntilDone(), osw.waitUntilDone()]);
