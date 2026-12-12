import { loadFont as loadTilt } from "@remotion/google-fonts/TiltNeon";
import { loadFont as loadMono } from "@remotion/google-fonts/ShareTechMono";

/** Huruf tabung neon untuk papan nama dan kartu judul. */
export const NEON = loadTilt("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
/** Huruf terminal untuk caption (pesan di layar ponsel kurir / monitor CRT). */
export const MONO = loadMono("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
