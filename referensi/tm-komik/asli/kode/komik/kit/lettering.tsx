import React, { useId } from "react";
import { Easing, random, useCurrentFrame } from "remotion";
import { ramp } from "../../../core/ease";
import { ell } from "./geom";
import { LETTER_FONT, LETTER_ITALIC, P, SFX_FONT } from "./palette";

const sid = (s: string) => s.replace(/[^a-zA-Z0-9]/g, "");

/**
 * Balon kata. (x,y) = pusat, w/h = ukuran, tail = ujung ekor (menunjuk mulut pembicara).
 * kind: "oval" bicara biasa, "shout" berduri (teriak), "whisper" garis putus (berbisik/diam).
 * Teks: baris sudah dipecah manual, kapital, pusat. Muncul "pop" di frame `at`.
 */
export const Balloon: React.FC<{
  x: number; y: number; w: number; h: number;
  tail: readonly [number, number];
  lines: readonly string[];
  fs?: number; at: number; kind?: "oval" | "shout" | "whisper"; seed?: string;
  color?: string;
}> = ({ x, y, w, h, tail, lines, fs = 46, at, kind = "oval", seed = "b", color = P.ink }) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const t = ramp(frame, at, at + 8, Easing.out(Easing.back(2.2)));
  const sc = 0.4 + 0.6 * t;
  const rx = w / 2, ry = h / 2;
  // ekor: alas di dalam balon, ujung di tail
  const ang = Math.atan2(tail[1] - y, tail[0] - x);
  const nx = -Math.sin(ang), ny = Math.cos(ang);
  const bw = Math.min(rx, ry) * 0.32;
  const b1 = [x + Math.cos(ang) * rx * 0.55 + nx * bw, y + Math.sin(ang) * ry * 0.55 + ny * bw];
  const b2 = [x + Math.cos(ang) * rx * 0.55 - nx * bw, y + Math.sin(ang) * ry * 0.55 - ny * bw];
  const mid = [(b1[0] + tail[0]) / 2 + nx * bw * 0.35, (b1[1] + tail[1]) / 2 + ny * bw * 0.35];
  const tailD = `M ${b1[0]} ${b1[1]} Q ${mid[0]} ${mid[1]} ${tail[0]} ${tail[1]} L ${b2[0]} ${b2[1]} Z`;
  let body = ell(x, y, rx, ry);
  if (kind === "shout") {
    const n = 22;
    let d = "";
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * Math.PI * 2;
      const out = i % 2 === 0 ? 1.16 + random(`${seed}${i}`) * 0.12 : 0.98;
      d += `${i ? "L" : "M"} ${(x + Math.cos(a) * rx * out).toFixed(1)} ${(y + Math.sin(a) * ry * out).toFixed(1)} `;
    }
    body = d + "Z";
  }
  const lh = fs * 1.1;
  const y0 = y - ((lines.length - 1) * lh) / 2 + fs * 0.36;
  const dash = kind === "whisper" ? "14 10" : undefined;
  return (
    <g transform={`translate(${tail[0]} ${tail[1]}) scale(${sc}) translate(${-tail[0]} ${-tail[1]})`}>
      <path d={body} fill="none" stroke={P.ink} strokeWidth={7} strokeDasharray={dash} strokeLinejoin="round" />
      <path d={tailD} fill="none" stroke={P.ink} strokeWidth={7} strokeLinejoin="round" />
      <path d={body} fill={P.white} />
      <path d={tailD} fill={P.white} />
      {lines.map((l, i) => (
        <text
          key={i}
          x={x}
          y={y0 + i * lh}
          textAnchor="middle"
          fontFamily={LETTER_FONT}
          fontWeight={700}
          fontSize={fs}
          fill={color}
          letterSpacing={0.5}
        >
          {l}
        </text>
      ))}
    </g>
  );
};

/** Kotak narasi (caption komik): kuning, tepi tinta, miring sedikit, teks miring kapital. */
export const CaptionBox: React.FC<{
  x: number; y: number; w: number; lines: readonly string[]; at: number; fs?: number; rot?: number; fill?: string;
}> = ({ x, y, w, lines, at, fs = 40, rot = -1.5, fill = P.yellow }) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const t = ramp(frame, at, at + 9, Easing.out(Easing.back(1.6)));
  const lh = fs * 1.15;
  const h = lines.length * lh + fs * 0.75;
  return (
    <g transform={`translate(${x + (1 - t) * -60} ${y}) rotate(${rot})`} opacity={Math.min(1, t * 1.5)}>
      <rect x={7} y={8} width={w} height={h} fill={P.ink} />
      <rect width={w} height={h} fill={fill} stroke={P.ink} strokeWidth={6} />
      {lines.map((l, i) => (
        <text key={i} x={w / 2} y={fs * 0.38 + lh * 0.5 + i * lh + fs * 0.33} textAnchor="middle" fontFamily={LETTER_ITALIC} fontStyle="italic" fontWeight={700} fontSize={fs} fill={P.ink}>
          {l}
        </text>
      ))}
    </g>
  );
};

/**
 * Efek bunyi tulisan tangan: huruf tebal condong, isi kuning bertitik merah, tepi tinta tebal,
 * bayangan blok. Meninju masuk (besar lalu mengecil) lalu bergetar pelan.
 */
export const Sfx: React.FC<{
  text: string; x: number; y: number; size: number; at: number; rot?: number; fill?: string; dot?: string; until?: number;
}> = ({ text, x, y, size, at, rot = -8, fill = P.yellow, dot = P.red, until }) => {
  const frame = useCurrentFrame();
  const id = "sx" + sid(useId());
  if (frame < at || (until !== undefined && frame > until)) return null;
  const t = ramp(frame, at, at + 7, Easing.out(Easing.back(2)));
  const sc = 1.7 - 0.7 * t;
  const q = Math.floor(frame / 3);
  const wob = (random(`${text}w${q}`) - 0.5) * 2.5;
  const letters = text.split("");
  const adv = size * 0.52;
  const total = adv * letters.length;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot + wob}) scale(${sc})`} opacity={Math.min(1, t * 2)}>
      <defs>
        <pattern id={id} patternUnits="userSpaceOnUse" width={size * 0.13} height={size * 0.13} patternTransform="rotate(15)">
          <rect width={size * 0.13} height={size * 0.13} fill={fill} />
          <circle cx={size * 0.065} cy={size * 0.065} r={size * 0.03} fill={dot} />
        </pattern>
      </defs>
      {letters.map((ch, i) => {
        const lx = -total / 2 + adv * (i + 0.5);
        const ls = 1 + (random(`${text}s${i}`) - 0.5) * 0.22;
        const ly = (random(`${text}y${i}`) - 0.5) * size * 0.12;
        return (
          <g key={i} transform={`translate(${lx} ${ly}) scale(${ls})`}>
            <text textAnchor="middle" y={size * 0.36 + size * 0.07} x={size * 0.06} fontFamily={SFX_FONT} fontSize={size} fill={P.ink} stroke={P.ink} strokeWidth={size * 0.16} strokeLinejoin="round">
              {ch}
            </text>
            <text textAnchor="middle" y={size * 0.36} fontFamily={SFX_FONT} fontSize={size} fill={`url(#${id})`} stroke={P.ink} strokeWidth={size * 0.11} strokeLinejoin="round" paintOrder="stroke">
              {ch}
            </text>
          </g>
        );
      })}
    </g>
  );
};
