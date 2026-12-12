import { loadFont as loadAlegreya } from "@remotion/google-fonts/Alegreya";
import { loadFont as loadAlegreyaSC } from "@remotion/google-fonts/AlegreyaSC";

export const W = 1080;
export const H = 1920;
export const FPS = 30;

/**
 * Palet batik: semua warna berasal dari "celupan". Mori (kain putih gading), malam (lilin kuning),
 * soga (cokelat), nila/indigo (biru), dan warna kulit yang juga diambil dari keluarga soga.
 */
export const MORI = { base: "#F2E8D2", shade: "#E3D5B8", thread: "#CDBB98" };
export const MALAM = { wax: "#E2BE6A", waxDeep: "#B88D3C", gloss: "#FFF1C9" };
export const SOGA = { light: "#B5713F", mid: "#8A4A22", deep: "#5B3016", night: "#3B1E0D" };
export const NILA = { light: "#5878A6", mid: "#2E4A7A", deep: "#1C2E52", ink: "#121E38" };
export const KULIT = { base: "#B26C3C", shade: "#83461F", deep: "#5E2F12", light: "#D29763" };
export const TEMBAGA = { base: "#B8743A", light: "#E3A764", dark: "#6E3D17" };
export const PENSIL = "#5F5B57";

/** Garis "malam" yang sudah dilorod: krem pucat. */
export const KREM = "#F4EAD3";

export const HEAD = loadAlegreyaSC("normal", { weights: ["800"], subsets: ["latin"] }).fontFamily;
export const BODY = loadAlegreya("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily;
export const BODY_I = loadAlegreya("italic", { weights: ["500"], subsets: ["latin"] }).fontFamily;

/** Kain kerja di tengah layar (koordinat frame 1080x1920). */
export const CLOTH = { x: 110, y: 640, w: 860, h: 780 };
