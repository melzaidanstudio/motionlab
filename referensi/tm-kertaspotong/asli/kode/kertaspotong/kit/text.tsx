/** Teks besar: kartu kertas krem bertulisan tangan, kata menebal saat diucapkan VO. Label merek kecil. */
import React from "react";
import { Easing } from "remotion";
import { ramp } from "../../../core/ease";
import { C, HAND } from "./palette";
import { Paper } from "./paper";

export type Word = { w: string; at: number };
export const Caption: React.FC<{ f: number; from: number; to: number; lines: Word[][]; y?: number; size?: number; tone?: "card" | "kid" }> = ({
  f,
  from,
  to,
  lines,
  y = 440,
  size = 92,
  tone = "card",
}) => {
  if (f < from - 1 || f > to + 1) return null;
  const inn = ramp(f, from, from + 6, Easing.out(Easing.back(1.6)));
  const out = 1 - ramp(f, to - 6, to);
  const lh = size * 1.05;
  const widest = Math.max(...lines.map((l) => l.map((x) => x.w).join(" ").length));
  const bw = Math.min(1000, widest * size * 0.43 + 90);
  const bh = lines.length * lh + 50;
  const bg = tone === "kid" ? "#F7D7B4" : C.card;
  const tilt = tone === "kid" ? 1.5 : -1;
  return (
    <g opacity={Math.min(1, inn * 1.4) * out} transform={`translate(540 ${y}) rotate(${tilt}) scale(${0.85 + 0.15 * inn})`}>
      <Paper id={`cap-${from}`} seed={from % 37} rough={6} shadow={8} shadowOp={0.35} edge={0.6} region={{ x: -560, y: -300, w: 1120, h: 600 }}>
        <rect x={-bw / 2} y={-bh / 2} width={bw} height={bh} rx={6} fill={bg} />
      </Paper>
      {lines.map((line, li) => {
        const ly = -bh / 2 + 25 + lh * (li + 0.78);
        const full = line.map((x) => x.w).join(" ");
        // susun kata satu per satu: kata yang belum diucapkan transparan (tata letak tetap)
        let acc = "";
        return (
          <text key={li} x={0} y={ly} textAnchor="middle" fontFamily={HAND} fontSize={size} fontWeight={700} fill={C.cardInk}>
            {line.map((wd, wi) => {
              const a = ramp(f, wd.at - 2, wd.at + 3);
              acc += (wi ? " " : "") + wd.w;
              return (
                <tspan key={wi} opacity={0.12 + 0.88 * a}>
                  {(wi ? " " : "") + wd.w}
                </tspan>
              );
            })}
            {acc.length !== full.length ? "" : null}
          </text>
        );
      })}
    </g>
  );
};

export const words = (s: string, ats: number[]): Word[] => s.split(" ").map((w, i) => ({ w, at: ats[i] }));

/** Label merek kecil "TypeMotion" (atau teks lain). Contoh lama di y 1512; cerita baru: taruh di y <= 1450. */
export const Label: React.FC<{ f: number; x?: number; y?: number; text?: string }> = ({ f, x = 540, y = 1512, text = "TypeMotion" }) => (
  <g transform={`translate(${x} ${y}) rotate(${Math.sin(f * 0.04) * 0.6})`}>
    <Paper id="label" seed={77} rough={4} shadow={5} shadowOp={0.3} edge={0.5} region={{ x: -200, y: -60, w: 400, h: 120 }}>
      <rect x={-112} y={-27} width={224} height={52} rx={4} fill={C.card} opacity={0.94} />
    </Paper>
    <text x={0} y={12} textAnchor="middle" fontFamily={HAND} fontWeight={700} fontSize={40} fill={C.cardInk}>
      {text}
    </text>
  </g>
);
