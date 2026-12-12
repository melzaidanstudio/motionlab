/**
 * Palet + huruf gaya Balapan Grafik.
 * Latar biru malam pekat, teks putih dingin, SATU warna kuat per peserta, kuning untuk sorotan, merah untuk krisis.
 */
import { loadFont as loadTight } from "@remotion/google-fonts/InterTight";
import { loadFont as loadBarlow } from "@remotion/google-fonts/BarlowCondensed";

/** Huruf kalimat, nama peserta, judul: Inter Tight tebal. */
export const SANS = loadTight("normal", { weights: ["500", "700", "800", "900"], subsets: ["latin"] }).fontFamily;
/** Angka (nilai, tahun besar, sumbu): Barlow Condensed, sempit supaya angka panjang muat. */
export const NUM = loadBarlow("normal", { weights: ["600", "700", "800"], subsets: ["latin"] }).fontFamily;

export const W = 1080;
export const H = 1920;

export const C = {
  bg0: "#060A15", // tepi latar
  bg1: "#0F1834", // tengah latar (sorot lembut di belakang grafik)
  grid: "rgba(150,170,255,0.13)",
  gridText: "rgba(196,208,255,0.55)",
  ink: "#F3F5FF", // teks utama
  ink2: "#A9B3D8", // teks kedua
  ink3: "#6C77A3", // keterangan kecil, sumber
  hi: "#FFD23F", // sorotan: kata kunci, cincin, tanda "SALIP!"
  danger: "#FF4D5E", // krisis, anjlok
  up: "#38E08C", // naik, rekor
  card: "rgba(10,16,36,0.88)",
  cardLine: "rgba(170,185,255,0.22)",
} as const;

/**
 * Warna peserta: jenuh, saling beda jelas di latar gelap. Satu warna per peserta, tetap sepanjang video.
 * Pakai urutan ini untuk dataset baru (peserta ke-1 dapat PALETTE[0], dst).
 */
export const PALETTE = ["#FF4B55", "#8C73FF", "#FF5FA2", "#4FA9FF", "#22C3A6", "#FFC93C", "#FF8A3D", "#9BE15D", "#5CE1E6", "#C084FC"] as const;
