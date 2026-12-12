/**
 * Foto piksel beresolusi rendah (mis. 96x72) yang digambar dari FUNGSI, bukan dari file gambar.
 * Fungsi adegan mengembalikan kecerahan 0..(jumlah warna-1) per piksel; kecerahan dikuantisasi dengan dither
 * Bayer 4x4 ke palet terbatas -> tampak seperti JPG/CCTV tahun 2000-an.
 *
 *   <PixelPhoto x={20} y={40} w={300} scene={booth} rows={ramp(f, 700, 760)} f={f} />
 *
 * rows 0..1 = gambar termuat baris demi baris dari atas (efek internet lambat). Adegan baru: tulis fungsi
 * (x, y) => kecerahan, dengan x 0..res.w, y 0..res.h (lihat `booth`). Simpan fungsi di tingkat modul
 * (jangan dibuat ulang tiap frame) supaya hasil rasterisasi di-cache.
 */
import React, { useMemo } from "react";
import { MONO } from "./palette";

export type Scene = (x: number, y: number) => number;

/** Palet CCTV hijau kelabu (gelap -> terang). */
export const CCTV = ["#060907", "#111813", "#1D2A21", "#314436", "#516B55", "#86A585", "#C6E0BF", "#F1FFEC"];
/** Palet foto hangat (kamera saku). */
export const WARM = ["#120B08", "#2A1912", "#4A2D1E", "#74472B", "#A26B3E", "#CC9A5E", "#EBCB93", "#FFF3D6"];

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bayer = (x: number, y: number) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

/** Bilangan semu deterministik 0..1 dari bilangan bulat. */
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

type Run = { x: number; y: number; w: number; c: number };
const cache = new Map<string, Run[]>();

const raster = (scene: Scene, rw: number, rh: number, levels: number, key: string): Run[] => {
  const k = `${key}|${rw}x${rh}|${levels}`;
  const hit = cache.get(k);
  if (hit) return hit;
  const out: Run[] = [];
  for (let y = 0; y < rh; y++) {
    let cur = -1;
    let sx = 0;
    for (let x = 0; x <= rw; x++) {
      const c = x < rw ? Math.max(0, Math.min(levels - 1, Math.floor(scene(x + 0.5, y + 0.5) + bayer(x, y)))) : -2;
      if (c !== cur) {
        if (cur >= 0) out.push({ x: sx, y, w: x - sx, c: cur });
        cur = c;
        sx = x;
      }
    }
  }
  cache.set(k, out);
  return out;
};

export const PixelPhoto: React.FC<{
  x: number;
  y: number;
  /** Lebar tampil (logis). Tinggi = w * res.h / res.w. */
  w: number;
  scene: Scene;
  /** Nama unik adegan (kunci cache). */
  name: string;
  res?: { w: number; h: number };
  pal?: string[];
  rows?: number;
  f?: number;
  /** Jumlah titik bintik per frame (0 = tanpa). */
  grain?: number;
  /** Teks CCTV: [kiri-atas, kanan-bawah]. */
  stamp?: [string, string];
}> = ({ x, y, w, scene, name, res = { w: 96, h: 72 }, pal = CCTV, rows = 1, f = 0, grain = 0, stamp }) => {
  const runs = useMemo(() => raster(scene, res.w, res.h, pal.length, name), [scene, res.w, res.h, pal.length, name]);
  const s = w / res.w;
  const loaded = Math.floor(rows * res.h);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} shapeRendering="crispEdges">
      <rect width={res.w} height={res.h} fill="#9C998F" />
      {runs.map((r, i) => (r.y < loaded ? <rect key={i} x={r.x} y={r.y} width={r.w} height={1} fill={pal[r.c]} /> : null))}
      {grain > 0 &&
        Array.from({ length: grain }).map((_, i) => {
          const gx = Math.floor(hash(i * 7.1 + f * 13.3) * res.w);
          const gy = Math.floor(hash(i * 3.7 + f * 5.9 + 1) * Math.max(1, loaded));
          return gy < loaded ? <rect key={`g${i}`} x={gx} y={gy} width={1} height={1} fill={pal[hash(i + f) > 0.5 ? pal.length - 2 : 1]} opacity={0.45} /> : null;
        })}
      {stamp && loaded >= res.h && (
        <g fontFamily={MONO} fontSize={7} fill="#EFFFF0">
          <text x={3} y={7}>{stamp[0]}</text>
          <text x={res.w - 3} y={res.h - 3} textAnchor="end">
            {stamp[1]}
          </text>
          {Math.floor(f / 15) % 2 === 0 && <rect x={res.w - 15} y={3} width={3} height={3} fill="#E23A3A" />}
          <text x={res.w - 3} y={7} textAnchor="end" fontSize={6}>
            REC
          </text>
        </g>
      )}
      {loaded < res.h && <rect x={0} y={loaded} width={res.w} height={1} fill="#FFFFFF" opacity={0.6} />}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// Adegan contoh: bilik warnet dilihat dari CCTV di belakang-atas (kursi kosong, monitor menyala).
// ---------------------------------------------------------------------------------------------
const box = (x: number, y: number, x0: number, y0: number, x1: number, y1: number) => x >= x0 && x < x1 && y >= y0 && y < y1;

/** Bilik warnet 96x72 dari CCTV. Ganti `glow` (0..1) untuk monitor mati/nyala. */
export const boothScene =
  (opt: { glow?: number; tilt?: number; ghost?: number } = {}): Scene =>
  (x, y) => {
    const glow = opt.glow ?? 1;
    const mx = 48 + (opt.tilt ?? 0);
    const d2 = ((x - mx) / 30) ** 2 + ((y - 24) / 22) ** 2;
    const halo = glow * 2.4 * Math.exp(-d2 * 1.4);
    // dinding belakang
    let v = 1.5 + halo;
    // sekat bilik kiri/kanan: panel kayu bergaris, tepi dalam terang kena cahaya monitor
    if (x < 13 || x > 83) {
      v = 2.5 + halo * 0.5 + (Math.floor(y / 6) % 2 ? 0.25 : 0);
      if (Math.abs(x - 12) < 1 || Math.abs(x - 84) < 1) v = 4.2 * glow + 0.6;
      if (Math.abs(x - 6) < 0.6 || Math.abs(x - 90) < 0.6) v = 1.2;
    }
    // meja (makin lebar ke depan)
    if (y >= 37 && y < 47 && x > 13 && x < 83) v = 3.0 + halo * 0.5;
    if (y >= 47 && y < 49 && x > 13 && x < 83) v = 4.4 * glow + 0.8;
    // lantai
    if (y >= 49) v = (x < 13 || x > 83 ? 1.4 : 1.1) + (y - 49) * 0.02 + halo * 0.2;
    // monitor tabung
    if (box(x, y, mx - 14, 10, mx + 14, 37)) v = 2.9 + halo * 0.2;
    if (box(x, y, mx - 14, 10, mx + 14, 11) || box(x, y, mx - 14, 10, mx - 13, 37)) v = 4;
    if (box(x, y, mx - 11, 13, mx + 11, 32)) {
      v = 1.3 + glow * 5.5;
      if (box(x, y, mx - 8, 16, mx + 6, 29)) v = 1 + glow * 4.4;
      if (box(x, y, mx - 8, 16, mx + 6, 18)) v = 1 + glow * 3.2;
      if (glow > 0 && (box(x, y, mx - 6, 20, mx + 2, 21) || box(x, y, mx - 6, 23, mx + 4, 24) || box(x, y, mx - 6, 26, mx - 1, 27))) v = 2.2;
    }
    if (box(x, y, mx - 4, 37, mx + 4, 39)) v = 2.2;
    if (box(x, y, mx - 13, 40, mx + 13, 44)) v = 3.8 + glow; // papan ketik
    if (box(x, y, mx + 16, 41, mx + 21, 45)) v = 3.6; // tetikus
    // kursi kantor KOSONG, sedikit berputar menjauhi meja: dudukan terlihat di kanan sandaran
    const sx = (x - 60) / 13;
    const sy = (y - 62) / 6;
    if (sx * sx + sy * sy < 1) v = sy < -0.2 ? 3.3 * glow + 0.5 : 2.2; // dudukan
    const inBack = x >= 28 && x < 50 && y >= 44 && y < 70 && !(y < 49 && (x < 28 + (49 - y) * 1.1 || x >= 50 - (49 - y) * 1.1));
    if (inBack) {
      v = 0.7 + (x > 31 && x < 47 && y > 47 && y < 66 ? 0.25 : 0);
      if (y < 45.5 || x >= 48.5) v = 3.4 * glow + 0.6; // tepi kena cahaya monitor
    }
    if (box(x, y, 50, 57, 72, 59)) v = 1.0; // sandaran tangan
    if (box(x, y, 44, 68, 48, 72) || box(x, y, 34, 70, 70, 71)) v = 0.8; // tiang + kaki
    // sosok samar berdiri di belakang kursi (ghost 0..1): kepala + badan pucat, dicampur dengan latar
    const g = opt.ghost ?? 0;
    if (g > 0) {
      const hx = (x - 70) / 4.2;
      const hy = (y - 21) / 4.6;
      const head = hx * hx + hy * hy < 1;
      const bw = 5 + (y - 26) * 0.12;
      const body = y >= 25 && y < 66 && Math.abs(x - 70) < bw;
      if (head || body) v = v + (4.6 - v) * g * (head ? 0.9 : 0.7) * (y > 58 ? 1 - (y - 58) / 8 : 1);
      if (head && Math.abs(y - 21) < 1 && Math.abs(Math.abs(x - 70) - 1.8) < 0.8) v = 0.4; // mata
    }
    // vinyet lensa CCTV
    const r2 = ((x - 48) / 56) ** 2 + ((y - 36) / 46) ** 2;
    return v * (1 - 0.4 * r2);
  };
