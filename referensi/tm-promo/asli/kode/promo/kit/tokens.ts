/**
 * TOKENS: satu-satunya file yang perlu diubah untuk memakai kit ini di toko lain.
 * Ganti nama toko, warna, dan font di sini; semua komponen membaca dari sini.
 */
import { loadFont as loadDela } from "@remotion/google-fonts/DelaGothicOne";
import { loadFont as loadGrotesk } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadMarker } from "@remotion/google-fonts/PermanentMarker";

const dela = loadDela("normal", { weights: ["400"], subsets: ["latin"] });
const grotesk = loadGrotesk("normal", { weights: ["500", "700"], subsets: ["latin"] });
const marker = loadMarker("normal", { weights: ["400"], subsets: ["latin"] });

/** Font (Google Fonts, OFL). */
export const FONT = {
  /** Angka harga, persen, judul slam: blok tebal lebar. */
  display: dela.fontFamily,
  /** Label, nama produk, keterangan kecil. */
  label: grotesk.fontFamily,
  /** Coretan tangan: catatan, "hemat!", panah. */
  hand: marker.fontFamily,
};

/** Identitas toko. */
export const BRAND = {
  name: "Toko Lemari Kita",
  /** Baris kedua logo (kecil). */
  tagline: "baju harian, harga teman",
  /** Teks berjalan di pita. */
  ticker: ["FLASH SALE", "DISKON 50%", "TOKO LEMARI KITA", "CUMA HARI INI"],
};

/**
 * Palet. Aturan pakai:
 * - `field` = latar utama (merah muda panas), `fieldDeep` = sinar sunburst dan bayangan cetak.
 * - `acid` = SATU-SATUNYA warna untuk harga baru, stiker diskon, tombol. Jangan dipakai untuk dekorasi.
 * - `paper` = label harga, kartu produk, voucher. `ink` = garis luar dan teks.
 * - `pop` dan `sun` = warna kain produk dan konfeti saja.
 */
export const C = {
  field: "#FF3D7F",
  fieldDeep: "#E5236A",
  shadow: "#9E0F45",
  acid: "#D2FF3C",
  paper: "#FFF3E4",
  paperDeep: "#F1DFC8",
  ink: "#1A1220",
  inkSoft: "#5B4A5E",
  pop: "#7A5CFF",
  popSoft: "#E4DCFF",
  sun: "#FF8A3D",
  steel: "#2B2631",
  steelLight: "#4A4352",
} as const;

export const W = 1080;
export const H = 1920;
/** Garis luar standar semua ilustrasi dan kartu. */
export const STROKE = 6;
/** Bayangan cetak keras (geser, tanpa blur) untuk kartu, stiker, tombol. */
export const printShadow = (d = 12, color: string = C.shadow) => `${d}px ${d}px 0 ${color}`;
