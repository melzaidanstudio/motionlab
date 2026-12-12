/**
 * Transisi khas Piksel 16-bit. Tidak ada transparansi: tiap piksel milik SATU adegan saja.
 *
 *   dissolve  larut dither Bayer 4x4. HANYA untuk dua shot yang komposisinya jauh beda
 *             (tokoh tidak berada di tempat yang sama di kedua shot), kalau tidak muncul bayangan dobel.
 *   wipe      sapuan dengan tepi ber-dither 8 piksel, ikut arah gerak tokoh. Aman untuk shot mirip.
 *   iris      lingkaran menutup ke titik (tokoh) lalu membuka di shot baru. Klasik game, aman.
 *   fade      turun ke hitam lewat palet (4 anak tangga) lalu naik di shot baru. Aman, terasa "pindah tempat".
 *
 * Shot berurutan saling tumpang: shots[i].to > shots[i+1].from. Lama tumpang = lama transisi.
 */
import { bay, H, OUT, type Pix, W } from "./pix";

export type TransKind = "dissolve" | "wipe" | "iris" | "fade";

export type Shot = {
  readonly from: number;
  readonly to: number;
  readonly draw: (d: Pix, frame: number) => void;
  /** Transisi MASUK ke shot ini dari shot sebelumnya. */
  readonly enter?: {
    readonly kind: TransKind;
    /** iris: titik menutup (di shot lama) dan titik membuka (di shot baru). */
    readonly close?: readonly [number, number];
    readonly open?: readonly [number, number];
    /** wipe: 1 = kiri ke kanan, -1 = kanan ke kiri. */
    readonly dir?: 1 | -1;
  };
};

export type Composed = { readonly bright: number };

/**
 * Gambar frame ke `out`. bufA/bufB = buffer kerja (ukuran sama). Mengembalikan kecerahan palet
 * (dipakai fade) yang harus diteruskan ke Palette.at(t, bright).
 */
export const composeShots = (out: Pix, bufA: Pix, bufB: Pix, frame: number, shots: readonly Shot[], black = OUT): Composed => {
  const idx = shots.map((s, i) => ({ s, i })).filter(({ s }) => frame >= s.from && frame < s.to);
  if (idx.length === 0) {
    out.clear();
    shots[frame < shots[0].from ? 0 : shots.length - 1].draw(out, frame);
    return { bright: 1 };
  }
  if (idx.length === 1) {
    out.clear();
    idx[0].s.draw(out, frame);
    return { bright: 1 };
  }
  const A = idx[0].s;
  const B = idx[1].s;
  const len = A.to - B.from;
  const p = (frame - B.from + 1) / (len + 1);
  const kind = B.enter?.kind ?? "dissolve";

  if (kind === "fade") {
    out.clear();
    if (p < 0.5) {
      A.draw(out, frame);
      return { bright: 1 - p * 2 };
    }
    B.draw(out, frame);
    return { bright: p * 2 - 1 };
  }

  if (kind === "iris") {
    const first = p < 0.5;
    const c = first ? (B.enter?.close ?? [W / 2, H / 2]) : (B.enter?.open ?? B.enter?.close ?? [W / 2, H / 2]);
    const far = Math.max(Math.hypot(c[0], c[1]), Math.hypot(W - c[0], c[1]), Math.hypot(c[0], H - c[1]), Math.hypot(W - c[0], H - c[1]));
    const k = first ? 1 - p * 2 : p * 2 - 1;
    // easing: cepat di awal, melambat dekat titik (lingkaran sempat "menahan" tokoh)
    const r = Math.round(far * (k * k * (3 - 2 * k)) * 0.98 + (k > 0 ? 4 : 0));
    out.clear();
    (first ? A : B).draw(out, frame);
    for (let y = 0; y < out.h; y++)
      for (let x = 0; x < out.w; x++) {
        const d = Math.hypot(x + 0.5 - c[0], y + 0.5 - c[1]);
        if (d > r) out.b[y * out.w + x] = black;
      }
    return { bright: 1 };
  }

  bufA.clear();
  bufB.clear();
  A.draw(bufA, frame);
  B.draw(bufB, frame);
  if (kind === "wipe") {
    const dir = B.enter?.dir ?? 1;
    const edge = p * (out.w + 12) - 6;
    for (let y = 0; y < out.h; y++)
      for (let x = 0; x < out.w; x++) {
        const i = y * out.w + x;
        const xx = dir > 0 ? x : out.w - 1 - x;
        out.b[i] = xx + (bay(x, y) - 0.5) * 12 < edge ? bufB.b[i] : bufA.b[i];
      }
    return { bright: 1 };
  }
  for (let y = 0; y < out.h; y++)
    for (let x = 0; x < out.w; x++) {
      const i = y * out.w + x;
      out.b[i] = bay(x, y) < p ? bufB.b[i] : bufA.b[i];
    }
  return { bright: 1 };
};
