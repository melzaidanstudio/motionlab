/**
 * Teks layar gaya Dunia Kotak: huruf tebal putih bergaris tinta + ekstrusi 3D ke bawah (seperti balok huruf),
 * kata muncul "pop" satu per satu tepat saat diucapkan. Satu teks besar per layar, di y 300-1450.
 * Juga: label TypeMotion, kartu CTA penutup, transisi kotak (BlockWipe), kilat putih.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { ramp } from "../../../core/ease";
import { BLOCK, C, ROUND } from "./palette";
import { clamp01, easeOutBack, hash } from "./voxel";

export type Word = { t: string; at: number; hot?: boolean };

/**
 * Kata ber-waktu dari satu kalimat. frames = frame mulai tiap kata (sama banyak dengan kata).
 * Kata bertanda * disorot kuning: words("Uli belum punya rumah*!", [60, 67, 75, 84]).
 */
export const words = (text: string, frames: readonly number[]): Word[] =>
  text.split(" ").map((t, i) => ({ t: t.replace("*", ""), at: frames[Math.min(i, frames.length - 1)], hot: t.includes("*") }));

export type Cue = { from: number; to: number; words: Word[]; y?: number; size?: number };

/** Ekstrusi balok di bawah huruf (lapis text-shadow), lalu bayangan lembut. */
const extrude = (depth: number, color: string) => {
  const s: string[] = [];
  for (let i = 1; i <= depth; i++) s.push(`0 ${i * 2}px 0 ${color}`);
  s.push(`0 ${depth * 2 + 8}px 18px rgba(10,6,30,0.45)`);
  return s.join(", ");
};

const WordPop: React.FC<{ w: Word; f: number; size: number }> = ({ w, f, size }) => {
  const u = clamp01((f - w.at) / 7);
  if (u <= 0) return <span style={{ opacity: 0, marginRight: size * 0.24 }}>{w.t}</span>;
  const s = easeOutBack(u, 2.6);
  return (
    <span
      style={{
        display: "inline-block",
        marginRight: size * 0.24,
        transform: `translateY(${(1 - u) * 26}px) scale(${0.5 + 0.5 * s})`,
        color: w.hot ? C.textHot : C.textFill,
        WebkitTextStroke: `${size * 0.11}px ${C.ink}`,
        paintOrder: "stroke fill",
        textShadow: extrude(5, C.ink),
      }}
    >
      {w.t}
    </span>
  );
};

/** Daftar teks besar ber-waktu. Satu cue tampil pada satu waktu. y = pusat vertikal (px). */
export const Say: React.FC<{ f: number; cues: readonly Cue[] }> = ({ f, cues }) => (
  <>
    {cues.map((c, i) => {
      if (f < c.from - 1 || f > c.to) return null;
      const out = 1 - ramp(f, c.to - 6, c.to);
      const size = c.size ?? 104;
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 50,
            right: 50,
            top: (c.y ?? 560) - size,
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            fontFamily: BLOCK,
            fontSize: size,
            lineHeight: 1.12,
            textAlign: "center",
            opacity: out,
            transform: `scale(${0.92 + 0.08 * out})`,
          }}
        >
          {c.words.map((w, j) => (
            <WordPop key={j} w={w} f={f} size={size} />
          ))}
        </div>
      );
    })}
  </>
);

/** Ikon kubus isometrik kecil (CSS). */
export const CubeIcon: React.FC<{ size?: number; top?: string; left?: string; right?: string }> = ({ size = 34, top = C.badge, left = "#e0a21c", right = "#b97e0f" }) => (
  <svg width={size} height={size} viewBox="0 0 34 34">
    <polygon points="17,2 31,10 17,18 3,10" fill={top} stroke={C.ink} strokeWidth={2} strokeLinejoin="round" />
    <polygon points="3,10 17,18 17,32 3,24" fill={left} stroke={C.ink} strokeWidth={2} strokeLinejoin="round" />
    <polygon points="31,10 17,18 17,32 31,24" fill={right} stroke={C.ink} strokeWidth={2} strokeLinejoin="round" />
  </svg>
);

/** Label merek kecil sepanjang video. */
export const Badge: React.FC<{ y?: number; text?: string }> = ({ y = 268, text = "TypeMotion" }) => (
  <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "8px 22px 8px 14px",
        borderRadius: 18,
        background: "rgba(255,255,255,0.92)",
        border: `4px solid ${C.ink}`,
        boxShadow: `0 6px 0 ${C.ink}`,
        fontFamily: ROUND,
        fontWeight: 800,
        fontSize: 34,
        color: C.ink,
      }}
    >
      <CubeIcon size={34} />
      {text}
    </div>
  </div>
);

/** Kartu penutup: tanya besar + ajakan komen + baris kecil merek. Tampilkan >= 3,5 detik (105 frame). */
export const CtaCard: React.FC<{ f: number; from: number; title?: string; ask?: string; small?: string }> = ({
  f,
  from,
  title = "Mau bikin video kayak gini dari ketikan?",
  ask = "Komen MAU, link aku kirim ke DM",
  small = "Dibuat dari 1 cerita yang diketik · TypeMotion",
}) => {
  if (f < from) return null;
  const a = ramp(f, from, from + 10);
  const pop = (d: number) => {
    const u = clamp01((f - from - d) / 9);
    return { opacity: u, transform: `translateY(${(1 - u) * 40}px) scale(${0.6 + 0.4 * easeOutBack(u, 2.2)})` };
  };
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(14,12,40,${0.1 * a}) 0%, rgba(14,12,40,${0.48 * a}) 28%, rgba(14,12,40,${0.48 * a}) 58%, rgba(14,12,40,${0.05 * a}) 80%)` }} />
      <div style={{ position: "absolute", top: 520, left: 60, right: 60, display: "flex", flexDirection: "column", alignItems: "center", gap: 46, textAlign: "center" }}>
        <div style={{ ...pop(0), fontFamily: BLOCK, fontSize: 96, lineHeight: 1.1, color: C.textFill, WebkitTextStroke: `10px ${C.ink}`, paintOrder: "stroke fill", textShadow: extrude(5, C.ink) }}>{title}</div>
        <div
          style={{
            ...pop(8),
            fontFamily: BLOCK,
            fontSize: 58,
            lineHeight: 1.15,
            color: C.ink,
            background: C.badge,
            padding: "22px 40px 26px",
            borderRadius: 26,
            border: `6px solid ${C.ink}`,
            boxShadow: `0 12px 0 ${C.ink}`,
          }}
        >
          {ask}
        </div>
        <div style={{ ...pop(16), display: "flex", alignItems: "center", gap: 14, fontFamily: ROUND, fontWeight: 800, fontSize: 43, whiteSpace: "nowrap", color: "#ffffff", textShadow: `0 3px 0 ${C.ink}, 0 0 14px rgba(10,6,30,0.8)` }}>
          <CubeIcon size={44} />
          {small}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Transisi kotak: layar tertutup petak-petak yang "pop" diagonal, lalu terbuka lagi.
 * Potong keras kamera/tempat TEPAT di `at` (saat layar penuh tertutup). Total ~22 frame.
 */
export const BlockWipe: React.FC<{ f: number; at: number; width: number; height: number; colors?: string[]; cell?: number }> = ({
  f,
  at,
  width,
  height,
  colors = [C.ink, "#2c2550", "#3a3170"],
  cell = 120,
}) => {
  if (f < at - 12 || f > at + 12) return null;
  const cols = Math.ceil(width / cell);
  const rows = Math.ceil(height / cell);
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const d = (c + r) / (cols + rows);
      const inn = clamp01((f - (at - 12 + d * 8)) / 4);
      const out = clamp01((f - (at + 1 + d * 8)) / 4);
      const s = inn * (1 - out);
      if (s <= 0) continue;
      cells.push(
        <div
          key={`${r}_${c}`}
          style={{
            position: "absolute",
            left: c * cell,
            top: r * cell,
            width: cell,
            height: cell,
            background: colors[Math.floor(hash(r, c) * colors.length)],
            transform: `scale(${Math.min(1.02, s * 1.02)}) rotate(${(1 - s) * 30}deg)`,
          }}
        />,
      );
    }
  return <AbsoluteFill>{cells}</AbsoluteFill>;
};

/** Kilat putih singkat (benturan, kejutan). */
export const Flash: React.FC<{ f: number; at: number; len?: number; color?: string }> = ({ f, at, len = 8, color = "#ffffff" }) => {
  if (f < at || f > at + len) return null;
  return <AbsoluteFill style={{ background: color, opacity: 0.85 * (1 - (f - at) / len) }} />;
};

/** Judul sampul (Still 1080x1350): dua baris balok huruf + label nama gaya. Diam (tanpa animasi). */
export const SampulTitle: React.FC<{ top: string; bottom: string; tag: string; y?: number }> = ({ top, bottom, tag, y = 90 }) => (
  <div style={{ position: "absolute", top: y, left: 40, right: 40, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 22px 8px 14px", borderRadius: 18, background: C.badge, border: `5px solid ${C.ink}`, boxShadow: `0 7px 0 ${C.ink}`, fontFamily: ROUND, fontWeight: 800, fontSize: 40, color: C.ink, marginBottom: 26 }}>
      <CubeIcon size={40} top="#ffffff" left="#d9d4ea" right="#b5aed0" />
      {tag}
    </div>
    {[top, bottom].map((t, i) => (
      <div key={i} style={{ fontFamily: BLOCK, fontSize: 132, lineHeight: 1.02, color: i ? C.textHot : C.textFill, WebkitTextStroke: `14px ${C.ink}`, paintOrder: "stroke fill", textShadow: extrude(6, C.ink) }}>
        {t}
      </div>
    ))}
  </div>
);
