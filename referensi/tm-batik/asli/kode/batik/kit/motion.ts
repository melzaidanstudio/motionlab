import { Easing } from "remotion";
import { ramp } from "../../../core/ease";
import { Pt } from "./geom";

/** Ujung alat yang dihaluskan (rata-rata 8 frame terakhir) supaya tangan meluncur, tidak melompat. */
export const smoothTip = (f: number, fn: (q: number) => Pt, a: number, b: number): Pt => {
  let x = 0, y = 0, n = 0;
  for (let j = 0; j < 8; j++) {
    const p = fn(ramp(f - j, a, b, Easing.linear));
    const wgt = 8 - j;
    x += p[0] * wgt;
    y += p[1] * wgt;
    n += wgt;
  }
  return [x / n, y / n];
};

/** 1 = di luar layar, 0 = di tempat. Masuk selama `len` frame sesudah a, keluar sebelum b. */
export const slide = (f: number, a: number, b: number, len = 14): number => Math.max(1 - ramp(f, a, a + len), ramp(f, b - len, b));
