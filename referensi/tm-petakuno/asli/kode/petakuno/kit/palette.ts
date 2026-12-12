/**
 * Palet tinta & kertas + huruf. Semua warna gaya ini datang dari sini.
 * Aturan: tinta sepia (INK/INK2) untuk garis, merah-oker (RED) hanya untuk rute utama, sorotan, dan kata penting.
 */
import { loadFont as loadFell } from "@remotion/google-fonts/IMFellEnglish";
import { loadFont as loadFellSC } from "@remotion/google-fonts/IMFellEnglishSC";
import { loadFont as loadCinzel } from "@remotion/google-fonts/Cinzel";
import { loadFont as loadPinyon } from "@remotion/google-fonts/PinyonScript";

export const INK = "#3a2412"; // tinta sepia tua: pantai, garis, teks
export const INK2 = "#5b3b1f"; // tinta pudar: garis laut, teks kedua
export const RED = "#8f2a17"; // merah-oker: rute, lingkaran, kata kunci
export const PAPER = "#e6d0a0"; // perkamen
export const PAPER_LT = "#efdfb8"; // perkamen terang: isi daratan, pita, layar kapal
export const HALO = "#f1e3bf"; // tepi tulisan supaya terbaca di atas garis
export const DESK = "#1b110a"; // meja gelap di luar lembar
export const DESK2 = "#1e130b";

/** Cat air (wash) per kelompok daratan. "sorot" bisa dibuat menyala dengan prop glow. */
export const WASH = { utama: "#b5502f", sorot: "#9a2414", tetangga: "#7f8a4a" } as const;
// Kelompok daratan (utama | sorot | tetangga) didefinisikan di geo.ts.

/** Lilin segel. */
export const WAX = { light: "#c23a24", mid: "#9b2414", dark: "#5e130a", deep: "#4a0e06", shine: "#e8836b" };

const fell = loadFell("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const fellUp = loadFell("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const fellSc = loadFellSC("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const cinzel = loadCinzel("normal", { weights: ["700"], subsets: ["latin"] }).fontFamily;
const script = loadPinyon("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;

/**
 * fell   = IM Fell English Italic: label tulisan tangan, caption.
 * fellUp = IM Fell English tegak: teks kecil, kotak ketik.
 * fellSc = IM Fell English SC: nama laut/samudra, pita.
 * cinzel = Cinzel Bold: judul kartus, angka tahun, papan "A vs B".
 * script = Pinyon Script: subjudul indah, "vs". Jangan untuk teks panjang (sulit dibaca di HP).
 */
export const FONT = { fell, fellUp, fellSc, cinzel, script };

/** Kanvas video. */
export const W = 1080;
export const H = 1920;
