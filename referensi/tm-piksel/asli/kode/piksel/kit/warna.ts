/**
 * Palet kit: dipakai tokoh dan tempat di kit/ (penjelajah, gua) dan cerita baru.
 * Tingkat cahaya t: 0 = gelap (nila tua), 0.5 = normal (obor), 1 = terang hangat. Satu hex = versi
 * normal; versi gelap dan terang diturunkan otomatis. Warna UI ditulis tiga kali supaya tidak berubah.
 *
 * Menambah warna untuk tempat baru: tambah baris ["NAMA", "#hex"], lalu daftarkan ramp-nya di bawah.
 * Batas 255 warna.
 */
import { definePalette } from "./palette";

const UI = (h: string) => [h, h, h] as const;

const DEF = [
  ["NONE", "#000000"],
  ["OUT", ["#07060f", "#120c1c", "#1c1220"]],
  // batu gua, 5 tingkat (ungu-coklat)
  ["RK0", "#1a1424"],
  ["RK1", "#2c2034"],
  ["RK2", "#463244"],
  ["RK3", "#684a56"],
  ["RK4", "#906a68"],
  // lantai pasir
  ["SN0", "#352628"],
  ["SN1", "#583e34"],
  ["SN2", "#85603e"],
  // lumut, daun, langit luar
  ["MS0", "#1c3832"],
  ["MS1", "#2e5c44"],
  ["LF0", "#2c6238"],
  ["LF1", "#58a050"],
  ["SKY0", "#7ec4ea"],
  ["SKY1", "#c4ecf4"],
  ["DAY", "#fff4cc"],
  // api obor
  ["FR0", ["#8a2a24", "#c8382a", "#d84a2c"]],
  ["FR1", ["#c86a2a", "#f28a2a", "#ffa040"]],
  ["FR2", ["#f0c050", "#ffd65a", "#ffe27a"]],
  ["FR3", ["#fff0c0", "#fff8dc", "#ffffff"]],
  ["ST0", "#4a2a1c"],
  ["ST1", "#7a4a2a"],
  // penjelajah
  ["SK0", "#b0684a"],
  ["SK1", "#e49c70"],
  ["HR0", "#2a1620"],
  ["HR1", "#52302c"],
  ["JK0", "#b0521c"],
  ["JK1", "#e8882e"],
  ["SC0", "#962838"],
  ["SC1", "#d83c4c"],
  ["PN0", "#585636"],
  ["PN1", "#8a8656"],
  ["BT0", "#3a2218"],
  ["BT1", "#6e4026"],
  ["BP0", "#285446"],
  ["BP1", "#428a6a"],
  ["HT0", "#9a7240"],
  ["HT1", "#d2a864"],
  // pintu batu + simbol bercahaya
  ["DR0", "#22323a"],
  ["DR1", "#3a5258"],
  ["DR2", "#5a7676"],
  ["RN0", ["#1a5a6a", "#1c7c8c", "#2a9aa8"]],
  ["RN1", ["#2aa8b8", "#34d0dc", "#5ae4ec"]],
  ["RN2", ["#8ae8e8", "#b0fff6", "#e0fffc"]],
  // suara lorong (hantu)
  ["GH0", "#5a4a8a"],
  ["GH1", "#b6a6ec"],
  // air
  ["WT0", "#141c2c"],
  ["WT1", "#24364c"],
  ["EYEW", "#fff8ee"],
  ["PINK", "#f08a8a"],
  ["RED", "#e04040"],
  ["GEM", ["#e0d080", "#fff6a8", "#ffffe0"]],
  // UI: tidak ikut cahaya
  ["UIBG", UI("#141230")],
  ["UIBG2", UI("#26245a")],
  ["UIBD", UI("#f4c262")],
  ["UITX", UI("#fbf2da")],
  ["UISH", UI("#07060f")],
  ["UIRED", UI("#e8504a")],
  ["UIA0", UI("#14707e")],
  ["UIA", UI("#3cd6dc")],
  ["UIB0", UI("#9a4418")],
  ["UIB", UI("#f4903a")],
  ["UIDIM", UI("#5a5880")],
] as const;

export const KIT = definePalette(DEF);
export const C = KIT.C;
const r = KIT.ramp;
r("RK0", "RK1", "RK2", "RK3", "RK4");
r("SN0", "SN1", "SN2");
r("MS0", "MS1");
r("LF0", "LF1");
r("SKY0", "SKY1", "DAY");
r("FR0", "FR1", "FR2", "FR3");
r("ST0", "ST1");
r("SK0", "SK1");
r("HR0", "HR1");
r("JK0", "JK1");
r("SC0", "SC1");
r("PN0", "PN1");
r("BT0", "BT1");
r("BP0", "BP1");
r("HT0", "HT1");
r("DR0", "DR1", "DR2");
r("RN0", "RN1", "RN2");
r("GH0", "GH1");
r("WT0", "WT1");
KIT.SHADE[C.RK0] = C.OUT;
KIT.SHADE[C.SN0] = C.RK0;
KIT.SHADE[C.WT0] = C.OUT;
KIT.SHADE[C.DR0] = C.RK0;
KIT.SHADE[C.MS0] = C.RK0;

/** Warna UI siap pakai untuk dialogBox dan voteCard. */
export const KIT_UI = { bg: C.UIBG, bg2: C.UIBG2, border: C.UIBD, text: C.UITX, shadow: C.UISH, accent: C.UIRED } as const;
