import { loadFont as loadBrico } from "@remotion/google-fonts/BricolageGrotesque";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";

/** Angka besar dan judul: grotesk tebal. */
export const DISPLAY = loadBrico("normal", { weights: ["500", "800"], subsets: ["latin"] }).fontFamily;
/** Kalimat manusia (penjelas, kata-kata lembut): serif miring. */
export const SERIF = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;
/** Label data, sumbu, keterangan teknis: mono. */
export const MONO = loadMono("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily;

/** Palet: kertas krem, tinta hitam hangat, SATU warna aksen (oranye vermilion). */
export const C = {
  paper: "#F2EDE3",
  paperDeep: "#E7E0D1",
  ink: "#16130F",
  ink2: "#5C554A",
  ink3: "#A8A091",
  rule: "rgba(22,19,15,0.08)",
  ruleStrong: "rgba(22,19,15,0.22)",
  accent: "#FF4F1F",
  accentSoft: "rgba(255,79,31,0.16)",
} as const;

/** Kanvas dan grid 12 kolom. */
export const W = 1080;
export const H = 1920;
export const M = 72; // margin kiri-kanan
export const COLS = 12;
export const COL_W = (W - 2 * M) / COLS; // 78

/** Zona tetap (y). Semua teks penting di antara 300 dan 1520. */
export const Z = {
  header: 196,
  headerRule: 238,
  eyebrow: 300,
  counterTop: 360,
  formulaTop: 610,
  visualTop: 800,
  visualBottom: 1390,
  rulerY: 1470,
} as const;
