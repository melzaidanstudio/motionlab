import { loadVariableFont as loadArchivo } from "@remotion/google-fonts/Archivo";
import { loadVariableFont as loadNews } from "@remotion/google-fonts/Newsreader";

/**
 * DISPLAY: Archivo variable, dua sumbu: wght 100-900 dan wdth 62-125.
 * Huruf bisa menebal, menipis, melebar, menyempit secara halus per frame (fontVariationSettings).
 */
export const DISPLAY = loadArchivo("normal", { subsets: ["latin"] }).fontFamily;
/** LIGHT: Newsreader miring tipis. Suara pelan yang berbisik di samping kata besar. */
export const LIGHT = loadNews("italic", { subsets: ["latin"] }).fontFamily;

/** Palet kontras tinggi: hitam, putih tulang dingin, SATU warna listrik (volt). */
export const C = {
  black: "#0A0A0B",
  ink2: "#161618",
  ghost: "#1C1C20",
  dim: "#6E6E73",
  paper: "#EEEDE8",
  volt: "#C6FF1A",
} as const;

export const W = 1080;
export const H = 1920;
export const FPS = 30;
/** Ketukan tersirat: 120 BPM = 15 frame. Semua hentakan jatuh di kelipatan BEAT (atau setengahnya). */
export const BEAT = 15;

/** Zona aman teks penting (y layar). */
export const SAFE = { top: 300, bottom: 1500 } as const;

/** Gaya variabel: tulis `vf(900, 125)` di style.fontVariationSettings. */
export const vf = (wght: number, wdth = 100): string => `"wght" ${Math.round(wght)}, "wdth" ${wdth.toFixed(1)}`;
