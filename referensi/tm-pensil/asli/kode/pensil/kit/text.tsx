/**
 * Tulisan tangan pensil. Caption ditulis huruf demi huruf (seperti pensil bergerak), di atas
 * "lapangan hapusan": bidang yang dihapus penghapus dari arsiran gelap supaya tulisan terbaca.
 * Kata bunyi (TOK) = huruf pensil tebal yang menghentak lalu memudar.
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { loadFont as loadNanum } from "@remotion/google-fonts/NanumPenScript";
import { loadFont as loadReenie } from "@remotion/google-fonts/ReenieBeanie";
import { ramp, stepped } from "../../../core/ease";
import { GRAPHITE, PAPER_LIGHT, boilKey, ellipse, smooth, sr, wobble } from "./pencil";

export const HAND = loadNanum("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
export const SCRAWL = loadReenie("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;

type CaptionProps = {
  text: string;
  /** frame mulai menulis dan frame hilang (frame global komposisi) */
  from: number;
  to: number;
  /** pusat vertikal (jaga di 300-1500, jangan menutup tokoh) */
  y: number;
  size?: number;
  /** huruf per frame */
  speed?: number;
  seed: string;
};

/** Caption tulisan tangan dengan hapusan di belakangnya. Hanya teks, satu atau dua baris. */
export const Caption: React.FC<CaptionProps> = ({ text, from, to, y, size = 104, speed = 1.3, seed }) => {
  const frame = useCurrentFrame();
  if (frame < from - 1 || frame > to + 1) return null;
  const f = stepped(frame, 2); // tulisan juga bergerak "on twos"
  const shown = Math.floor((f - from) * speed + 1);
  const out = 1 - ramp(f, to - 10, to);
  const lines = text.split("\n");
  const b = boilKey(frame);
  const patchIn = ramp(f, from - 4, from + 8);
  const lineH = size * 1.02;
  const total = lines.length * lineH;
  let count = 0;
  // hapusan berbentuk awan tak rata di belakang teks
  const patch = wobble(ellipse(540, 0, 470 * patchIn, (total / 2 + 46) * patchIn, 22), seed + "pt", 18);
  return (
    <div style={{ position: "absolute", left: 0, top: y - total / 2, width: 1080, height: total, opacity: out }}>
      <svg width={1080} height={total + 200} style={{ position: "absolute", left: 0, top: -100, overflow: "visible" }}>
        <defs>
          <filter id={`cp${seed}`} x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
        </defs>
        <g transform={`translate(0 ${100 + total / 2})`}>
          <path d={smooth(patch, true)} fill={PAPER_LIGHT} fillOpacity={0.94} filter={`url(#cp${seed})`} />
          {/* bekas sapuan penghapus */}
          {[-1, 0, 1].map((k) => (
            <path
              key={k}
              d={`M${120 + sr(seed + k, 30)} ${k * 34 + sr(seed + "y" + k, 8)} Q540 ${k * 34 - 18} ${960 + sr(seed + "z" + k, 30)} ${k * 30}`}
              stroke={PAPER_LIGHT}
              strokeWidth={30}
              strokeOpacity={0.5 * patchIn}
              fill="none"
              strokeLinecap="round"
              filter={`url(#cp${seed})`}
            />
          ))}
        </g>
      </svg>
      {lines.map((ln, li) => {
        const start = count;
        count += ln.length;
        return (
          <div
            key={li}
            style={{
              position: "absolute",
              left: 40,
              right: 40,
              top: li * lineH,
              textAlign: "center",
              fontFamily: HAND,
              fontSize: size,
              lineHeight: `${lineH}px`,
              color: GRAPHITE,
              WebkitTextStroke: `1.4px ${GRAPHITE}`,
              transform: `rotate(${sr(seed + "r" + li + b, 0.5) - 0.8}deg) translate(${sr(seed + "x" + b, 1.2)}px, ${sr(seed + "y" + b, 1.2)}px)`,
              whiteSpace: "pre",
            }}
          >
            {ln.split("").map((ch, i) => {
              const vis = start + i < shown;
              return (
                <span key={i} style={{ opacity: vis ? 1 : 0 }}>
                  {ch}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

/** Kata bunyi: muncul menghentak di frame `at`, bergetar, lalu memudar seperti dihapus. */
export const SoundWord: React.FC<{ text: string; at: number; x: number; y: number; size?: number; rot?: number; life?: number; seed: string; dark?: number }> = ({
  text,
  at,
  x,
  y,
  size = 150,
  rot = -8,
  life = 26,
  seed,
  dark = 0.92,
}) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0 || t > life) return null;
  const pop = t < 2 ? 1.18 : t < 4 ? 1.06 : 1;
  const fade = 1 - ramp(t, life * 0.55, life);
  const b = boilKey(frame);
  return (
    <div
      style={{
        position: "absolute",
        left: x - 300,
        top: y - size / 2,
        width: 600,
        textAlign: "center",
        fontFamily: HAND,
        fontSize: size,
        lineHeight: 1,
        color: GRAPHITE,
        opacity: dark * fade,
        transform: `rotate(${rot + sr(seed + b, 2.5)}deg) scale(${pop})`,
        WebkitTextStroke: `3px ${GRAPHITE}`,
        // halo hapusan di sekeliling huruf supaya terbaca di atas arsiran pekat
        textShadow: `0 0 14px ${PAPER_LIGHT}, 0 0 24px ${PAPER_LIGHT}, 0 0 36px ${PAPER_LIGHT}`,
        letterSpacing: 6,
      }}
    >
      {text}
    </div>
  );
};

/** Garis getar di sekitar benda yang diketuk (dua-tiga goresan pendek). */
export const ShakeMarks: React.FC<{ x: number; y: number; at: number; side?: number; seed: string; life?: number; s?: number }> = ({ x, y, at, side = 1, seed, life = 12, s = 1 }) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0 || t > life) return null;
  const o = 1 - t / life;
  return (
    <g stroke={GRAPHITE} strokeWidth={3.4} strokeLinecap="round" fill="none" strokeOpacity={0.85 * o}>
      {[-1, 0, 1].map((k) => (
        <path key={k} d={`M${x + side * 18 * s} ${y + k * 28 * s} q${side * 16 * s} ${-6 * s} ${side * 34 * s} ${k * 6 * s}`} />
      ))}
    </g>
  );
};
