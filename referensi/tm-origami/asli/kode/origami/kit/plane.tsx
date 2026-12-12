/**
 * Pesawat kertas yang benar-benar terlipat dari satu lembar (2 x 2.8 satuan lembar, lalu diskalakan).
 * Pola lipatan (koordinat lembar datar, hidung di y = H):
 *   1. dua sudut atas dilipat ke garis tengah (punggung putih terlihat)   -> `corner` 0..1
 *   2. dilipat dua di garis tengah (lunas turun)                          -> `half`   0..1
 *   3. sayap dilipat keluar sampai datar                                 -> `wing`   0..1
 * Hanya separuh kiri yang ditulis; separuh kanan = cermin (scale x -1).
 * Arah lokal pesawat jadi: depan = -z, atas = +y (sesudah rotasi di <PaperPlane>).
 */
import React from "react";
import { Hinge, Slab } from "./fold";
import { creasedTexture, paper, type P2 } from "./paper";
import { DEG } from "./motion";

const H = 2.8;
const K = 0.34; // lebar lunas di ekor
const T = 0.016;
const XI = -K / H; // titik potong garis sayap dengan tepi lipatan sudut

const BOX = { x0: -1, y0: 0, w: 2, h: H };
const CREASES: [number, number, number, number][] = [
  [0, 0, 0, H],
  [0, H, -K, 0],
  [0, H, K, 0],
  [0, H, -1, H - 1],
  [0, H, 1, H - 1],
];

// potongan separuh kiri (koordinat lembar asli, sebelum dilipat)
const KEEL: P2[] = [
  [0, H],
  [0, 0],
  [-K, 0],
];
const WING: P2[] = [
  [0, H],
  [-K, 0],
  [-1, 0],
  [-1, H - 1],
];
// segitiga sudut, dibelah oleh garis sayap supaya ikut melipat dengan bagian yang benar
const FLAP_W: P2[] = [
  [0, H],
  [-1, H - 1],
  [-1, H + XI],
];
const FLAP_K: P2[] = [
  [0, H],
  [-1, H + XI],
  [-1, H],
];

const FLAP_AXIS: [number, number, number] = [-1, -1, 0];
const WING_AXIS: [number, number, number] = [-K, -H, 0];

export type PlaneFold = { corner: number; half: number; wing: number; flutter?: number };
export const FOLDED: PlaneFold = { corner: 1, half: 1, wing: 1 };

const Half: React.FC<{ fold: PlaneFold; color: string }> = ({ fold, color }) => {
  const tex = creasedTexture("plane-sheet", BOX, CREASES, 512);
  const pp = paper(color, tex);
  const flapA = -Math.PI * fold.corner;
  const keelA = -80 * DEG * fold.half;
  const wingA = -(84 * DEG * fold.wing + (fold.flutter ?? 0));
  const flap = (poly: P2[]) => (
    <Hinge p={[0, H, T / 2]} d={FLAP_AXIS} angle={flapA}>
      <Slab poly={poly} paper={pp} t={T} uv={BOX} />
    </Hinge>
  );
  return (
    <Hinge p={[0, 0, -T / 2]} d={[0, 1, 0]} angle={keelA}>
      <Slab poly={KEEL} paper={pp} t={T} uv={BOX} />
      {flap(FLAP_K)}
      <Hinge p={[0, H, T / 2]} d={WING_AXIS} angle={wingA}>
        <Slab poly={WING} paper={pp} t={T} uv={BOX} />
        {flap(FLAP_W)}
      </Hinge>
    </Hinge>
  );
};

/**
 * Pesawat di ruang dunia. `scale` = satuan lembar -> dunia (0.17 => panjang ~0.48).
 * Titik asal = kira-kira titik berat; depan = -z, atas = +y.
 */
export const PaperPlane: React.FC<{ fold: PlaneFold; color: string; scale?: number }> = ({ fold, color, scale = 0.17 }) => (
  <group scale={scale}>
    <group rotation={[-Math.PI / 2, 0, 0]}>
      <group position={[0, -1.35, 0]}>
        <Half fold={fold} color={color} />
        <group scale={[-1, 1, 1]}>
          <Half fold={fold} color={color} />
        </group>
      </group>
    </group>
  </group>
);
