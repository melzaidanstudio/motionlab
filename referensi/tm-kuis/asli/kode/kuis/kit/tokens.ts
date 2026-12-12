/**
 * TOKENS: satu-satunya file yang perlu diubah untuk memakai kit kuis ini untuk kelas, sekolah, atau brand lain.
 * Ganti nama acara, warna, dan font di sini; semua komponen membaca dari sini.
 */
import { loadFont as loadLilita } from "@remotion/google-fonts/LilitaOne";
import { loadFont as loadFredoka } from "@remotion/google-fonts/Fredoka";

const lilita = loadLilita("normal", { weights: ["400"], subsets: ["latin"] });
const fredoka = loadFredoka("normal", { weights: ["500", "600", "700"], subsets: ["latin"] });

/** Font (Google Fonts, OFL). */
export const FONT = {
  /** Judul, soal, huruf A-D, angka timer: tebal membulat ala papan acara. */
  display: lilita.fontFamily,
  /** Teks jawaban, label kecil, balon kata host. */
  body: fredoka.fontFamily,
};

/** Identitas acara. Ganti untuk kelas atau brand sendiri. */
export const SHOW = {
  name: "KUIS KILAT",
  /** Nama host maskot (muncul di balon kata dan papan nama podium). */
  host: "Kiko",
};

/**
 * Palet panggung. Aturan pakai:
 * - `stage*` = latar biru tua panggung dan dinding LED.
 * - `gold` = SATU-SATUNYA warna untuk jawaban benar, bintang skor, dan semburan. Jangan dipakai dekorasi biasa.
 * - `card` / `ink` = kartu soal dan teks di atasnya.
 * - `tile*` = ubin jawaban sebelum dibuka (biru malam dengan lencana kuning).
 * - `led*` = titik-titik dinding LED.
 * - `host*` = tubuh maskot.
 */
export const C = {
  stageTop: "#0B1150",
  stageMid: "#1A2BB0",
  stageGlow: "#3D5BFF",
  floor: "#0A0E3A",
  floorRing: "#5B7CFF",
  card: "#FFFBF0",
  cardEdge: "#E9DFC6",
  ink: "#1B1446",
  inkSoft: "#5A5486",
  tile: "#22207A",
  tileEdge: "#4A47D6",
  tileText: "#FFFFFF",
  badge: "#FFD23F",
  gold: "#FFC21A",
  goldLight: "#FFE58A",
  goldDeep: "#E08A00",
  dim: "#3A3A66",
  wrong: "#FF5A6E",
  ok: "#29D98B",
  warn: "#FFB020",
  ledA: "#38E1FF",
  ledB: "#FF4FD8",
  ledC: "#FFD23F",
  hostBody: "#FF7A2E",
  hostBelly: "#FFC89A",
  hostShade: "#D9531A",
  hostTie: "#E8318A",
  glove: "#FFFFFF",
  shoe: "#2A2A6E",
  outline: "#1B1446",
} as const;

export const W = 1080;
export const H = 1920;

/**
 * Tata letak tetap (y dalam px kanvas 1080x1920). Semua teks penting di y 300-1500.
 * Ubah di sini kalau soal lebih panjang (mis. CARD.h lebih tinggi), komponen mengikuti.
 */
export const LAYOUT = {
  score: { y: 318 },
  card: { x: 60, y: 410, w: 960, h: 330 },
  host: { x: 30, feetY: 1072, scale: 0.95 },
  bubble: { x: 372, y: 790 },
  timer: { cx: 830, cy: 930, r: 118 },
  tiles: { x: 60, y: 1112, w: 468, h: 176, gapX: 24, gapY: 22 },
};

/** Garis luar standar kartu, ubin, dan maskot. */
export const STROKE = 7;
