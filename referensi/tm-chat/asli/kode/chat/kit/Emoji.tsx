import React from "react";
import { C } from "./tokens";

/**
 * Emoji digambar sendiri (bukan emoji sistem): wajah kuning bertepi tinta tebal seperti stiker.
 * Tulis di teks pesan sebagai :nama: , misal "pulang jam 4 :marah:".
 */
export type EmojiName =
  | "marah"
  | "nangis"
  | "tawa"
  | "senyum"
  | "kaget"
  | "keringat"
  | "kamera"
  | "pesta"
  | "hati"
  | "api"
  | "mohon";

export const EMOJI_NAMES: EmojiName[] = ["marah", "nangis", "tawa", "senyum", "kaget", "keringat", "kamera", "pesta", "hati", "api", "mohon"];

const OUT = "#3A2616";
const Y = "#FFC93C";
const SW = 3.4;

const faceBase = (fill = Y) => <circle cx={32} cy={33} r={27} fill={fill} stroke={OUT} strokeWidth={SW} />;

const ART: Record<EmojiName, React.ReactNode> = {
  marah: (
    <>
      {faceBase("#FF7448")}
      <path d="M17 24 L28 29 M47 24 L36 29" stroke={OUT} strokeWidth={SW} strokeLinecap="round" />
      <circle cx={24} cy={33} r={3.2} fill={OUT} />
      <circle cx={40} cy={33} r={3.2} fill={OUT} />
      <path d="M22 47 Q32 40 42 47" fill="none" stroke={OUT} strokeWidth={SW} strokeLinecap="round" />
      <path d="M50 8 q4 3 0 6 q-4 3 0 6 M57 10 q3 2 0 4" fill="none" stroke="#A9A3B6" strokeWidth={2.6} strokeLinecap="round" />
    </>
  ),
  nangis: (
    <>
      {faceBase()}
      <path d="M17 30 Q23 25 29 30 M35 30 Q41 25 47 30" fill="none" stroke={OUT} strokeWidth={SW} strokeLinecap="round" />
      <path d="M21 32 L19 56 L27 56 L25 32 Z M39 32 L37 56 L45 56 L43 32Z" fill="#5BB8F5" stroke={OUT} strokeWidth={2} strokeLinejoin="round" />
      <ellipse cx={32} cy={45} rx={8} ry={6.5} fill={OUT} />
      <ellipse cx={32} cy={48} rx={4.5} ry={2.4} fill="#FF7C8C" />
    </>
  ),
  tawa: (
    <>
      {faceBase()}
      <path d="M17 29 L26 25 L17 21 M47 29 L38 25 L47 21" fill="none" stroke={OUT} strokeWidth={SW} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16 36 Q32 38 48 36 Q46 54 32 54 Q18 54 16 36 Z" fill={OUT} />
      <path d="M22 47 Q32 43 42 47 Q38 52 32 52 Q26 52 22 47Z" fill="#FF7C8C" />
      <path d="M8 30 q-4 6 0 9 q4 -3 0 -9Z M56 30 q-4 6 0 9 q4 -3 0 -9Z" fill="#5BB8F5" stroke={OUT} strokeWidth={1.6} />
    </>
  ),
  senyum: (
    <>
      {faceBase()}
      <circle cx={23} cy={30} r={3.2} fill={OUT} />
      <circle cx={41} cy={30} r={3.2} fill={OUT} />
      <path d="M22 41 Q32 47 42 41" fill="none" stroke={OUT} strokeWidth={SW} strokeLinecap="round" />
      <ellipse cx={18} cy={39} rx={4} ry={2.4} fill="#FF9C7A" opacity={0.6} />
      <ellipse cx={46} cy={39} rx={4} ry={2.4} fill="#FF9C7A" opacity={0.6} />
    </>
  ),
  kaget: (
    <>
      {faceBase()}
      <circle cx={23} cy={28} r={7} fill="#fff" stroke={OUT} strokeWidth={2.4} />
      <circle cx={41} cy={28} r={7} fill="#fff" stroke={OUT} strokeWidth={2.4} />
      <circle cx={23} cy={28} r={2.4} fill={OUT} />
      <circle cx={41} cy={28} r={2.4} fill={OUT} />
      <ellipse cx={32} cy={46} rx={5.5} ry={7} fill={OUT} />
    </>
  ),
  keringat: (
    <>
      {faceBase()}
      <path d="M18 31 Q23 27 28 31 M36 31 Q41 27 46 31" fill="none" stroke={OUT} strokeWidth={SW} strokeLinecap="round" />
      <path d="M20 40 Q32 50 44 40" fill="#fff" stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M50 10 q-6 9 0 12 q6 -3 0 -12Z" fill="#5BB8F5" stroke={OUT} strokeWidth={2} />
    </>
  ),
  kamera: (
    <>
      <rect x={6} y={18} width={52} height={36} rx={8} fill="#4A4458" stroke={OUT} strokeWidth={SW} />
      <rect x={20} y={11} width={18} height={10} rx={3} fill="#4A4458" stroke={OUT} strokeWidth={SW} />
      <circle cx={32} cy={36} r={12} fill="#9AD6FF" stroke={OUT} strokeWidth={SW} />
      <circle cx={28} cy={32} r={3.5} fill="#fff" />
      <path d="M50 6 L53 12 L59 13 L54 17 L56 23 L50 19 L45 23 L46 17 L42 13 L48 12Z" fill="#FFE066" stroke={OUT} strokeWidth={1.8} />
    </>
  ),
  pesta: (
    <>
      <path d="M8 58 L22 20 L44 42 Z" fill="#FF6A3D" stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M14 42 L30 50 M18 31 L37 43" stroke="#FFC93C" strokeWidth={4} />
      <circle cx={42} cy={12} r={4} fill="#5BB8F5" stroke={OUT} strokeWidth={1.8} />
      <circle cx={54} cy={26} r={3.5} fill="#B6E35A" stroke={OUT} strokeWidth={1.8} />
      <rect x={30} y={6} width={6} height={6} fill="#FF7C8C" stroke={OUT} strokeWidth={1.6} transform="rotate(20 33 9)" />
      <path d="M46 36 q6 -4 10 0" fill="none" stroke="#8B4FD8" strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  hati: <path d="M32 56 C12 42 6 30 12 20 C18 11 29 13 32 22 C35 13 46 11 52 20 C58 30 52 42 32 56Z" fill="#FF4F6D" stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />,
  api: (
    <>
      <path d="M32 58 C16 58 10 46 14 34 C17 26 22 24 22 16 C30 20 32 26 31 32 C35 28 36 22 40 18 C48 28 54 38 50 48 C47 55 40 58 32 58Z" fill="#FF7448" stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M32 54 C24 54 22 47 25 42 C28 38 30 37 31 33 C36 37 41 42 39 48 C38 52 35 54 32 54Z" fill="#FFC93C" />
    </>
  ),
  mohon: (
    <>
      {/* dua telapak tangan menempel, lengan baju di bawah */}
      {[-1, 1].map((sd) => (
        <g key={sd} transform={`rotate(${sd * 12} 32 8)`}>
          {/* telapak dengan empat ujung jari */}
          <path
            d={`M${32 - sd * 1} 50 L${32 - sd * 1} 12 Q${32 - sd * 1} 6 ${32 - sd * 6} 7 Q${32 - sd * 12} 8 ${32 - sd * 13} 16 L${32 - sd * 14} 40 Q${32 - sd * 14} 50 ${32 - sd * 8} 52Z`}
            fill="#F5C08F"
            stroke={OUT}
            strokeWidth={SW}
            strokeLinejoin="round"
          />
          <path d={`M${32 - sd * 5} 9 L${32 - sd * 5} 24 M${32 - sd * 9} 10 L${32 - sd * 9} 26`} stroke={OUT} strokeWidth={1.8} strokeLinecap="round" opacity={0.6} />
          {/* ibu jari */}
          <path d={`M${32 - sd * 13} 36 Q${32 - sd * 19} 30 ${32 - sd * 18} 24`} fill="none" stroke={OUT} strokeWidth={2.6} strokeLinecap="round" />
        </g>
      ))}
      <rect x={14} y={50} width={36} height={11} rx={4} fill="#6E7FD8" stroke={OUT} strokeWidth={SW} />
      <path d="M8 12 l-5 -3 M10 5 l-2 -4 M56 12 l5 -3 M54 5 l2 -4" stroke="#FFB547" strokeWidth={3} strokeLinecap="round" />
    </>
  ),
};

export const Emoji: React.FC<{ name: EmojiName; size?: number | string; style?: React.CSSProperties }> = ({ name, size = "1.18em", style }) => (
  <svg
    viewBox="0 0 64 64"
    width={size}
    height={size}
    style={{ display: "inline-block", verticalAlign: "-0.24em", overflow: "visible", flexShrink: 0, ...style }}
  >
    {ART[name]}
  </svg>
);

/** Panjang teks untuk hitungan waktu baca: emoji dihitung 2 huruf. */
export const readLength = (text: string): number => text.replace(/:[a-z]+:/g, "xx").replace(/\*/g, "").length;

/** Teks tanpa token, untuk kolom ketik (emoji jadi 1 karakter penanda). */
export const tokens = (text: string): Array<{ t: "s"; v: string } | { t: "e"; v: EmojiName }> => {
  const out: Array<{ t: "s"; v: string } | { t: "e"; v: EmojiName }> = [];
  const re = /:([a-z]+):/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ t: "s", v: text.slice(last, m.index) });
    if ((EMOJI_NAMES as string[]).includes(m[1])) out.push({ t: "e", v: m[1] as EmojiName });
    else out.push({ t: "s", v: m[0] });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ t: "s", v: text.slice(last) });
  return out;
};

/**
 * Teks kaya: :emoji: jadi gambar, *kata* jadi warna sorot.
 * `chars` membatasi jumlah karakter yang tampil (untuk efek mengetik; emoji = 1 karakter).
 */
export const RichText: React.FC<{ text: string; hot?: string; chars?: number }> = ({ text, hot = C.accent, chars }) => {
  const parts = tokens(text);
  let budget = chars ?? Infinity;
  const nodes: React.ReactNode[] = [];
  parts.forEach((p, i) => {
    if (budget <= 0) return;
    if (p.t === "e") {
      nodes.push(<Emoji key={i} name={p.v} />);
      budget -= 1;
      return;
    }
    const s = p.v.slice(0, Math.max(0, budget));
    budget -= p.v.length;
    // *sorot*
    s.split(/(\*[^*]+\*?)/g).forEach((seg, j) => {
      if (seg.startsWith("*")) nodes.push(<span key={`${i}-${j}`} style={{ color: hot }}>{seg.replace(/\*/g, "")}</span>);
      else if (seg) nodes.push(<React.Fragment key={`${i}-${j}`}>{seg}</React.Fragment>);
    });
  });
  return <>{nodes}</>;
};

/** Jumlah "karakter ketik" (emoji = 1). */
export const typeLength = (text: string): number => tokens(text).reduce((n, p) => n + (p.t === "e" ? 1 : p.v.length), 0);
