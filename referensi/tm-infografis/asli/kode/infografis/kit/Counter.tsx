import React from "react";
import { C, DISPLAY } from "./tokens";
import { clamp01, mod10 } from "./motion";

const DIGIT_W = 0.6; // lebar kolom angka (em)
/** Angka 1 lebih ramping: kolomnya menyempit supaya "10.000" tidak berongga. */
const digitW = (d: number): number => (mod10(d) === 1 ? 0.44 : DIGIT_W);
const colW = (pos: number): number => {
  const b = Math.floor(pos);
  const f = pos - b;
  return digitW(b) + (digitW(b + 1) - digitW(b)) * f;
};
const DOT_W = 0.24; // lebar titik ribuan (em)
const PREFIX_SCALE = 0.42;
const PREFIX_W = 1.18; // lebar "Rp" dalam em prefix

/**
 * Counter: odometer sungguhan. Kolom menggulung mengikuti `value` yang berjalan, jadi angka
 * di layar SELALU sama dengan data (batang, garis, penggaris) pada frame itu.
 * `step` = satuan terkecil data (mis. 10000 = Rp10.000 per hari): kolom di bawahnya diam di 0,
 * kolom `step` menggulung halus, kolom di atasnya ikut berputar saat ada simpanan (carry).
 * Kolom depan yang baru muncul melebar halus. Titik ribuan ala Indonesia.
 * Ukuran huruf mengecil otomatis supaya selalu muat di `maxWidth`.
 */
export const Counter: React.FC<{
  value: number;
  step?: number;
  maxWidth: number;
  maxSize: number;
  prefix?: string;
  color?: string;
  prefixColor?: string;
}> = ({ value, step = 1, maxWidth, maxSize, prefix = "Rp", color = C.ink, prefixColor = C.ink2 }) => {
  const v = Math.max(0, value);
  const r = Math.round(Math.log10(step));
  const L = Math.max(r + 1, Math.floor(Math.log10(Math.max(1, v))) + 2);

  type Col = { p: number; pres: number; pos: number };
  const cols: Col[] = [];
  for (let p = L - 1; p >= 0; p--) {
    let pos: number;
    if (p < r) pos = 0;
    else if (p === r) pos = v / 10 ** p;
    else {
      const lower = (v % 10 ** p) / 10 ** (p - 1); // 0..10
      pos = Math.floor(v / 10 ** p) + clamp01(lower - 9);
    }
    let pres: number;
    if (p === 0) pres = 1;
    else if (p <= r) pres = clamp01(v / step / 0.12);
    else pres = clamp01((v / 10 ** p - 0.7) / 0.3);
    if (pres <= 0.001) continue;
    cols.push({ p, pres, pos });
  }

  const widthEm =
    (prefix ? PREFIX_W * PREFIX_SCALE + 0.04 : 0) +
    cols.reduce((w, c) => w + colW(c.pos) * c.pres + (c.p > 0 && c.p % 3 === 0 ? DOT_W * c.pres : 0), 0);
  const size = Math.min(maxSize, maxWidth / widthEm);

  return (
    <div style={{ display: "flex", alignItems: "flex-start", fontFamily: DISPLAY, fontWeight: 800, fontSize: size, lineHeight: 1, color, height: size }}>
      {prefix ? (
        <div style={{ fontSize: size * PREFIX_SCALE, fontWeight: 500, color: prefixColor, width: PREFIX_W * size * PREFIX_SCALE + size * 0.04, paddingTop: size * 0.1 }}>
          {prefix}
        </div>
      ) : null}
      {cols.map((c) => {
        const base = Math.floor(c.pos);
        const frac = c.pos - base;
        const cw = colW(c.pos);
        return (
          <React.Fragment key={c.p}>
            <div style={{ width: `${cw * c.pres}em`, height: "1em", overflow: "hidden", position: "relative", opacity: Math.min(1, c.pres * 1.6) }}>
              <div style={{ position: "absolute", left: `${(cw * c.pres - DIGIT_W) / 2}em`, width: `${DIGIT_W}em`, transform: `translateY(${-frac}em) scaleX(${c.pres})` }}>
                {[0, 1].map((k) => (
                  <div key={k} style={{ height: "1em", textAlign: "center", opacity: 1 - Math.min(1, Math.abs(k - frac)) * 0.9 }}>
                    {mod10(base + k)}
                  </div>
                ))}
              </div>
            </div>
            {c.p > 0 && c.p % 3 === 0 ? <div style={{ width: `${DOT_W * c.pres}em`, opacity: c.pres, overflow: "hidden", textAlign: "center" }}>.</div> : null}
          </React.Fragment>
        );
      })}
    </div>
  );
};
