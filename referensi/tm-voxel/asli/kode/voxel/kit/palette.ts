/**
 * Palet + huruf gaya Dunia Kotak 3D.
 * Warna rata per kubus (sedikit variasi terang-gelap otomatis di `Voxels`), tanpa tekstur gambar.
 */
import { loadFont as loadLilita } from "@remotion/google-fonts/LilitaOne";
import { loadFont as loadBaloo } from "@remotion/google-fonts/Baloo2";

export const W = 1080;
export const H = 1920;
export const FPS = 30;

/** Huruf judul/caption: tebal membulat, seperti huruf mainan. */
export const { fontFamily: BLOCK } = loadLilita("normal", { weights: ["400"], subsets: ["latin"] });
/** Huruf kecil (label, sumber, CTA kecil). */
export const { fontFamily: ROUND } = loadBaloo("normal", { weights: ["600", "800"], subsets: ["latin"] });

/** Palet dunia. Satu nama = satu peran; tokoh dan benda baru ambil dari sini dulu. */
export const C = {
  // tanah
  grass: "#7cc45a",
  grassDark: "#5fa847",
  grassLight: "#9bd66b",
  dirt: "#a8754a",
  dirtDark: "#86593a",
  sand: "#ecd49a",
  stone: "#9aa1a8",
  stoneDark: "#737b84",
  water: "#4fb3e0",
  waterDeep: "#2f86c2",
  snow: "#f3f6fa",
  // tumbuhan
  leaf: "#4fae5a",
  leafDark: "#3a8f4b",
  leafLight: "#6fca6a",
  trunk: "#8a5a3b",
  flowerA: "#ff7aa8",
  flowerB: "#ffd34d",
  // bangunan
  plank: "#d39a5e",
  plankDark: "#b27c45",
  brick: "#d9674e",
  roof: "#c94f4f",
  roofDark: "#a43c43",
  glass: "#bfe8ff",
  lamp: "#ffd56b",
  // api / gunung api
  lava: "#ff6a1f",
  lavaHot: "#ffc23a",
  magma: "#e83a1c",
  rock: "#5b5463",
  rockDark: "#3d3846",
  ash: "#8d8790",
  // tokoh
  skin: "#f2c49b",
  skinDark: "#dba57c",
  hoodie: "#ff8c3a",
  hoodieDark: "#e2702a",
  shorts: "#3f6fd1",
  hair: "#5a3624",
  shoe: "#3a3340",
  eye: "#2a2233",
  cheek: "#ff9aa2",
  // kura-kura
  shell: "#5d8a4a",
  shellDark: "#46703a",
  shellRim: "#c9b26a",
  turtle: "#9fe47c",
  turtleDark: "#6fc05a",
  babyShell: "#ffb43a",
  babyShellDark: "#f08a24",
  // teks
  ink: "#1d1630",
  textFill: "#ffffff",
  textHot: "#ffd23f",
  badge: "#ffd23f",
} as const;
