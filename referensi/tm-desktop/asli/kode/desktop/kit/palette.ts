/**
 * Palet, ukuran, dan huruf "Desktop Jadul" (sistem operasi fiktif KENARI 2000).
 *
 * Semua gambar desktop digambar di LAYAR LOGIS 360x640 lalu diperbesar U=3 kali ke 1080x1920.
 * Jadi 1 piksel OS = 3 px video: garis bevel, ikon 16x16, dan huruf terlihat kotak-kotak seperti monitor lama.
 * Di dalam <Screen> kamu selalu bekerja dalam satuan logis (0..360, 0..640).
 */
import { loadFont as loadPixelify } from "@remotion/google-fonts/PixelifySans";
import { loadFont as loadVT323 } from "@remotion/google-fonts/VT323";

export const W = 1080;
export const H = 1920;
/** Perbesaran layar logis -> video. */
export const U = 3;
/** Ukuran layar logis. */
export const LW = 360;
export const LH = 640;

/** Huruf antarmuka (judul jendela, tombol, ikon, teks besar). */
export const UI = loadPixelify("normal", { weights: ["400", "700"], subsets: ["latin"] }).fontFamily;
/** Huruf monospace: chat, terminal, billing, alamat folder, cap waktu CCTV. */
export const MONO = loadVT323("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;

/** Palet KENARI 2000. Abu-abu hangat + biru-hijau tua untuk jendela aktif + kuning kenari untuk logo. */
export const K = {
  // abu-abu antarmuka (bevel)
  face: "#C6C3B8", // permukaan jendela/tombol
  light: "#FFFEF6", // tepi terang bevel
  mid: "#E3E0D6", // tepi terang dalam
  shade: "#858173", // tepi gelap dalam
  dark: "#1C1B17", // tepi paling gelap / garis
  field: "#FFFEF6", // isi kolom teks / daftar
  // judul jendela aktif (gradasi) dan nonaktif
  title0: "#0B4F55",
  title1: "#2E9C8F",
  titleOff0: "#7F7C70",
  titleOff1: "#ADA99C",
  titleText: "#FFFEF6",
  select: "#0B4F55", // sorotan pilihan
  // wallpaper (ungu senja berdither)
  wall0: "#2A1E45",
  wall1: "#4A2F63",
  wall2: "#7A4469",
  // aksen
  canary: "#F5C518",
  canaryDark: "#B98A0A",
  red: "#C8262B",
  green: "#2E9C4F",
  blue: "#2457B8",
  orange: "#E2731C",
  link: "#1D3FA8",
  tooltip: "#FFF2B0", // kartu teks besar (catatan kuning)
  ink: "#1C1B17",
  // CRT
  glass: "#0A0B0A",
  bezel: "#2B2925",
  bezelHi: "#4A463F",
  phosphor: "#7CFF9B",
} as const;

export type Pt = { x: number; y: number };
