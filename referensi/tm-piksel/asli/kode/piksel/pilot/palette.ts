/**
 * Palet Piksel 16-bit. Setiap warna punya TIGA versi: malam, fajar, pagi.
 * Gambar disimpan sebagai NOMOR warna (indeks), bukan RGB. Cahaya diganti dengan menukar palet
 * (palette swap), persis seperti konsol 16-bit: piksel tidak berubah, warnanya yang berganti.
 *
 * Menambah warna: tambahkan baris di DEF (nama, [malam, fajar, pagi]). Nama jadi konstanta di C.
 */
import { definePalette, type Tri } from "../kit/palette";

const DEF = [
  ["NONE", ["#000000", "#000000", "#000000"]],
  ["OUT", ["#110c22", "#1e1026", "#2a1620"]], // garis tepi semua tokoh dan benda
  // langit, gradasi atas -> cakrawala
  ["SKY0", ["#0b1238", "#26275e", "#4a78b8"]],
  ["SKY1", ["#141d4e", "#4a3f80", "#74a4d4"]],
  ["SKY2", ["#212c66", "#9a5a8a", "#a6cce4"]],
  ["SKY3", ["#33407e", "#ec9068", "#f4dca8"]],
  ["SUN", ["#e89a6a", "#ffcf72", "#fff4c8"]],
  ["STAR", ["#c4ccff", "#d8b0c8", "#f6f2e0"]],
  // lapisan jauh dan tengah
  ["HILL", ["#111838", "#352a56", "#5f7f9e"]],
  ["HILL2", ["#19224a", "#53406e", "#87a6bd"]],
  ["HOUSE", ["#161a36", "#432f4c", "#7f6466"]],
  ["HOUSEL", ["#222748", "#6e4656", "#b88676"]],
  ["WIN", ["#ffc65e", "#ffcb6a", "#6c5868"]],
  // tanah / jalan
  ["GR0", ["#16172c", "#352638", "#634a44"]],
  ["GR1", ["#20213a", "#543a44", "#93705a"]],
  ["GR2", ["#2f2f4a", "#7a5450", "#c49a72"]],
  // kayu
  ["WD0", ["#1a1222", "#341c24", "#4e2c20"]],
  ["WD1", ["#2a1d32", "#62352c", "#844f32"]],
  ["WD2", ["#3e2c3c", "#8e5638", "#b47846"]],
  ["WD3", ["#563e4c", "#bf7a48", "#e2aa6a"]],
  // atap seng
  ["RF0", ["#22263e", "#463c56", "#677080"]],
  ["RF1", ["#363c56", "#6a5c76", "#a3adb6"]],
  // kulit
  ["SK0", ["#5e4048", "#9a5844", "#b06a46"]],
  ["SK1", ["#80585a", "#c88062", "#dc9a6c"]],
  // kerudung mawar
  ["KR0", ["#5e3452", "#a8465e", "#c04e68"]],
  ["KR1", ["#80466a", "#dc6e88", "#f08ca2"]],
  // gamis nila
  ["BL0", ["#1a2046", "#2c3266", "#30407a"]],
  ["BL1", ["#28315e", "#434e90", "#4f64aa"]],
  // celemek krem
  ["AP0", ["#5e5e78", "#b49c96", "#d4c6a8"]],
  ["AP1", ["#8e8ca4", "#e6ceb8", "#f8eed6"]],
  // kucing oranye
  ["CT0", ["#6e4038", "#bc5c38", "#d6702c"]],
  ["CT1", ["#9a6048", "#ea8a46", "#f8a24a"]],
  ["CT2", ["#a0929c", "#f2c8a0", "#fbe2ba"]],
  // teko blirik hijau
  ["TK0", ["#1c3a3c", "#2c6648", "#36864c"]],
  ["TK1", ["#2e5e56", "#4c9c62", "#6abe70"]],
  ["GLS", ["#6676a0", "#cac6d8", "#eaf6fa"]],
  ["COF", ["#160c10", "#28100e", "#38160c"]],
  ["COFH", ["#462824", "#7a3c22", "#9c5428"]],
  ["STM", ["#8c92bc", "#ecdcdc", "#ffffff"]],
  ["LAMP", ["#ffb458", "#ffc06c", "#ffd88e"]],
  ["RED", ["#b8304a", "#e04848", "#e8503a"]],
  ["PINK", ["#9a5470", "#e88088", "#f4947e"]],
  ["EYEW", ["#c8c4d4", "#f4ece4", "#fffaf0"]],
  ["LEAF", ["#0e1a2c", "#2a3440", "#3e6a46"]],
  ["LEAF2", ["#16263a", "#3e4c4c", "#5e8e56"]],
  // UI kotak dialog: tidak ikut cahaya
  ["UIBG", ["#181636", "#181636", "#181636"]],
  ["UIBG2", ["#2a2858", "#2a2858", "#2a2858"]],
  ["UIBD", ["#f4c262", "#f4c262", "#f4c262"]],
  ["UITX", ["#fbf2da", "#fbf2da", "#fbf2da"]],
  ["UISH", ["#07060f", "#07060f", "#07060f"]],
  ["UIRED", ["#e8504a", "#e8504a", "#e8504a"]],
] as const satisfies readonly (readonly [string, Tri])[];

export const PAL = definePalette(DEF);
export const C = PAL.C;
export const PALETTE_SIZE = PAL.size;
export const LIT = PAL.LIT;
export const SHADE = PAL.SHADE;
export const paletteAt = (t: number): Uint32Array => PAL.at(t);
const ramp = PAL.ramp;
ramp("GR0", "GR1", "GR2");
ramp("WD0", "WD1", "WD2", "WD3");
ramp("SK0", "SK1");
ramp("KR0", "KR1");
ramp("BL0", "BL1");
ramp("AP0", "AP1");
ramp("CT0", "CT1", "CT2");
ramp("TK0", "TK1");
ramp("RF0", "RF1");
ramp("HOUSE", "HOUSEL");
ramp("COF", "COFH");
ramp("LEAF", "LEAF2");
ramp("HILL", "HILL2");
SHADE[C.WD0] = C.OUT;
SHADE[C.GR0] = C.OUT;
