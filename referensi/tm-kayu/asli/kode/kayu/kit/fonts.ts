/**
 * Tipografi gaya Mainan Kayu: Fredoka (Google Fonts, lisensi OFL), bulat dan ramah anak.
 * Dipakai di caption DOM dan di angka yang dicat pada balok kayu (tekstur kanvas).
 */
import { loadFont } from "@remotion/google-fonts/Fredoka";

const fredoka = loadFont("normal", { weights: ["500", "600", "700"], subsets: ["latin"] });

export const ROUND = fredoka.fontFamily;

/** Selesai saat font siap; tekstur angka baru digambar sesudah ini. */
export const fontsReady = (): Promise<unknown> => fredoka.waitUntilDone();
