import { loadFont as loadLimelight } from "@remotion/google-fonts/Limelight";
import { loadFont as loadJosefin } from "@remotion/google-fonts/JosefinSans";

/**
 * Palet gouache kering Kartun Retro 50an. HANYA warna ini (plus turunan yang sudah ada di sini).
 * Oker, teal, karat, krem, navy: kusam, hangat, tanpa warna neon dan tanpa hitam murni.
 * Tiap warna punya versi Lt (sisi terang) / Dk (sisi bayangan): bayangan = satu bidang rata lebih gelap.
 */
export const K = {
  skyTop: "#264f78",
  skyMid: "#3f6f97",
  skyLow: "#9db8bf",
  cream: "#e6d6ae",
  creamLt: "#efe3c3",
  creamDk: "#cdb68a",
  creamShade: "#b9a073",
  ochre: "#c8933f",
  ochreLt: "#d9b26b",
  ochreDk: "#a7742f",
  sand: "#d4ab62",
  sandDk: "#b98a45",
  teal: "#2f6f6b",
  tealDk: "#21504e",
  tealLt: "#4d8c86",
  rust: "#a8492a",
  rustDk: "#76321d",
  navy: "#1c2130",
  navy2: "#2a3245",
  navy3: "#3a4459",
  skin: "#c58a5c",
  skinDk: "#9d6741",
  /** kulit sisi jauh (lengan/kaki di belakang badan) */
  skinFar: "#7f5133",
  alu: "#cbc6b2",
  aluDk: "#9e9a87",
  meat: "#6a4630",
  meatLt: "#8c6244",
  ginger: "#c66a2e",
  gingerDk: "#8f4420",
  gingerFar: "#a3531f",
  mouth: "#4a1c13",
  glass: "#a9c4bb",
  coat: "#243142",
  coatDk: "#161d2a",
  coatLt: "#3a4d63",
  leather: "#8f5a32",
  leatherDk: "#6a4024",
  /** dinding teal pudar (rumah, pagar) */
  wallTeal: "#7d9792",
  /** kayu gelap pintu */
  doorDk: "#3b2f26",
  /** merah semangka */
  melonRed: "#b8433a",
} as const;

/** Huruf judul/teks besar: Limelight (OFL), huruf papan nama tahun 50an. */
export const TITLE = loadLimelight("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
/** Huruf kecil/label: Josefin Sans 600/700 (OFL), geometris mid-century. */
export const SMALL = loadJosefin("normal", { weights: ["600", "700"], subsets: ["latin"] }).fontFamily;
