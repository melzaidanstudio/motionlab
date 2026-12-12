/**
 * Teks layar (tidak ikut kamera): caption VO besar bergaya tulisan spidol, label merek, kartu penutup.
 *
 *   <Caption f={frame} from={0} to={95} words={say("Dina itu hemat [red:banget].", [0, 8, 14, 20])} />
 *
 * Tiap kata muncul pada frame ucapannya (samakan dengan rekaman VO). Kata berwarna: "[red:kata]".
 * Satu caption per layar; baris dipecah otomatis (maks ~19 huruf per baris pada ukuran 86).
 */
import React from "react";
import { Easing, interpolate } from "remotion";
import { INK, InkName, MARKER, NOTE } from "./palette";

export type Word = { w: string; at: number; c: string };

/**
 * Kalimat -> kata berwaktu. ats = frame tiap kata (boleh lebih pendek dari jumlah kata: sisanya ikut kata terakhir
 * + 4 frame per kata). Kata dalam "[warna:kata kata]" diberi warna itu.
 */
export const say = (markup: string, ats: number[]): Word[] => {
  const out: Word[] = [];
  const re = /\[(\w+):([^\]]+)\]|(\S+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(markup))) {
    if (m[3]) out.push({ w: m[3], at: 0, c: INK.black });
    else for (const w of m[2].split(" ")) out.push({ w, at: 0, c: INK[m[1] as InkName] ?? INK.black });
  }
  out.forEach((w, i) => {
    w.at = i < ats.length ? ats[i] : (ats[ats.length - 1] ?? 0) + (i - ats.length + 1) * 4;
  });
  return out;
};

const wrap = (words: Word[], max: number): Word[][] => {
  const lines: Word[][] = [[]];
  let n = 0;
  for (const w of words) {
    const cur = lines[lines.length - 1];
    if (cur.length && n + 1 + w.w.length > max) {
      lines.push([w]);
      n = w.w.length;
    } else {
      cur.push(w);
      n += (cur.length > 1 ? 1 : 0) + w.w.length;
    }
  }
  return lines;
};

/**
 * Caption VO. y = garis dasar baris pertama (default 400; area aman 300-1450). size min 64, default 86.
 * Kata muncul cepat (4 frame) seperti dituliskan; kata berwarna mendapat coretan garis bawah spidol.
 */
export const Caption: React.FC<{ f: number; from: number; to: number; words: Word[]; y?: number; size?: number; max?: number; align?: "middle" | "start" }> = ({
  f,
  from,
  to,
  words,
  y = 400,
  size = 86,
  max = 19,
}) => {
  if (f < from || f > to) return null;
  const out = interpolate(f, [to - 5, to], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // lebih dari 2 baris: huruf otomatis dikecilkan supaya caption tetap di atas ruang gambar (maks ~y 640)
  let lines = wrap(words, max);
  if (lines.length > 2) {
    size = Math.max(64, size * 0.8);
    lines = wrap(words, Math.round(max / 0.8));
  }
  const lh = size * 1.18;
  return (
    <g opacity={out}>
      {lines.map((line, li) => {
        const full = line.map((w) => w.w).join(" ");
        const cw = size * 0.56;
        const total = full.length * cw;
        let cx = 540 - total / 2;
        return (
          <g key={li}>
            <text x={540} y={y + li * lh} textAnchor="middle" fontFamily={MARKER} fontWeight={700} fontSize={size} stroke="#FBFBF9" strokeWidth={size * 0.16} strokeLinejoin="round" paintOrder="stroke">
              {line.map((w, wi) => {
                const a = interpolate(f, [w.at - 1, w.at + 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
                return (
                  <tspan key={wi} fill={w.c} opacity={a}>
                    {(wi ? " " : "") + w.w}
                  </tspan>
                );
              })}
            </text>
            {line.map((w, wi) => {
              const x0 = cx + (wi ? cw : 0);
              cx = x0 + w.w.length * cw;
              if (w.c === INK.black) return null;
              const p = interpolate(f, [w.at + 3, w.at + 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              if (p <= 0) return null;
              const yy = y + li * lh + size * 0.2;
              const x1 = x0 + (cx - x0) * p;
              return (
                <path
                  key={"u" + wi}
                  d={`M${x0 + 4} ${yy} Q${(x0 + x1) / 2} ${yy + 7} ${x1} ${yy - 2}`}
                  fill="none"
                  stroke={w.c}
                  strokeWidth={size * 0.09}
                  strokeLinecap="round"
                  filter="url(#pt-ink)"
                />
              );
            })}
          </g>
        );
      })}
    </g>
  );
};

/** Label merek kecil "TypeMotion" bergaya tulisan spidol abu dengan kotak tipis. Default di atas tengah y 290 (area aman, di atas caption). */
export const Brand: React.FC<{ x?: number; y?: number; text?: string; opacity?: number }> = ({ x = 540, y = 290, text = "TypeMotion", opacity = 1 }) => (
  <g transform={`translate(${x} ${y})`} opacity={opacity}>
    <rect x={-118} y={-38} width={236} height={54} rx={12} fill="#FFFFFF" opacity={0.85} stroke={INK.gray} strokeWidth={2.5} />
    <text x={0} y={2} textAnchor="middle" fontFamily={NOTE} fontSize={40} fill={INK.gray}>
      {text}
    </text>
  </g>
);
