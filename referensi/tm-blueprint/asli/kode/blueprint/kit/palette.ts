// Cetak Biru: palet, ukuran, dan font. Semua warna gaya lewat sini.
import { loadFont as loadMono } from "@remotion/google-fonts/IBMPlexMono";
import { loadFont as loadCond } from "@remotion/google-fonts/BarlowCondensed";

export const W = 1080;
export const H = 1920;
export const FPS = 30;

export const C = {
  table: "#061A30", // meja gelap di luar lembar
  paper: "#0F4274", // biru Prusia, tengah lembar
  paperEdge: "#0A3260", // biru lebih tua di tepi lembar
  line: "#EEF6FF", // garis utama putih
  cyan: "#8FE8FF", // sorotan: hal yang sedang dijelaskan
  faint: "#BFD9F2", // garis bantu (dipakai dengan opasitas rendah)
  red: "#FF7E6B", // pensil merah koreksi: hal yang salah / tertahan
  fill: "rgba(238,246,255,0.07)", // isian tipis bagian padat
  chip: "#0E3D6B", // latar label di atas arsiran
};

const mono = loadMono("normal", { weights: ["400", "500", "600"], subsets: ["latin"] });
const cond = loadCond("normal", { weights: ["500", "600", "700"], subsets: ["latin"] });
export const MONO = mono.fontFamily;
export const COND = cond.fontFamily;
