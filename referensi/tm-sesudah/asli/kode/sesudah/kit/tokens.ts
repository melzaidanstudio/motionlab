/**
 * TOKENS: satu-satunya file yang perlu diubah untuk memakai kit ini di usaha lain.
 * Ganti nama usaha, warna, dan font di sini; semua komponen membaca dari sini.
 */
import { loadFont as loadFredoka } from "@remotion/google-fonts/Fredoka";
import { loadFont as loadJakarta } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";

const fredoka = loadFredoka("normal", { weights: ["500", "600", "700"], subsets: ["latin"] });
const jakarta = loadJakarta("normal", { weights: ["600", "800"], subsets: ["latin"] });
const caveat = loadCaveat("normal", { weights: ["700"], subsets: ["latin"] });

/** Font (Google Fonts, OFL). */
export const FONT = {
  /** Kalimat caption dan judul: bulat, ramah. */
  display: fredoka.fontFamily,
  /** Label chip SEBELUM/SESUDAH, harga, tombol: tegas. */
  label: jakarta.fontFamily,
  /** Pertanyaan hook dan catatan tangan: "Ini kamar kamu?". */
  hand: caveat.fontFamily,
};

/** Identitas usaha (fiktif). */
export const BRAND = {
  name: "Rapi Kilat",
  tagline: "jasa bersih-bersih rumah",
  price: "mulai Rp75.000",
  cta: "Pesan jadwal",
  timer: "2 jam",
};

/**
 * Palet. Aturan pakai:
 * - `paper` latar video, `card` bingkai adegan, `ink` garis dan teks.
 * - `before` (abu kusam) HANYA untuk chip SEBELUM dan lapisan suram adegan kotor.
 * - `fresh` (mint) HANYA untuk SESUDAH, tombol, busa, kilau. `sun` untuk sorotan kata dan cahaya.
 * - `skin`/`skinShade` tangan; `sleeve` lengan baju petugas.
 */
export const C = {
  paper: "#FFF3E3",
  paperDeep: "#F7E2C8",
  card: "#FFFFFF",
  ink: "#2E2A3B",
  inkSoft: "#6A6275",
  before: "#8C8A93",
  beforeDeep: "#5E5C66",
  fresh: "#2BC4A0",
  freshDeep: "#14937A",
  freshLight: "#C9F3E6",
  sun: "#FFD45C",
  sunDeep: "#F2A93B",
  coral: "#F2785C",
  skin: "#F2B48C",
  skinShade: "#D58D63",
  sleeve: "#2BC4A0",
  sleeveDeep: "#159B7E",
  mud: "#7A5A3A",
  mudDeep: "#5B3F26",
  stain: "#8A5A2E",
};

/** Ukuran kanvas video dan bingkai adegan. */
export const LAYOUT = {
  W: 1080,
  H: 1920,
  /** Bingkai adegan (kartu). Teks penting tetap di y 300-1500. */
  card: { x: 60, y: 440, w: 960, h: 1000, r: 44 },
  captionY: 300,
};
