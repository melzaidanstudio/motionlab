import { loadFont as loadJakarta } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadBricolage } from "@remotion/google-fonts/BricolageGrotesque";

/** Teks UI aplikasi chat: nama, isi pesan, jam. */
export const UI = loadJakarta("normal", { weights: ["500", "600", "700", "800"], subsets: ["latin"] }).fontFamily;
/** Italic untuk status "sedang mengetik…" dan pesan yang ditarik. */
loadJakarta("italic", { weights: ["500", "600"], subsets: ["latin"] });
/** Caption reaksi di pita atas dan huruf stiker. */
export const DISPLAY = loadBricolage("normal", { weights: ["700", "800"], subsets: ["latin"] }).fontFamily;

/**
 * Palet "jeruk dan nila". Aplikasi chat buatan sendiri: kepala jingga, gelembung saya nila tua,
 * gelembung orang lain putih dengan garis warna anggota di kiri. Ganti nilai di sini untuk tema lain.
 */
export const C = {
  canvas: "#1A1426", // latar di luar HP
  canvasGlow: "#FF6A3D",
  bezel: "#0D0A14",
  header: "#FF6A3D", // kepala aplikasi
  headerDeep: "#E9532A",
  headerInk: "#FFF7F0",
  headerSoft: "rgba(255,247,240,0.78)",
  wall: "#FBF3EA", // dinding chat
  wallDot: "#EADCCB",
  mine: "#2D2B55", // gelembung saya
  mineInk: "#FFF6EE",
  mineSoft: "rgba(255,246,238,0.62)",
  theirs: "#FFFFFF",
  ink: "#231F33",
  ink2: "#6E6880",
  ink3: "#A9A3B6",
  line: "rgba(35,31,51,0.10)",
  pill: "#F1E3D3", // pesan sistem
  pillInk: "#7A5A3C",
  accent: "#FF6A3D",
  danger: "#E5383B",
  read: "#FFB547", // mata "dilihat" di gelembung saya
  keyboard: "#E4DEEA",
  key: "#FFFFFF",
  keyInk: "#4A4458",
  captionInk: "#FFF7F0",
  captionHot: "#FFB547",
} as const;

export const W = 1080;
export const H = 1920;

/** Tata letak layar (piksel kanvas). Teks penting tetap di y 320-1580. */
export const L = {
  camTop: 64, // pita kamera reaksi
  camSize: 216,
  phoneX: 54,
  phoneY: 318,
  phoneW: 972,
  bezel: 14,
  statusH: 52,
  headerH: 132,
  chatBottom: 1588, // batas bawah area chat (atas kolom ketik)
  inputH: 116,
} as const;

/** Ukuran huruf pesan, nyaman dibaca di layar HP (lebar 360 px = 1/3). */
export const T = {
  msg: 44,
  name: 30,
  meta: 24,
  system: 32,
  caption: 66,
} as const;
