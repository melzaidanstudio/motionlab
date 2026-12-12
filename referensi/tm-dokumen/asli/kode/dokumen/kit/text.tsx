/**
 * Teks layar (HUD, koordinat LAYAR, taruh di prop `hud` milik <Stage>).
 *
 * <Caption>  teks besar VO: potongan kertas putih berketik tebal (Courier Prime Bold), kata muncul sesuai ucapan,
 *            kata berawalan * diberi sapuan stabilo kuning. Maks 2 baris x ~20 huruf (ukuran 72).
 *              <Caption f={f} from={0} to={100} y={1250} lines={[w("Teks Proklamasi", [0, 8]), w("tahun *05?", [20, 30])]} />
 * <Brand>    tag berkas kecil "TypeMotion" (selalu terlihat).
 * <CaseTag>  label kecil nomor bukti / tanggal di pojok (opsional, rehook visual).
 */
import React from "react";
import { Easing } from "remotion";
import { D, INK, MONO, TYPE } from "./palette";
import { clamp01, hs, paperRect } from "./util";

export type Word = { w: string; at: number; hl: boolean };
/** Pecah kalimat jadi kata + frame muncul. Kata diawali * = distabilo. ats lebih pendek = sisa kata ikut kata terakhir. */
export const w = (s: string, ats: number[]): Word[] =>
  s.split(" ").map((x, i) => ({ w: x.replace(/^\*/, ""), hl: x.startsWith("*"), at: ats[Math.min(i, ats.length - 1)] }));

export const Caption: React.FC<{
  f: number;
  from: number;
  to: number;
  lines: Word[][];
  y?: number; // tengah strip di layar
  size?: number;
  rot?: number;
  tone?: "white" | "yellow" | "black";
  hl?: string;
  seed?: number;
}> = ({ f, from, to, lines, y = 1260, size = 72, rot = -1.5, tone = "white", hl = D.hl, seed = 3 }) => {
  if (f < from - 1 || f > to + 1) return null;
  const inn = clamp01((f - from) / 5);
  const out = clamp01((to - f) / 4);
  const s = 1.12 - 0.12 * Easing.out(Easing.back(2))(inn);
  const cw = size * MONO;
  const lh = size * 1.18;
  const bg = tone === "yellow" ? D.sticky : tone === "black" ? "#16110E" : "#FBF8F1";
  const ink = tone === "black" ? "#FBF8F1" : D.ink;
  return (
    <g transform={`translate(540 ${y}) rotate(${rot}) scale(${s})`} opacity={Math.min(inn * 1.5, out)}>
      {lines.map((line, li) => {
        const txt = line.map((x) => x.w).join(" ");
        const lw = txt.length * cw + 56;
        const ly = (li - (lines.length - 1) / 2) * (lh + 14);
        // tiap baris = potongan kertas sendiri (seperti kata-kata yang digunting & ditempel)
        let col = 0;
        const items = line.map((wd, wi) => {
          const c0 = col;
          col += wd.w.length + 1;
          const a = clamp01((f - wd.at + 1) / 3);
          const hp = wd.hl ? clamp01((f - wd.at - 2) / 7) : 0;
          return { wd, wi, c0, a, hp };
        });
        // potongan baris muncul (menempel) saat kata pertamanya diucapkan
        const la = clamp01((f - line[0].at + 2) / 4);
        if (la <= 0) return null;
        const ls = 1.15 - 0.15 * Easing.out(Easing.back(2.4))(la);
        return (
          <g key={li} opacity={la} transform={`translate(${hs(seed + li) * 14} ${ly}) rotate(${hs(seed * 3 + li) * 1.2}) scale(${ls})`}>
            <path d={paperRect(lw, lh + 6, seed + li * 5, 2)} fill={bg} filter="url(#shM)" />
            {items.map(({ wd, wi, c0, hp }) =>
              hp > 0 ? (
                <path
                  key={`h${wi}`}
                  d={`M${-txt.length * cw / 2 + c0 * cw - 6} ${-size * 0.55} l${(wd.w.length * cw + 12) * hp} -3 l4 ${size * 0.98} l${-(wd.w.length * cw + 12) * hp - 4} 4 Z`}
                  fill={hl}
                  opacity={0.95}
                />
              ) : null,
            )}
            <text x={-txt.length * cw / 2} y={size * 0.33} fontFamily={TYPE} fontWeight={700} fontSize={size} fill={ink} xmlSpace="preserve">
              {items.map(({ wd, wi, a, hp }) => (
                <tspan key={wi} opacity={a} fill={wd.hl && tone === "black" && hp > 0.4 ? D.ink : undefined}>
                  {(wi ? " " : "") + wd.w}
                </tspan>
              ))}
            </text>
          </g>
        );
      })}
    </g>
  );
};

/** Tag merek: label manila kecil bertali, "TypeMotion". Default kanan atas (y 300, aman). */
export const Brand: React.FC<{ f: number; x?: number; y?: number; text?: string; sub?: string }> = ({ f, x = 868, y = 300, text = "TypeMotion", sub = "BERKAS #01" }) => (
  <g transform={`translate(${x} ${y}) rotate(${3 + Math.sin(f * 0.05) * 1.2})`}>
    <path d="M-150 -40 L120 -40 L150 0 L120 40 L-150 40 Z" fill={D.manila} filter="url(#shS)" />
    <path d="M-150 -40 L120 -40 L150 0 L120 40 L-150 40 Z" fill="url(#grain)" />
    <circle cx={118} cy={0} r={8} fill="#2A1A12" />
    <circle cx={118} cy={0} r={11} fill="none" stroke="#F4E6C4" strokeWidth={3} />
    <text x={-132} y={6} fontFamily={TYPE} fontWeight={700} fontSize={36} fill={D.ink}>
      {text}
    </text>
    <text x={-132} y={30} fontFamily={INK} fontSize={16} fill={D.redDark} letterSpacing={2}>
      {sub}
    </text>
  </g>
);

/** Label bukti kecil (mis. "BUKTI A", "17-08-1945") — kotak putih bertepi merah. */
export const CaseTag: React.FC<{ x: number; y: number; text: string; rot?: number; o?: number }> = ({ x, y, text, rot = -3, o = 1 }) => {
  const wd = text.length * 26 * MONO + 34;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
      <rect x={-wd / 2} y={-24} width={wd} height={48} fill="#FBF8F1" stroke={D.red} strokeWidth={3} filter="url(#shS)" />
      <text x={0} y={9} textAnchor="middle" fontFamily={TYPE} fontWeight={700} fontSize={26} fill={D.red}>
        {text}
      </text>
    </g>
  );
};
