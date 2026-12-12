/**
 * Teks layar.
 * - <BigText>: satu kalimat VO = satu blok teks besar (Baloo 2 800, putih, bayangan tinta nila tebal), kata muncul
 *   meletup tepat di frame `at` (onset kata di VO). Kata kunci `hi: true` berwarna madu (atau `hc`) dan sedikit lebih besar.
 *   `ghost` > 0 menampilkan kata yang belum diucapkan samar (berguna untuk hook di frame 0).
 *   Default top 330, lebar 960, maks ~3 baris di size 104.
 * - w(...) : pembuat daftar kata cepat: w("Gimana kalau *Matahari*", [2, 21, 30]) -> kata ber-* = kata kunci.
 * - <Brand>: label kecil "TypeMotion" (pil kaca) di y 250. <Source>: catatan sumber data kecil di bawah.
 */
import React from "react";
import { Easing, interpolate } from "remotion";
import { ramp } from "../../../core/ease";
import { K, ROUND, SMALL } from "./palette";

export type Word = { t: string; at: number; hi?: boolean; hc?: string };

/** "Kata *kunci* biasa" + frame onset tiap kata -> Word[]. Jumlah angka harus sama dengan jumlah kata. */
export const w = (text: string, at: number[]): Word[] =>
  text.split(" ").map((t, i) => {
    const hi = t.startsWith("*");
    return { t: hi ? t.replace(/\*/g, "") : t, at: at[Math.min(i, at.length - 1)], hi };
  });

/** Gabung kata ber-spasi-keras: pakai "8_menit" di w() lalu ganti _ dengan spasi saat tampil. */
const show = (t: string) => t.replace(/_/g, " ");

const shadow = (c: string) =>
  `0 6px 0 ${c}, 0 -3px 0 ${c}, 4px 0 0 ${c}, -4px 0 0 ${c}, 4px 5px 0 ${c}, -4px 5px 0 ${c}, 3px -3px 0 ${c}, -3px -3px 0 ${c}, 0 14px 26px rgba(10,5,40,0.55)`;

export const BigText: React.FC<{
  f: number;
  from: number;
  to: number;
  words: Word[];
  top?: number;
  size?: number;
  ghost?: number;
  align?: "center";
  outFade?: number;
}> = ({ f, from, to, words, top = 330, size = 104, ghost = 0, outFade = 6 }) => {
  if (f < from - 1 || f >= to) return null;
  const out = 1 - ramp(f, to - outFade, to);
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "baseline",
        columnGap: size * 0.26,
        rowGap: 0,
        opacity: out,
      }}
    >
      {words.map((wd, i) => {
        const t = ramp(f, wd.at - 2, wd.at + 7, Easing.out(Easing.back(2.4)));
        const vis = Math.max(ghost, ramp(f, wd.at - 2, wd.at + 2));
        const said = f >= wd.at - 2;
        const sz = wd.hi ? size * 1.12 : size;
        const col = wd.hi ? wd.hc ?? K.honey : K.white;
        const wob = said ? Math.sin(Math.max(0, f - wd.at) * 0.5) * 3 * (1 - ramp(f, wd.at, wd.at + 14)) : 0;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              fontFamily: ROUND,
              fontWeight: 800,
              fontSize: sz,
              lineHeight: 1.08,
              color: said ? col : K.white,
              opacity: vis,
              transform: `translateY(${(1 - t) * 26}px) scale(${said ? interpolate(t, [0, 1], [0.55, 1]) : 1}) rotate(${wob}deg)`,
              textShadow: shadow(K.ink),
              whiteSpace: "nowrap",
            }}
          >
            {show(wd.t)}
          </span>
        );
      })}
    </div>
  );
};

/** Label merek kecil sepanjang video. */
export const Brand: React.FC<{ text?: string; top?: number; o?: number }> = ({ text = "TypeMotion", top = 248, o = 1 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", opacity: o }}>
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "8px 24px 8px 16px",
        borderRadius: 40,
        background: "rgba(20,12,60,0.55)",
        border: "2px solid rgba(255,255,255,0.28)",
        fontFamily: SMALL,
        fontWeight: 900,
        fontSize: 30,
        letterSpacing: "0.04em",
        color: K.white,
      }}
    >
      <span style={{ width: 18, height: 18, borderRadius: 9, background: K.honey, boxShadow: `0 0 12px ${K.honey}` }} />
      {text}
    </div>
  </div>
);

/** Catatan sumber data kecil (wajib untuk angka). */
export const Source: React.FC<{ text: string; f: number; from: number; to: number; top?: number }> = ({ text, f, from, to, top = 1478 }) =>
  f >= from && f < to ? (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top,
        textAlign: "center",
        fontFamily: SMALL,
        fontWeight: 800,
        fontSize: 26,
        color: "rgba(255,255,255,0.85)",
        textShadow: "0 2px 6px rgba(10,5,40,0.9)",
        opacity: ramp(f, from, from + 8) * (1 - ramp(f, to - 6, to)),
      }}
    >
      {text}
    </div>
  ) : null;

/** Tag/label kecil yang menempel ke benda (pil warna). x,y = titik layar ujung bawah tengah. */
export const Tag: React.FC<{ text: string; x: number; y: number; o?: number; bg?: string; color?: string; size?: number; pop?: number }> = ({
  text,
  x,
  y,
  o = 1,
  bg = K.honey,
  color = K.ink,
  size = 40,
  pop = 1,
}) => (
  <div style={{ position: "absolute", left: x - 400, width: 800, top: y - size * 1.9, display: "flex", justifyContent: "center", opacity: o }}>
    <div
      style={{
        padding: `${size * 0.18}px ${size * 0.55}px`,
        borderRadius: size,
        background: bg,
        color,
        fontFamily: ROUND,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1.1,
        boxShadow: `0 6px 0 rgba(26,15,69,0.55), 0 0 30px ${bg}`,
        transform: `scale(${pop})`,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  </div>
);
