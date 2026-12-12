import React from "react";
import { Easing, interpolate } from "remotion";
import { C, LILITA } from "./palette";

/**
 * Caption layar = papan tulisan tukang lukis (div HTML di atas svg, BUKAN di dalam svg).
 * Tiap baris VO = satu papan; papan muncul dengan pantulan dan miring bergantian kiri/kanan.
 * Teks disiapkan per potongan kalimat supaya mudah diganti/ditimpa VO pembeli: cukup ubah daftar CAPS.
 *
 * k: "say" (default) = papan hitam huruf kuning, tokoh utama
 *    "alt" = papan biru huruf krem, tokoh kedua (beri `who` = label nama kecil di atas)
 *    "sfx" = bunyi tanpa papan (huruf merah besar)
 *    "shout" = teriak/TOA: huruf lebih besar, papan bergetar
 */
export type Cap = { a: number; b: number; t: string; k?: "say" | "alt" | "sfx" | "shout"; who?: string };

/** top = y layar papan (aman 290-1450). */
export const SignCaption: React.FC<{ f: number; caps: Cap[]; top?: number }> = ({ f, caps, top = 290 }) => {
  const c = caps.find((x) => f >= x.a && f < x.b);
  if (!c) return null;
  const k = c.k ?? "say";
  const pop = interpolate(f - c.a, [0, 6], [0.72, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(2.4)) });
  const idx = caps.indexOf(c);
  const tilt = (idx % 2 ? 1.6 : -1.6) + (k === "shout" ? Math.sin(f * 2.2) * 2.5 : 0);
  const jx = k === "shout" ? Math.sin(f * 3.1) * 8 : 0;
  const size = k === "shout" ? 128 : k === "sfx" ? 120 : c.t.length > 18 ? 76 : 88;
  const board = k === "alt" ? C.blue : C.ink;
  const fill = k === "alt" ? C.cream : C.yellow;
  const stroke = k === "alt" ? C.ink : C.red2;
  return (
    <div style={{ position: "absolute", top, left: 40, width: 1000, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          transform: `translateX(${jx}px) scale(${pop}) rotate(${tilt}deg)`,
          transformOrigin: "50% 0%",
          background: k === "sfx" ? "transparent" : board,
          border: k === "sfx" ? "none" : `8px solid ${C.yellow}`,
          outline: k === "sfx" ? "none" : `6px solid ${C.ink}`,
          boxShadow: k === "sfx" ? "none" : `12px 14px 0 ${C.red2}`,
          borderRadius: 22,
          padding: "10px 34px 16px",
          maxWidth: 960,
          textAlign: "center",
          fontFamily: LILITA,
          fontSize: size,
          lineHeight: 1.08,
          color: k === "sfx" ? C.red : fill,
          WebkitTextStroke: `${Math.round(size * 0.11)}px ${k === "sfx" ? C.ink : stroke}`,
          paintOrder: "stroke fill",
          textShadow: `5px 6px 0 ${k === "sfx" ? C.yellow : C.ink}`,
          letterSpacing: 1,
        }}
      >
        {c.who ? <div style={{ fontSize: 34, color: C.yellow, WebkitTextStroke: `4px ${C.ink}`, marginBottom: 2 }}>{c.who}</div> : null}
        {c.t}
      </div>
    </div>
  );
};

/** Label kecil di pojok kiri atas (nama akun/merek). Posisi aman y 232. */
export const CornerTag: React.FC<{ text: string; top?: number }> = ({ text, top = 232 }) => (
  <div style={{ position: "absolute", top, left: 40, background: C.ink, border: `4px solid ${C.yellow}`, borderRadius: 12, padding: "2px 16px 6px", fontFamily: LILITA, fontSize: 34, color: C.cream, letterSpacing: 1 }}>
    {text}
  </div>
);

/** Gaya CSS papan (dipakai untuk kartu penutup/judul buatan sendiri). */
export const boardStyle = (pad = "30px 30px 36px"): React.CSSProperties => ({
  background: C.ink,
  border: `10px solid ${C.yellow}`,
  outline: `8px solid ${C.ink}`,
  boxShadow: `14px 16px 0 ${C.red2}`,
  borderRadius: 26,
  padding: pad,
  textAlign: "center",
  fontFamily: LILITA,
});

/** Garis pemisah tiga warna untuk kartu. */
export const StripeRule: React.FC<{ margin?: string }> = ({ margin = "22px 40px" }) => (
  <div style={{ height: 8, margin, background: `repeating-linear-gradient(90deg, ${C.red} 0 40px, ${C.yellow} 40px 80px, ${C.green} 80px 120px)` }} />
);
