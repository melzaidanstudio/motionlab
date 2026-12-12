import { loadFont as loadGeist } from "@remotion/google-fonts/Geist";
import { loadFont as loadSpectral } from "@remotion/google-fonts/Spectral";

/** Sans tegas untuk judul, angka, label, isi. */
export const SANS = loadGeist("normal", { weights: ["400", "500", "600", "700", "800"], subsets: ["latin"] }).fontFamily;
/** Serif halus untuk kalimat pembuka, kutipan, tahun. Italik = suara "manusia" perusahaan. */
export const SERIF = loadSpectral("normal", { weights: ["400", "500", "600"], subsets: ["latin"] }).fontFamily;
loadSpectral("italic", { weights: ["400", "500"], subsets: ["latin"] });

/**
 * MEREK. Ganti blok ini untuk perusahaan lain: satu warna merek + netral.
 * `shape` = bentuk logo di BrandMark ("kite" | "arch" | "stack").
 */
export const BRAND = {
  name: "Nusa Kreatif Digital",
  legal: "PT Nusa Kreatif Digital",
  short: "NKD",
  shape: "kite" as "kite" | "arch" | "stack",
  color: "#0B6B55",
  deep: "#06483A",
  soft: "#DDEEE7",
  tint: "#EEF6F2",
} as const;

/** Netral: abu dingin, bukan krem. */
export const C = {
  paper: "#F3F4F2",
  card: "#FFFFFF",
  ink: "#111417",
  ink2: "#4E555C",
  ink3: "#8E959B",
  line: "#D7DBD8",
  hair: "rgba(17,20,23,0.07)",
  onBrand: "#FFFFFF",
  onBrand2: "rgba(255,255,255,0.72)",
} as const;

export const W = 1080;
export const H = 1920;
/** Grid 6 kolom: margin 72, gutter 24, kolom 136. */
export const G = { m: 72, gut: 24, col: 136, inner: 936 } as const;
/** x kiri kolom ke-i (0..5) dan lebar n kolom. */
export const colX = (i: number): number => G.m + i * (G.col + G.gut);
export const span = (n: number): number => n * G.col + (n - 1) * G.gut;

/** Zona aman: kepala merek 236-300, isi 340-1500, strip kemajuan 1540. */
export const Z = { head: 236, top: 340, bottom: 1500, progress: 1548 } as const;

/** Bayangan kartu: tipis, tajam, profesional. */
export const SHADOW = "0 1px 0 rgba(17,20,23,0.06), 0 18px 40px -22px rgba(17,20,23,0.28)";
export const RADIUS = 14;
