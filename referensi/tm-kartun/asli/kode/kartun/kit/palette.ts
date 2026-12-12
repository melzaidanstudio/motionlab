import { loadFont as loadFredoka } from "@remotion/google-fonts/Fredoka";
import { loadFont as loadLilita } from "@remotion/google-fonts/LilitaOne";

/**
 * Palet Kartun Datar 2D: warna rata, SATU lapis bayangan per bentuk, dan garis tepi
 * ungu tua (bukan hitam). Cahaya utama dari kiri atas, rim tipis hangat di sisi bayangan.
 */
export const C = {
  line: "#2B2142", // garis tepi semua bentuk
  ink: "#2B2142",
  white: "#FFFDF7",
  // kulit
  skin: "#F2B98E",
  skinShade: "#D88E68",
  skinRim: "#FFE0C2",
  blush: "#F28A86",
  // mata dan mulut
  eyeWhite: "#FFFFFF",
  pupil: "#2B2142",
  mouth: "#6B2638",
  tongue: "#EE7D86",
  teeth: "#FFFFFF",
  // tokoh 1: pengemudi ojek (jaket biru tua + kuning)
  jacket: "#2F67C8",
  jacketShade: "#2049A0",
  jacketRim: "#8DB8FF",
  stripe: "#FFC93C",
  pants: "#3B3A55",
  pantsShade: "#2A2940",
  helmet: "#2F67C8",
  visor: "#9FD8F0",
  // tokoh 2: penumpang (kemeja koral, celana krem)
  shirt: "#F0785A",
  shirtShade: "#C9573E",
  shirtRim: "#FFC2A8",
  khaki: "#D9C08E",
  khakiShade: "#B39765",
  hair: "#3A2A33",
  hairShade: "#271B23",
  hairRim: "#7A5E6E",
  glass: "#2B2142",
  shoe: "#4A3B3F",
  shoeShade: "#33272B",
  sole: "#F4EDE0",
  bag: "#4E8F7A",
  bagShade: "#386B5B",
  // motor
  bike: "#E8573C",
  bikeShade: "#B93F2A",
  bikeRim: "#FFB39E",
  seat: "#3A3046",
  tyre: "#2E2838",
  rimSteel: "#C9CCD8",
  chrome: "#E6E9F2",
  // jalan dan langit sore
  sky: "#9AD3E6",
  sky2: "#C6E7E8",
  sky3: "#FFE5B8",
  sun: "#FFF2C8",
  cloud: "#FFFFFF",
  far: "#B7A6D6",
  far2: "#A08FC6",
  roof: "#D9694A",
  roofShade: "#B24F37",
  wallA: "#FFD58A",
  wallB: "#9ED7C4",
  wallC: "#F7B7A3",
  wallD: "#C9D7F2",
  wallShade: "rgba(43,33,66,0.16)",
  window: "#5C6FA8",
  windowLit: "#FFE9A8",
  tree: "#5DB37E",
  treeShade: "#3F8E60",
  trunk: "#8A5A44",
  fence: "#FFFFFF",
  pave: "#E7DCCB",
  paveLine: "#D3C6B1",
  curb: "#BDB3C9",
  road: "#6A6380",
  roadShade: "#5A5370",
  dash: "#F5EFD9",
  pole: "#7D7590",
  cable: "#3A3150",
  shadow: "rgba(43,33,66,0.22)",
  // efek
  smear: "rgba(255,255,255,0.75)",
  impact: "#FFD23F",
  impact2: "#FF7A45",
  sweat: "#8FD3FF",
} as const;

/** Huruf balon kata: bulat, ramah, jelas di layar HP. */
export const TALK_FONT = loadFredoka("normal", { weights: ["600", "700"], subsets: ["latin"] }).fontFamily;
/** Huruf efek suara dan tawa: tebal, bulat. */
export const SFX_FONT = loadLilita("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;

/** Tebal garis tepi (satuan lokal tokoh/benda). */
export const LINE_W = 5;

/**
 * Arah sisi bayangan di dunia (cahaya dari kiri atas -> bayangan ke kanan bawah).
 * Satu nilai untuk seluruh film supaya semua bentuk konsisten.
 */
export const SHADE_DIR: readonly [number, number] = [0.82, 0.57];
