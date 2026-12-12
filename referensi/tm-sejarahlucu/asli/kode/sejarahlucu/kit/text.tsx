/**
 * Teks: SATU teks besar per layar (`Caption`, kartu putih bergaris tinta + bayangan blok), balon kata (`Bubble`),
 * kata bunyi (`Sfx`), papan nama tokoh (`NameTag`), label merek (`Badge`), dan kartu penutup (`Cta`).
 *
 * Caption mengikuti VO per kata: `cap("Naskah asli *Proklamasi*|pernah dibuang", [f1, f2, ...])`
 *   - "|" = pindah baris, *kata* = kata kunci merah. Satu angka frame per kata (frame kata itu mulai diucapkan).
 *   - Kata yang belum diucapkan tampil pudar 15% supaya tata letak tidak meloncat.
 */
import React from "react";
import { Easing, interpolate } from "remotion";
import { BIG, C, HAND } from "./palette";
import { pop } from "./util";

export type Word = { w: string; at: number; key: boolean };
export const cap = (s: string, ats: number[]): Word[][] => {
  let i = 0;
  return s.split("|").map((line) =>
    line
      .trim()
      .split(/\s+/)
      .map((raw) => {
        const key = raw.startsWith("*") || raw.endsWith("*");
        const w = raw.replace(/\*/g, "");
        const at = ats[Math.min(i, ats.length - 1)] ?? 0;
        i++;
        return { w, at, key };
      }),
  );
};

/** Lebar kira-kira teks Baloo 800 (untuk ukuran kartu). */
const textW = (s: string, size: number) => s.length * size * 0.5;

export const Caption: React.FC<{ f: number; from: number; to: number; lines: Word[][]; y?: number; size?: number; tilt?: number; color?: string }> = ({
  f,
  from,
  to,
  lines,
  y = 460,
  size = 74,
  tilt = -1.5,
  color = C.white,
}) => {
  if (f < from - 1 || f > to + 1) return null;
  const inn = pop(f, from, 7);
  const out = 1 - interpolate(f, [to - 5, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lh = size * 1.12;
  const widest = Math.max(...lines.map((l) => textW(l.map((x) => x.w).join(" "), size)));
  const bw = Math.min(1010, widest + 80);
  const bh = lines.length * lh + 46;
  return (
    <g opacity={out} transform={`translate(540 ${y}) rotate(${tilt}) scale(${0.6 + 0.4 * inn})`}>
      <rect x={-bw / 2 + 12} y={-bh / 2 + 14} width={bw} height={bh} rx={26} fill={C.ink} />
      <rect x={-bw / 2} y={-bh / 2} width={bw} height={bh} rx={26} fill={color} stroke={C.ink} strokeWidth={7} />
      {lines.map((line, li) => {
        const ly = -bh / 2 + 23 + lh * (li + 0.8);
        return (
          <text key={li} x={0} y={ly} textAnchor="middle" fontFamily={BIG} fontWeight={800} fontSize={size} fill={C.ink}>
            {line.map((wd, wi) => {
              const a = interpolate(f, [wd.at - 2, wd.at + 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              return (
                <tspan key={wi} opacity={0.15 + 0.85 * a} fill={wd.key ? C.red : C.ink}>
                  {(wi ? " " : "") + wd.w}
                </tspan>
              );
            })}
          </text>
        );
      })}
    </g>
  );
};

/**
 * Balon kata. (x,y) = pusat balon; `tail` = titik ujung ekor (mulut tokoh) dalam koordinat yang sama.
 * Muncul dengan pop di `from`, hilang di `to`. Isi pendek: 1-4 kata, atau simbol "?!", "...".
 */
export const Bubble: React.FC<{ f: number; from: number; to: number; x: number; y: number; tail: { x: number; y: number }; text: string; size?: number; think?: boolean; color?: string }> = ({
  f,
  from,
  to,
  x,
  y,
  tail,
  text,
  size = 50,
  think = false,
  color = C.white,
}) => {
  if (f < from || f > to) return null;
  const t = pop(f, from, 7);
  const out = 1 - interpolate(f, [to - 4, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lines = text.split("|");
  const w = Math.max(...lines.map((l) => l.length)) * size * 0.5 + 70;
  const h = lines.length * size * 1.05 + 44;
  const dx = tail.x - x;
  const dy = tail.y - y;
  const nx = -dy / Math.hypot(dx, dy || 1);
  const ny = dx / Math.hypot(dx, dy || 1);
  return (
    <g opacity={out} transform={`translate(${x} ${y}) scale(${t}) translate(${-x} ${-y})`}>
      {think ? (
        [0.55, 0.75, 0.9].map((k, i) => <circle key={i} cx={x + dx * k} cy={y + dy * k} r={14 - i * 4} fill={color} stroke={C.ink} strokeWidth={4} />)
      ) : (
        <path d={`M${x + nx * 26},${y + ny * 26} L${tail.x},${tail.y} L${x - nx * 26},${y - ny * 26} Z`} fill={color} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      )}
      <ellipse cx={x} cy={y} rx={w / 2} ry={h / 2} fill={color} stroke={C.ink} strokeWidth={6} />
      {!think ? <path d={`M${x + nx * 20},${y + ny * 20} L${x - nx * 20},${y - ny * 20}`} stroke={color} strokeWidth={10} /> : null}
      {lines.map((l, i) => (
        <text key={i} x={x} y={y + size * 0.36 + (i - (lines.length - 1) / 2) * size * 1.05} textAnchor="middle" fontFamily={HAND} fontSize={size} fill={C.ink}>
          {l}
        </text>
      ))}
    </g>
  );
};

/** Kata bunyi besar miring (PLUK!, TAK TAK, KRESEK). Pop + goyang. */
export const Sfx: React.FC<{ f: number; from: number; to: number; x: number; y: number; text: string; size?: number; r?: number; color?: string }> = ({
  f,
  from,
  to,
  x,
  y,
  text,
  size = 90,
  r = -8,
  color = C.yellow,
}) => {
  if (f < from || f > to) return null;
  const t = pop(f, from, 6);
  const out = 1 - interpolate(f, [to - 4, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const wob = Math.sin(f * 0.9) * 2;
  return (
    <g opacity={out} transform={`translate(${x} ${y}) rotate(${r + wob}) scale(${t})`}>
      <text x={8} y={10} textAnchor="middle" fontFamily={BIG} fontWeight={800} fontSize={size} fill={C.ink}>
        {text}
      </text>
      <text x={0} y={0} textAnchor="middle" fontFamily={BIG} fontWeight={800} fontSize={size} fill={color} stroke={C.ink} strokeWidth={6} paintOrder="stroke">
        {text}
      </text>
    </g>
  );
};

/** Papan nama kecil di bawah/atas tokoh. (x,y) = pusat. */
export const NameTag: React.FC<{ f: number; from: number; x: number; y: number; text: string; size?: number; color?: string }> = ({
  f,
  from,
  x,
  y,
  text,
  size = 36,
  color = C.yellow,
}) => {
  if (f < from) return null;
  const t = pop(f, from, 8);
  const w = text.length * size * 0.46 + 34;
  return (
    <g transform={`translate(${x} ${y}) scale(${t}) rotate(-2)`}>
      <rect x={-w / 2 + 5} y={-size * 0.62 + 6} width={w} height={size * 1.25} rx={10} fill={C.ink} />
      <rect x={-w / 2} y={-size * 0.62} width={w} height={size * 1.25} rx={10} fill={color} stroke={C.ink} strokeWidth={4} />
      <text x={0} y={size * 0.34} textAnchor="middle" fontFamily={HAND} fontSize={size} fill={C.ink}>
        {text}
      </text>
    </g>
  );
};

/** Label merek kecil sepanjang video. Default kiri atas di y 300 (di bawah UI aplikasi). */
export const Badge: React.FC<{ x?: number; y?: number; text?: string }> = ({ x = 60, y = 292, text = "TypeMotion" }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={0} y={-26} width={text.length * 19 + 40} height={50} rx={25} fill={C.ink} />
    <circle cx={24} cy={-1} r={8} fill={C.red} />
    <text x={42} y={11} fontFamily={BIG} fontWeight={800} fontSize={32} fill={C.white}>
      {text}
    </text>
  </g>
);

/** Kotak tanggal/tahun dicap (STEMPEL) — untuk lompatan waktu. */
export const Stamp: React.FC<{ f: number; from: number; x: number; y: number; text: string; size?: number; r?: number }> = ({ f, from, x, y, text, size = 64, r = -6 }) => {
  if (f < from) return null;
  const t = interpolate(f, [from, from + 5], [1.8, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  const w = text.length * size * 0.56 + 50;
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${t})`} opacity={Math.min(1, (f - from + 1) / 3)}>
      <rect x={-w / 2} y={-size * 0.75} width={w} height={size * 1.5} rx={10} fill="none" stroke={C.red} strokeWidth={8} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={BIG} fontWeight={800} fontSize={size} fill={C.red} letterSpacing={2}>
        {text}
      </text>
    </g>
  );
};

/**
 * Kartu penutup (min. 3,5 detik = 105 frame). Baris besar + baris komen + baris kecil.
 * Teks bisa diganti; susunan dan ukuran jangan dikecilkan.
 */
export const Cta: React.FC<{ f: number; from: number; big?: string[]; mid?: string; small?: string; children?: React.ReactNode }> = ({
  f,
  from,
  big = ["Mau bikin video", "kayak gini", "dari ketikan?"],
  mid = "Komen MAU, link aku kirim ke DM",
  small = "Dibuat dari 1 cerita yang diketik · TypeMotion",
  children,
}) => {
  if (f < from) return null;
  const t = pop(f, from, 9);
  const t2 = pop(f, from + 12, 8);
  const t3 = pop(f, from + 20, 8);
  return (
    <g>
      <rect width={1080} height={1920} fill={C.yellow} opacity={Math.min(1, (f - from) / 4)} />
      {children}
      <g transform={`translate(540 600) rotate(-2) scale(${t})`}>
        <rect x={-470 + 14} y={-230 + 16} width={940} height={460} rx={34} fill={C.ink} />
        <rect x={-470} y={-230} width={940} height={460} rx={34} fill={C.white} stroke={C.ink} strokeWidth={8} />
        {big.map((l, i) => (
          <text key={i} x={0} y={-110 + i * 118} textAnchor="middle" fontFamily={BIG} fontWeight={800} fontSize={100} fill={i === 1 ? C.red : C.ink}>
            {l}
          </text>
        ))}
      </g>
      <g transform={`translate(540 1000) rotate(1.5) scale(${t2})`}>
        <rect x={-450} y={-62} width={900} height={124} rx={62} fill={C.red} stroke={C.ink} strokeWidth={7} />
        <text x={0} y={20} textAnchor="middle" fontFamily={BIG} fontWeight={800} fontSize={56} fill={C.white}>
          {mid}
        </text>
      </g>
      <g transform={`translate(540 1400)`} opacity={t3}>
        <text x={0} y={0} textAnchor="middle" fontFamily={HAND} fontSize={44} fill={C.ink}>
          {small}
        </text>
      </g>
    </g>
  );
};
