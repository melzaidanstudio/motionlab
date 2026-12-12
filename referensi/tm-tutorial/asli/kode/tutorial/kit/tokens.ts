import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadOnest } from "@remotion/google-fonts/Onest";
import { loadFont as loadMono } from "@remotion/google-fonts/IBMPlexMono";

/** Huruf di DALAM aplikasi (UI perangkat lunak): sans netral. */
export const UI = loadInter("normal", { weights: ["400", "500", "600", "700", "800"], subsets: ["latin"] }).fontFamily;
/** Huruf lapisan tutorial (judul langkah, callout, badge): grotesk tebal. */
export const HEAD = loadOnest("normal", { weights: ["600", "700", "800", "900"], subsets: ["latin"] }).fontFamily;
/** Tombol keyboard, timecode, label teknis. */
export const MONO = loadMono("normal", { weights: ["500", "600"], subsets: ["latin"] }).fontFamily;

/**
 * Dua dunia warna:
 * - Lapisan tutorial (meja grafit + penanda lime) = suara pengajar.
 * - Aplikasi (abu terang + biru kobalt) = layar yang direkam.
 * Lime HANYA dipakai lapisan tutorial, tidak pernah di dalam aplikasi.
 */
export const C = {
  // meja / lapisan tutorial
  desk: "#15171B",
  deskDot: "rgba(255,255,255,0.07)",
  bezel: "#0A0B0D",
  bezelEdge: "#30343B",
  alu: "#BFC4CB",
  aluDark: "#8D939B",
  text: "#F3F5F7",
  textSoft: "#A3AAB5",
  marker: "#C8F03C",
  markerDeep: "#9FC71A",
  markerInk: "#141A05",
  dim: "rgba(7,9,13,0.68)",
  rec: "#FF4D4D",
  // aplikasi
  wall: "#C7CFDA",
  wall2: "#AEB9C8",
  appBg: "#F4F5F7",
  side: "#F8F9FB",
  surface: "#FFFFFF",
  line: "#E1E5EB",
  lineStrong: "#C9CFD8",
  ink: "#161A22",
  ink2: "#5A6372",
  ink3: "#97A0AD",
  brand: "#2F5BEA",
  brandDeep: "#2147C4",
  brandSoft: "#E7EDFD",
  ok: "#169A54",
  okSoft: "#E1F4E9",
  warn: "#B7791F",
  warnSoft: "#FDF1DC",
} as const;

/** Kanvas 9:16 dan zona tetap. Teks penting di y 300-1640. */
export const W = 1080;
export const H = 1920;

export type Rect = { x: number; y: number; w: number; h: number };

/** Layar laptop (viewport tempat desktop direkam). */
export const VIEW: Rect = { x: 40, y: 540, w: 1000, h: 860 };

export const Z = {
  rec: 290, // baris REC + timecode (dekoratif)
  progress: 330, // bar langkah
  header: 404, // badge + judul langkah
  bottom: 1462, // zona bawah: keystroke, peta layar, toast
} as const;
