import React from "react";
import { Easing, interpolate } from "remotion";
import { C, SFX_FONT, TALK_FONT } from "./palette";
import type { Line } from "./lipsync";

/**
 * Balon kata kartun, digambar di RUANG LAYAR (tidak ikut zoom kamera) supaya ukuran huruf tetap terbaca di HP.
 * - Kata muncul satu per satu mengikuti lip-sync (`line.words(frame)`), tata letak tidak bergeser.
 * - Label nama penutur berwarna (penonton tanpa suara tahu siapa yang bicara).
 * - Ekor menunjuk mulut penutur (ambil dari `query(...).mouth` lalu `toScreen`).
 * Teks dipecah baris dengan "\n".
 */
export type BubbleKind = "talk" | "shout" | "think";

const charW = 0.55;

export const Bubble: React.FC<{
  frame: number;
  x: number;
  y: number;
  text: string;
  line?: Line; // kalau ada, kata muncul mengikuti ucapan
  at: number;
  until: number;
  tail?: readonly [number, number];
  fs?: number;
  kind?: BubbleKind;
  name?: string;
  nameColor?: string;
}> = ({ frame, x, y, text, line, at, until, tail, fs = 56, kind = "talk", name, nameColor = C.jacket }) => {
  if (frame < at || frame > until + 6) return null;
  const tin = interpolate(frame, [at, at + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(2.4)) });
  const tout = interpolate(frame, [until, until + 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const sc = Math.max(0.01, (0.3 + 0.7 * tin) * tout);
  const lines = text.split("\n");
  const maxChars = Math.max(...lines.map((l) => l.length));
  const pad = fs * 0.62;
  const w = maxChars * fs * charW + pad * 2;
  const lh = fs * 1.18;
  const h = lines.length * lh + pad * 1.3;
  const shown = line ? line.words(frame) : 1e9;
  // ekor
  let tailPath = "";
  if (tail) {
    const dx = tail[0] - x, dy = tail[1] - y;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const reach = Math.min(len - 40, Math.max(h / 2 + 50, len * 0.55));
    const tx = x + ux * reach, ty = y + uy * reach;
    const nx = -uy, ny = ux;
    const bw = Math.min(w, h) * 0.17;
    const bx = x + ux * (h / 2 - 10), by = y + uy * (h / 2 - 10);
    if (kind === "think") {
      tailPath = "";
    } else {
      tailPath = `M${bx + nx * bw} ${by + ny * bw} Q${(bx + tx) / 2 + nx * bw * 0.4} ${(by + ty) / 2 + ny * bw * 0.4} ${tx} ${ty} Q${(bx + tx) / 2 - nx * bw * 0.1} ${(by + ty) / 2 - ny * bw * 0.1} ${bx - nx * bw} ${by - ny * bw}Z`;
    }
  }
  const r = Math.min(h / 2, fs * 0.9);
  let shape = `M${x - w / 2 + r} ${y - h / 2} H${x + w / 2 - r} Q${x + w / 2} ${y - h / 2} ${x + w / 2} ${y - h / 2 + r} V${y + h / 2 - r} Q${x + w / 2} ${y + h / 2} ${x + w / 2 - r} ${y + h / 2} H${x - w / 2 + r} Q${x - w / 2} ${y + h / 2} ${x - w / 2} ${y + h / 2 - r} V${y - h / 2 + r} Q${x - w / 2} ${y - h / 2} ${x - w / 2 + r} ${y - h / 2}Z`;
  if (kind === "shout") {
    const n = 22;
    const pts: string[] = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const rr = i % 2 ? 1.0 : 1.16;
      pts.push(`${x + Math.cos(a) * (w / 2 + 18) * rr} ${y + Math.sin(a) * (h / 2 + 24) * rr}`);
    }
    shape = `M${pts.join(" L")}Z`;
  }
  const puffs: [number, number][] = [];
  if (kind === "think") {
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      puffs.push([x + Math.cos(a) * (w * 0.5 - 6), y + Math.sin(a) * (h * 0.5 - 4)]);
    }
  }
  let wi = 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${sc}) translate(${-x} ${-y})`}>
      <g>
        {tailPath ? <path d={tailPath} fill={C.white} stroke={C.line} strokeWidth={7} strokeLinejoin="round" /> : null}
        {kind === "think" && tail
          ? [0.5, 0.62, 0.72].map((k, i) => (
              <circle key={i} cx={x + (tail[0] - x) * k} cy={y + (tail[1] - y) * k} r={26 - i * 7} fill={C.white} stroke={C.line} strokeWidth={6} />
            ))
          : null}
        {/* bayangan rata di belakang balon */}
        <path d={shape} fill={C.line} transform="translate(8 10)" opacity={0.25} />
        {puffs.map(([px, py], i) => (
          <circle key={i} cx={px} cy={py} r={fs * 0.62} fill={C.white} stroke={C.line} strokeWidth={6} />
        ))}
        <path d={shape} fill={C.white} stroke={kind === "think" ? "none" : C.line} strokeWidth={7} strokeLinejoin="round" />
        {tailPath ? <path d={tailPath} fill={C.white} stroke="none" transform={`translate(${0} ${0})`} /> : null}
        {lines.map((ln, li) => {
          const words = ln.split(" ");
          return (
            <text
              key={li}
              x={x}
              y={y - (lines.length * lh) / 2 + lh * (li + 0.78)}
              textAnchor="middle"
              fontFamily={TALK_FONT}
              fontWeight={700}
              fontSize={fs}
              fill={C.ink}
            >
              {words.map((wd, k) => {
                const idx = wi++;
                const vis = idx < shown;
                return (
                  <tspan key={k} opacity={vis ? 1 : 0.2}>
                    {wd}
                    {k < words.length - 1 ? " " : ""}
                  </tspan>
                );
              })}
            </text>
          );
        })}
        {name ? (
          <g transform={`translate(${x - w / 2 + 26} ${y - h / 2 - 6}) rotate(-4)`}>
            <rect x={-6} y={-30} width={name.length * 22 + 32} height={42} rx={21} fill={nameColor} stroke={C.line} strokeWidth={5} />
            <text x={name.length * 11 + 10} y={0} textAnchor="middle" fontFamily={TALK_FONT} fontWeight={700} fontSize={30} fill={C.white} letterSpacing={2}>
              {name}
            </text>
          </g>
        ) : null}
      </g>
    </g>
  );
};

/**
 * Kartu info kecil (notifikasi fiktif, keterangan tempat/waktu). Meluncur turun lalu naik keluar.
 * Ikon bulat berisi huruf/angka pendek; jangan meniru UI aplikasi nyata.
 */
export const Card: React.FC<{
  frame: number; x: number; y: number; at: number; until: number;
  title: string; sub: string; icon?: string; color?: string; w?: number;
}> = ({ frame, x, y, at, until, title, sub, icon = "!", color = C.jacket, w = 760 }) => {
  if (frame < at || frame > until + 8) return null;
  const tin = interpolate(frame, [at, at + 9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.8)) });
  const tout = interpolate(frame, [until, until + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });
  const dy = (1 - tin) * -220 - tout * 260;
  const h = 150;
  return (
    <g transform={`translate(${x - w / 2} ${y - h / 2 + dy}) rotate(${(1 - tin) * -4})`}>
      <rect x={8} y={12} width={w} height={h} rx={34} fill={C.line} opacity={0.25} />
      <rect x={0} y={0} width={w} height={h} rx={34} fill={C.white} stroke={C.line} strokeWidth={7} />
      <circle cx={80} cy={h / 2} r={46} fill={color} stroke={C.line} strokeWidth={6} />
      <text x={80} y={h / 2 + 4} textAnchor="middle" dominantBaseline="middle" fontFamily={SFX_FONT} fontSize={56} fill={C.white}>
        {icon}
      </text>
      <text x={148} y={64} fontFamily={TALK_FONT} fontWeight={700} fontSize={46} fill={C.ink}>
        {title}
      </text>
      <text x={148} y={116} fontFamily={TALK_FONT} fontWeight={600} fontSize={38} fill={C.ink} opacity={0.75}>
        {sub}
      </text>
    </g>
  );
};

/** Tulisan efek (HAHAHA, DUK!, CIIT!): huruf tebal bergaris, muncul meletup, bisa bergoyang. */
export const Sfx: React.FC<{
  frame: number;
  text: string;
  x: number;
  y: number;
  at: number;
  until: number;
  fs?: number;
  rot?: number;
  fill?: string;
  wobble?: boolean;
}> = ({ frame, text, x, y, at, until, fs = 120, rot = -6, fill = C.impact, wobble }) => {
  if (frame < at || frame > until + 5) return null;
  const tin = interpolate(frame, [at, at + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(3)) });
  const tout = interpolate(frame, [until, until + 5], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sc = Math.max(0.01, (0.2 + 0.8 * tin) * tout);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`}>
      {text.split("").map((ch, i) => {
        const dy = wobble ? Math.sin(frame * 0.9 + i * 1.3) * 8 : 0;
        const off = (i - (text.length - 1) / 2) * fs * 0.62;
        return (
          <text
            key={i}
            x={off}
            y={dy}
            textAnchor="middle"
            dominantBaseline="middle"
            fontFamily={SFX_FONT}
            fontSize={fs}
            fill={fill}
            stroke={C.line}
            strokeWidth={fs * 0.12}
            strokeLinejoin="round"
            paintOrder="stroke"
          >
            {ch}
          </text>
        );
      })}
    </g>
  );
};
