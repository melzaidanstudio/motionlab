/**
 * Wilayah contoh kecil: Sumatra bagian selatan, Jawa bagian barat, Selat Sunda, dan Selat Malaka (stilisasi).
 * Pola untuk wilayah baru:
 *   - pinjam daratan yang sudah ada (NUSANTARA_LANDS) bila bentuk kasarnya cukup,
 *   - tulis ulang daratan yang perlu detail (di sini ujung Sumatra dan ujung barat Jawa di tepi selat),
 *   - kurangi rough karena skala lebih besar (gerigi ikut membesar dengan panjang sisi).
 * Selat Sunda sengaja sedikit dilebarkan supaya cincin pantai tidak menutupnya.
 */
import { DotDef, HillDef, LandDef, makeProjection, makeRegion } from "../geo";
import { NUSANTARA_LANDS } from "./nusantara";

/** 56 px per derajat: bujur 94,5-112 memenuhi lebar bingkai. */
export const SUNDA_PROJ = makeProjection({ lon0: 94.5, lat0: 7.5, x0: 47, y0: 190, k: 56 });

const pick = (id: string, rough: number): LandDef => ({ ...NUSANTARA_LANDS.find((l) => l.id === id)!, rough });

export const SUNDA_LANDS: LandDef[] = [
  pick("asia", 0.12),
  {
    id: "sumatra",
    g: "utama",
    rough: 0.12,
    ll: [
      [95.3, 5.6], [97.5, 5.2], [98.7, 3.8], [100.3, 2.3], [101.5, 1.7], [102.6, 1.0], [103.8, -0.6], [104.5, -1.9], [105.9, -3.0],
      [105.95, -4.0], [105.9, -5.0], [105.75, -5.7], [105.55, -5.85], [105.3, -5.5], [105.12, -5.8], [104.7, -5.92], [104.45, -5.65],
      [103.7, -5.0], [102.3, -4.0], [101, -2.5], [100.3, -1.0], [99.1, 0.3], [98.6, 1.7], [97.5, 2.8], [96.2, 4.2], [95.2, 5.3],
    ],
  },
  pick("bangka", 0.14),
  pick("belitung", 0.14),
  {
    id: "jawa",
    g: "utama",
    rough: 0.1,
    ll: [
      [106.1, -6.05], [106.6, -6.0], [107, -6.05], [108.3, -6.3], [110.4, -6.9], [111.5, -6.6], [112.6, -6.9], [114.4, -7.7], [114.5, -8.7],
      [113.2, -8.3], [111, -8.2], [108.7, -7.7], [106.4, -7.4], [105.6, -6.95], [105.25, -6.8], [105.5, -6.55], [105.8, -6.45], [105.9, -6.2],
    ],
  },
  pick("madura", 0.14),
  pick("kalimantan", 0.12),
];

export const SUNDA_DOTS: DotDef[] = [
  { id: "krakatau", ll: [105.42, -6.1], r: 4 },
  { id: "panaitan", ll: [105.15, -6.58], r: 5 },
  { id: "nias", ll: [97.5, 1.1], r: 8 },
  { id: "siberut", ll: [98.9, -1.3], r: 7 },
  { id: "enggano", ll: [102.25, -5.35], r: 5 },
];

export const SUNDA_HILLS: HillDef[] = [
  [97.0, 3.9, 1.4], [98.4, 2.4, 1.5], [99.8, 0.6, 1.5], [101.0, -1.0, 1.4], [102.2, -2.6, 1.5], [103.6, -4.0, 1.3], [104.7, -5.1, 1.1],
  [106.6, -6.7, 1.0], [107.6, -7.0, 1.2], [109.0, -7.2, 1.2], [110.4, -7.5, 1.1],
  [101.6, 4.6, 1.2], [102.6, 3.4, 1.0], [110.8, -0.8, 1.3], [111.4, 1.2, 1.4],
];

export const SELAT_SUNDA = makeRegion({
  proj: SUNDA_PROJ,
  k: 56,
  lands: SUNDA_LANDS,
  dots: SUNDA_DOTS,
  hills: SUNDA_HILLS,
  focus: [105.9, -5.95], // tinta menyebar dari selat
});
