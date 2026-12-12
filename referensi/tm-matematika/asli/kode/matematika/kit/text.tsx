/**
 * Teks besar untuk setiap kalimat VO, catatan sumber kecil, dan kartu penutup CTA.
 *
 *   <Caption f={f} from={0} to={100} lines={[words("Nol koma sembilan *berulang*", [0, 8, 16, 24])]} />
 *
 * words(kalimat, frame_tiap_kata, warnaSorot): kata di antara *bintang* diberi warna sorot. Kata yang belum
 * diucapkan tampil redup (tata letak tetap), lalu menyala tepat di frame ucapannya. Satu Caption per layar.
 */
import React from "react";
import { Easing } from "remotion";
import { ramp } from "../../../core/ease";
import { clamp01 } from "./geom";
import { C, hue, SANS, SERIF } from "./palette";

export type Word = { w: string; at: number; c?: string };

export const words = (s: string, ats: number[], accent = "saffron"): Word[] =>
  s.split(" ").map((raw, i) => {
    const hot = /^\*.*\*[,.?!…]*$/.test(raw);
    const w = hot ? raw.replace(/\*/g, "") : raw;
    return { w, at: ats[Math.min(i, ats.length - 1)] ?? 0, c: hot ? accent : undefined };
  });

/**
 * Teks VO besar (Fraunces 600, default 76 px, gading). y = baseline baris pertama; jaga di 300-1450.
 * Lebar maksimal ~ 20-24 huruf per baris: pecah kalimat sendiri menjadi 1-2 baris.
 */
export const Caption: React.FC<{ f: number; from: number; to: number; lines: Word[][]; y?: number; size?: number; color?: string }> = ({
  f,
  from,
  to,
  lines,
  y = 1300,
  size = 76,
  color = C.chalk,
}) => {
  if (f < from - 1 || f > to + 1) return null;
  const inn = ramp(f, from, from + 7, Easing.out(Easing.cubic));
  const out = 1 - ramp(f, to - 7, to);
  const lh = size * 1.18;
  return (
    <g opacity={Math.min(inn, out)} transform={`translate(0 ${((1 - inn) * 24).toFixed(1)})`}>
      {lines.map((line, li) => (
        <text
          key={li}
          x={540}
          y={y + li * lh}
          textAnchor="middle"
          fontFamily={SERIF}
          fontWeight={600}
          fontSize={size}
          stroke={C.bg0}
          strokeWidth={14}
          strokeLinejoin="round"
          paintOrder="stroke"
        >
          {line.map((wd, wi) => {
            const a = ramp(f, wd.at - 3, wd.at + 3);
            return (
              <tspan key={wi} fill={hue(wd.c ?? color)} fillOpacity={0.2 + 0.8 * a} strokeOpacity={0.85}>
                {(wi ? " " : "") + wd.w}
              </tspan>
            );
          })}
        </text>
      ))}
    </g>
  );
};

/** Catatan sumber kecil (wajib untuk data/fakta). Default di bawah area aman kanan. */
export const SourceNote: React.FC<{ text: string; y?: number; op?: number }> = ({ text, y = 1440, op = 0.7 }) => (
  <text x={540} y={y} textAnchor="middle" fontFamily={SANS} fontWeight={500} fontSize={26} fill={C.dim} opacity={op} letterSpacing={0.5}>
    {text}
  </text>
);

/**
 * Kartu penutup CTA (tampilkan >= 3,5 detik = 105 frame). f0 = frame mulai.
 * Teks baku TypeMotion; garis lengkung emas tergambar di atasnya sebagai hiasan.
 */
export const Cta: React.FC<{ f: number; f0: number; ask?: string[]; action?: string; small?: string }> = ({
  f,
  f0,
  ask = ["Mau bikin video", "kayak gini", "dari ketikan?"],
  action = "Komen MAU, link aku kirim ke DM",
  small = "Dibuat dari 1 cerita yang diketik · TypeMotion",
}) => {
  const a = (d: number) => ramp(f, f0 + d, f0 + d + 10, Easing.out(Easing.cubic));
  const curve = Array.from({ length: 90 }, (_, i) => {
    const u = i / 89;
    return `${i ? "L" : "M"}${(140 + 800 * u).toFixed(1)} ${(560 - 90 * Math.sin(u * Math.PI * 2) * Math.exp(-u * 1.2)).toFixed(1)}`;
  }).join("");
  const draw = ramp(f, f0, f0 + 40);
  return (
    <g>
      <path d={curve} fill="none" stroke={C.saffron} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} filter="url(#glow)" />
      {ask.map((l, i) => (
        <text
          key={i}
          x={540}
          y={790 + i * 108}
          opacity={a(4 + i * 4)}
          transform={`translate(0 ${((1 - a(4 + i * 4)) * 30).toFixed(1)})`}
          textAnchor="middle"
          fontFamily={SERIF}
          fontWeight={600}
          fontSize={92}
          fill={C.chalk}
        >
          {l}
        </text>
      ))}
      <g opacity={a(20)}>
        <rect x={110} y={1100} width={860} height={112} rx={56} fill={C.saffron} opacity={0.14 + 0.06 * Math.sin(f * 0.15)} />
        <rect x={110} y={1100} width={860} height={112} rx={56} fill="none" stroke={C.saffron} strokeWidth={3} />
        <text x={540} y={1172} textAnchor="middle" fontFamily={SANS} fontWeight={600} fontSize={50} fill={C.saffron}>
          {action}
        </text>
      </g>
      <text x={540} y={1330} opacity={a(28) * 0.9} textAnchor="middle" fontFamily={SANS} fontWeight={500} fontSize={34} fill={C.chalkSoft}>
        {small}
      </text>
    </g>
  );
};

/** Kedip/naik singkat 0..1..0 di sekitar frame at (lebar w frame), untuk denyut sorot. */
export const blip = (f: number, at: number, w = 10) => clamp01(1 - Math.abs(f - at) / w);
