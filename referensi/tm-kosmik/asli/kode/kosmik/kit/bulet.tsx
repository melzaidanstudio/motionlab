/**
 * Tokoh BULET: makhluk bulat lembut dengan antena keriting berujung bintang, dua kaki pendek, dua lengan kapsul.
 * Asal (0,0) = di antara kedua kaki, di tanah. Tinggi badan ~150 satuan (antena sampai ~-170). Skala lewat `s`.
 *
 * Pose:
 *  - armL / armR: sudut lengan dalam derajat. 0 = menggantung ke bawah, 90 = lurus ke samping, 160 = ke atas.
 *  - mood: "senang" | "kaget" | "kagum" | "dingin" | "tenang" | "bingung"
 *  - look: arah pupil [-1..1, -1..1]; blink 0..1; squash (lompat/hentak) -1..1; shiver 0..1 (menggigil).
 *  - glasses: kacamata hitam (pantai), drop = kacamata melorot 0..1.
 *  - hold: React node yang dipegang tangan kanan (digambar di ujung tangan kanan, ikut rotasi lengan).
 * Tangan tidak dobel: tiap Bulet tepat dua lengan + dua kaki. Kalau tangan memegang benda, berikan benda lewat `hold`
 * (atau hitung titik tangan dunia dengan buletHand()).
 */
import React from "react";
import { BODY, type BodyColor, K } from "./palette";

export type Mood = "senang" | "kaget" | "kagum" | "dingin" | "tenang" | "bingung";

export type BuletProps = {
  f: number;
  x: number;
  y: number;
  s?: number;
  color?: BodyColor;
  mood?: Mood;
  armL?: number;
  armR?: number;
  look?: [number, number];
  blink?: number;
  squash?: number;
  shiver?: number;
  glasses?: boolean;
  drop?: number;
  hold?: React.ReactNode;
  flip?: boolean;
  id?: string;
  /** 0 = siang, 1 = gelap (badan meredup kebiruan) */
  dark?: number;
};

const SH = { x: 54, y: -64 }; // bahu
const ARM = 40; // panjang lengan

/** Titik tangan (lokal Bulet, sebelum skala) untuk sudut lengan a. side -1 kiri, +1 kanan. */
export const handLocal = (a: number, side: -1 | 1): [number, number] => {
  const r = (a * Math.PI) / 180;
  return [side * (SH.x + Math.sin(r) * ARM), SH.y + Math.cos(r) * ARM];
};

/** Titik tangan di dunia (untuk menaruh benda yang dipegang di luar komponen). */
export const buletHand = (p: { x: number; y: number; s?: number; flip?: boolean }, a: number, side: -1 | 1): [number, number] => {
  const [hx, hy] = handLocal(a, side);
  const s = p.s ?? 1;
  return [p.x + hx * s * (p.flip ? -1 : 1), p.y + hy * s];
};

/** Kedip otomatis deterministik: kembalikan 0..1 untuk dipakai sebagai blink. */
export const autoBlink = (f: number, seed = 0) => {
  const p = (f + seed * 37) % 96;
  return p < 3 ? 1 - Math.abs(p - 1.5) / 1.5 : 0;
};

const Mouth: React.FC<{ mood: Mood; f: number }> = ({ mood, f }) => {
  const ink = K.ink;
  switch (mood) {
    case "kaget":
      return (
        <g>
          <ellipse cx={0} cy={-34} rx={11} ry={15} fill={ink} />
          <ellipse cx={0} cy={-29} rx={6} ry={5} fill="#FF7E8A" />
        </g>
      );
    case "kagum":
      return (
        <g>
          <path d="M-16 -42 Q0 -42 16 -42 Q14 -20 0 -20 Q-14 -20 -16 -42Z" fill={ink} />
          <path d="M-9 -26 Q0 -32 9 -26 Q4 -21 0 -21 Q-4 -21 -9 -26Z" fill="#FF7E8A" />
        </g>
      );
    case "dingin":
      return <path d={`M-16 -36 l5 ${-4 + Math.sin(f * 1.7) * 2} l5 6 l6 -6 l5 6 l5 -5`} stroke={ink} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    case "bingung":
      return <path d="M-12 -34 Q-2 -40 4 -34 Q10 -28 14 -34" stroke={ink} strokeWidth={5} fill="none" strokeLinecap="round" />;
    case "tenang":
      return <path d="M-10 -38 Q0 -30 10 -38" stroke={ink} strokeWidth={5} fill="none" strokeLinecap="round" />;
    default:
      return (
        <g>
          <path d="M-16 -42 Q0 -22 16 -42 Z" fill={ink} stroke={ink} strokeWidth={4} strokeLinejoin="round" />
          <path d="M-8 -32 Q0 -38 8 -32 Q0 -26 -8 -32Z" fill="#FF7E8A" />
        </g>
      );
  }
};

export const Bulet: React.FC<BuletProps> = ({
  f,
  x,
  y,
  s = 1,
  color = "persik",
  mood = "senang",
  armL = 20,
  armR = 20,
  look = [0, 0],
  blink = 0,
  squash = 0,
  shiver = 0,
  glasses = false,
  drop = 0,
  hold,
  flip = false,
  id = "b",
  dark = 0,
}) => {
  const [c0, c1, c2] = BODY[color];
  const breath = Math.sin(f * 0.12) * 0.02;
  const sy = 1 - squash * 0.18 + breath;
  const sx = 1 + squash * 0.14 - breath * 0.5;
  const shx = shiver * Math.sin(f * 2.6) * 4;
  const eyeOpen = 1 - blink;
  const wide = mood === "kaget" || mood === "kagum" ? 1.22 : 1;
  const px = look[0] * 5;
  const py = look[1] * 5;
  const antSway = Math.sin(f * 0.09) * 8 + shiver * Math.sin(f * 3) * 6;
  const arm = (a: number, side: -1 | 1, withHold: boolean) => {
    const [hx, hy] = handLocal(a, side);
    return (
      <g>
        <line x1={side * SH.x} y1={SH.y} x2={hx} y2={hy} stroke={c2} strokeWidth={17} strokeLinecap="round" />
        <circle cx={hx} cy={hy} r={11} fill={c1} stroke={c2} strokeWidth={3} />
        {withHold && hold ? <g transform={`translate(${hx} ${hy})`}>{hold}</g> : null}
      </g>
    );
  };
  return (
    <g transform={`translate(${x + shx} ${y}) scale(${s * (flip ? -1 : 1)} ${s})`}>
      <defs>
        <radialGradient id={`k-bl-${id}`} cx="0.36" cy="0.3" r="0.78">
          <stop offset="0" stopColor={c0} />
          <stop offset="0.55" stopColor={c1} />
          <stop offset="1" stopColor={c2} />
        </radialGradient>
      </defs>
      {/* bayangan tanah */}
      <ellipse cx={0} cy={2} rx={62 * sx} ry={10} fill={K.ink} opacity={0.22} />
      {/* kaki */}
      <ellipse cx={-24} cy={-8} rx={19} ry={11} fill={c2} />
      <ellipse cx={24} cy={-8} rx={19} ry={11} fill={c2} />
      <g transform={`scale(${sx} ${sy}) translate(0 0)`}>
        {/* antena */}
        <g transform={`translate(0 -132) rotate(${antSway})`}>
          <path d="M0 0 C-4 -16 14 -22 10 -36 C8 -44 0 -44 2 -50" stroke={c2} strokeWidth={7} fill="none" strokeLinecap="round" />
          <circle cx={2} cy={-56} r={22} fill="url(#k-glow-warm)" opacity={0.8} />
          <path transform="translate(2 -56)" d="M0 -12 Q0 0 12 0 Q0 0 0 12 Q0 0 -12 0 Q0 0 0 -12Z" fill={K.honey} stroke="#FFF6D0" strokeWidth={2} />
        </g>
        {/* badan */}
        <ellipse cx={0} cy={-70} rx={66} ry={64} fill={`url(#k-bl-${id})`} />
        <ellipse cx={4} cy={-34} rx={40} ry={22} fill={c0} opacity={0.45} />
        <path d="M-50 -98 A60 58 0 0 1 -10 -128" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.55} />
        {/* wajah */}
        <g transform="translate(0 -40)">
          {[-1, 1].map((sd) => (
            <g key={sd} transform={`translate(${sd * 21} -36)`}>
              <ellipse rx={14 * wide} ry={17 * wide * Math.max(0.08, eyeOpen)} fill="#FFFFFF" />
              {eyeOpen > 0.3 && (
                <g>
                  <circle cx={px} cy={py + 2} r={8.5 * (mood === "kaget" ? 0.75 : 1)} fill={K.ink} />
                  <circle cx={px + 3} cy={py - 2} r={3.2} fill="#FFFFFF" />
                </g>
              )}
              {mood === "bingung" && sd === 1 && <path d="M-14 -24 L12 -30" stroke={K.ink} strokeWidth={5} strokeLinecap="round" />}
            </g>
          ))}
          <ellipse cx={-40} cy={-14} rx={11} ry={6} fill="#FF7E9E" opacity={0.55} />
          <ellipse cx={40} cy={-14} rx={11} ry={6} fill="#FF7E9E" opacity={0.55} />
          <g transform="translate(0 30)">
            <Mouth mood={mood} f={f} />
          </g>
          {glasses && (
            <g transform={`translate(0 ${drop * 20}) rotate(${drop * -6})`}>
              <rect x={-40} y={-50} width={34} height={24} rx={10} fill={K.ink} />
              <rect x={6} y={-50} width={34} height={24} rx={10} fill={K.ink} />
              <line x1={-6} y1={-42} x2={6} y2={-42} stroke={K.ink} strokeWidth={5} />
              <path d="M-34 -46 l8 0" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" opacity={0.7} />
              <path d="M12 -46 l8 0" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" opacity={0.7} />
            </g>
          )}
        </g>
        {dark > 0 && <ellipse cx={0} cy={-70} rx={67} ry={65} fill="#2B2A7A" opacity={dark * 0.45} />}
      </g>
      {arm(armL, -1, false)}
      {arm(armR, 1, true)}
    </g>
  );
};
