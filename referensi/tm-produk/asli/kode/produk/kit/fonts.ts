/**
 * Tipografi gaya Studio Produk 3D (Google Fonts, lisensi OFL):
 * - DISPLAY (Anton): judul besar, harga.
 * - SERIF (DM Serif Display): nama merek di label dan logo.
 * - SANS (Plus Jakarta Sans): callout, keterangan, tombol.
 */
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadSerif } from "@remotion/google-fonts/DMSerifDisplay";
import { loadFont as loadSans } from "@remotion/google-fonts/PlusJakartaSans";

const anton = loadAnton("normal", { weights: ["400"], subsets: ["latin"] });
const serif = loadSerif("normal", { weights: ["400"], subsets: ["latin"] });
const serifItalic = loadSerif("italic", { weights: ["400"], subsets: ["latin"] });
const sans = loadSans("normal", { weights: ["500", "700", "800"], subsets: ["latin"] });

export const DISPLAY = anton.fontFamily;
export const SERIF = serif.fontFamily;
export const SANS = sans.fontFamily;

/** Selesai saat semua font siap; label kanvas baru digambar sesudah ini. */
export const fontsReady = (): Promise<unknown> =>
  Promise.all([anton.waitUntilDone(), serif.waitUntilDone(), serifItalic.waitUntilDone(), sans.waitUntilDone()]);
