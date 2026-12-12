import React from "react";
import { C } from "./tokens";
import { clamp01 } from "./motion";

/** Rambut / penutup kepala yang tersedia. Tambah gaya baru di `HairFront`. */
export type HairStyle = "hijab" | "short" | "long" | "curly" | "receding" | "cap";

export type Person = {
  skin: string;
  skinShade: string;
  hair: string;
  /** Warna latar lingkaran foto profil. */
  bg: string;
  shirt: string;
  style: HairStyle;
  /** Warna kerudung (style "hijab") atau topi (style "cap"). */
  cloth?: string;
  glasses?: boolean;
  mustache?: boolean;
  /** Angka unik: mengatur jadwal kedip supaya tiap orang tidak berkedip bersamaan. */
  seed: number;
};

/**
 * Ekspresi:
 * focus = sedang mengetik (mata ke bawah, alis serius, mulut rapat)
 * smile = senyum tenang, grin = senyum lebar (baru kirim pesan / senang),
 * talk = mulut bergerak, think = melirik ke atas (ragu sebentar).
 */
export type Mood = "focus" | "smile" | "grin" | "talk" | "think";

const blinkOpen = (frame: number, seed: number): number => {
  const period = 78 + (seed % 5) * 9;
  const x = (frame + seed * 17) % period;
  if (x < 2) return 0.15;
  if (x < 4) return 0.55;
  return 1;
};

const HairBack: React.FC<{ p: Person }> = ({ p }) => {
  if (p.style === "long") return <path d="M44 98 C40 48 70 30 100 30 C132 30 162 48 156 100 L162 168 C150 176 132 172 126 160 L74 160 C66 172 48 176 38 166 Z" fill={p.hair} />;
  if (p.style === "curly")
    return (
      <g fill={p.hair}>
        {[
          [52, 70, 20],
          [148, 70, 20],
          [44, 98, 17],
          [156, 98, 17],
          [50, 124, 14],
          [150, 124, 14],
        ].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} />
        ))}
      </g>
    );
  return null;
};

const HairFront: React.FC<{ p: Person }> = ({ p }) => {
  switch (p.style) {
    case "short":
      return <path d="M55 92 C50 52 76 34 102 35 C132 36 152 56 146 94 C142 74 128 60 112 62 C100 70 76 66 64 72 C58 78 56 86 55 92 Z" fill={p.hair} />;
    case "long":
      return <path d="M56 100 C50 54 80 36 104 37 C134 39 152 60 145 104 C138 78 120 62 100 64 C86 74 70 82 56 100 Z" fill={p.hair} />;
    case "curly":
      return (
        <g fill={p.hair}>
          {[
            [70, 50, 20],
            [96, 40, 22],
            [124, 46, 21],
            [142, 64, 17],
            [58, 68, 17],
            [84, 58, 14],
            [112, 58, 14],
          ].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} />
          ))}
        </g>
      );
    case "receding":
      return (
        <g fill={p.hair}>
          <path d="M55 98 C52 76 58 62 70 56 L74 60 C66 70 62 82 62 98 Z" />
          <path d="M145 98 C148 76 142 62 130 56 L126 60 C134 70 138 82 138 98 Z" />
          <path d="M76 52 C90 44 112 44 124 52 C112 49 90 49 76 52 Z" opacity={0.8} />
        </g>
      );
    case "cap":
      return (
        <g>
          <path d="M53 80 C52 42 148 42 147 80 Z" fill={p.cloth ?? C.brand} />
          <path d="M53 80 C80 70 120 70 147 80 C150 88 148 92 146 92 C120 84 80 84 54 92 C52 92 50 88 53 80 Z" fill={p.cloth ?? C.brand} />
          <path d="M60 86 C86 78 114 78 140 86" stroke="rgba(0,0,0,0.25)" strokeWidth={3} fill="none" />
          <circle cx={100} cy={46} r={4} fill="rgba(0,0,0,0.25)" />
        </g>
      );
    default:
      return null;
  }
};

/**
 * Foto profil ilustrasi (digambar dengan kode, bukan foto). Selalu hidup: kepala bergoyang,
 * berkedip, ekspresi mengikuti `mood`. `nod` 0..1 = anggukan senang.
 */
export const Avatar: React.FC<{ p: Person; size: number; frame: number; mood?: Mood; nod?: number; ring?: boolean }> = ({
  p,
  size,
  frame,
  mood = "smile",
  nod = 0,
  ring = true,
}) => {
  const id = `av${p.seed}`;
  const open = blinkOpen(frame, p.seed) * (mood === "focus" ? 0.8 : 1);
  const tilt = Math.sin(frame * 0.07 + p.seed) * 3 + (mood === "focus" ? 4 : 0);
  const bob = Math.sin(frame * 0.11 + p.seed) * 1.5 + Math.sin(nod * Math.PI * 2) * 6;
  const gx = mood === "think" ? 4 : Math.sin(frame * 0.03 + p.seed) * 1.5;
  const gy = mood === "focus" ? 3.5 : mood === "think" ? -4 : 0;
  const hijab = p.style === "hijab";
  const faceRx = hijab ? 38 : 44;
  const faceRy = hijab ? 44 : 50;
  const faceCy = hijab ? 98 : 94;
  const eyeY = faceCy + 2;
  const talkOpen = mood === "talk" ? 0.4 + 0.6 * Math.abs(Math.sin(frame * 0.55)) : 0;

  const brow = (side: -1 | 1) => {
    const x0 = 100 + side * 10;
    const x1 = 100 + side * 30;
    const y = eyeY - 17;
    const inner = mood === "focus" ? -3 : mood === "grin" ? -4 : mood === "think" ? (side === 1 ? -6 : 0) : -1;
    const outer = mood === "grin" ? -6 : -2;
    return <path d={`M${x0} ${y + inner} Q${(x0 + x1) / 2} ${y - 5 + Math.min(inner, outer)} ${x1} ${y + outer}`} stroke={p.hair === "#E9E4DE" ? "#8E8378" : C.ink} strokeWidth={4.5} strokeLinecap="round" fill="none" />;
  };

  let mouth: React.ReactNode;
  if (mood === "grin") {
    mouth = (
      <g>
        <path d={`M80 ${faceCy + 20} Q100 ${faceCy + 46} 120 ${faceCy + 20} Z`} fill="#5A1E2E" />
        <path d={`M84 ${faceCy + 21} L116 ${faceCy + 21} L113 ${faceCy + 27} L87 ${faceCy + 27} Z`} fill="#FFFFFF" />
        <ellipse cx={100} cy={faceCy + 35} rx={8} ry={4} fill="#F27C8B" />
      </g>
    );
  } else if (mood === "talk") {
    mouth = <ellipse cx={100} cy={faceCy + 25} rx={9 + 3 * talkOpen} ry={3 + 8 * talkOpen} fill="#5A1E2E" />;
  } else if (mood === "focus") {
    mouth = <path d={`M90 ${faceCy + 23} Q100 ${faceCy + 30} 110 ${faceCy + 23}`} stroke="#5A1E2E" strokeWidth={4.5} strokeLinecap="round" fill="none" />;
  } else if (mood === "think") {
    mouth = <path d={`M90 ${faceCy + 27} Q100 ${faceCy + 25} 110 ${faceCy + 22}`} stroke="#5A1E2E" strokeWidth={4.5} strokeLinecap="round" fill="none" />;
  } else {
    mouth = <path d={`M84 ${faceCy + 20} Q100 ${faceCy + 34} 116 ${faceCy + 20}`} stroke="#5A1E2E" strokeWidth={5} strokeLinecap="round" fill="none" />;
  }

  const eye = (side: -1 | 1) => {
    const cx = 100 + side * 18;
    if (mood === "grin" && open > 0.5) {
      // mata tersenyum (lengkung ke atas)
      return <path d={`M${cx - 8} ${eyeY + 2} Q${cx} ${eyeY - 8} ${cx + 8} ${eyeY + 2}`} stroke={C.ink} strokeWidth={5} strokeLinecap="round" fill="none" />;
    }
    return (
      <g>
        <ellipse cx={cx + gx} cy={eyeY + gy} rx={5.6} ry={Math.max(0.8, 7 * open)} fill={C.ink} />
        {open > 0.6 ? <circle cx={cx + gx + 2} cy={eyeY + gy - 2.5} r={1.8} fill="#FFFFFF" /> : null}
      </g>
    );
  };

  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{ display: "block", overflow: "visible" }}>
      <defs>
        <clipPath id={`${id}-clip`}>
          <circle cx={100} cy={100} r={100} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
        <circle cx={100} cy={100} r={100} fill={p.bg} />
        <circle cx={150} cy={44} r={30} fill="#FFFFFF" opacity={0.28} />
        <g transform={`translate(0 ${bob}) rotate(${tilt} 100 160)`}>
          <HairBack p={p} />
          {/* badan */}
          <path d="M28 204 C32 162 62 148 100 148 C138 148 168 162 172 204 Z" fill={p.shirt} />
          <path d="M86 150 L100 168 L114 150" stroke="rgba(0,0,0,0.18)" strokeWidth={4} fill="none" strokeLinejoin="round" />
          {hijab ? (
            <g>
              <path d="M24 204 C28 152 56 132 100 132 C144 132 172 152 176 204 Z" fill={p.cloth} />
              <ellipse cx={100} cy={92} rx={57} ry={64} fill={p.cloth} />
              <path d="M58 124 C74 150 126 150 142 124" stroke="rgba(0,0,0,0.13)" strokeWidth={5} fill="none" />
            </g>
          ) : (
            <g>
              <rect x={88} y={128} width={24} height={26} rx={8} fill={p.skinShade} />
              <circle cx={56} cy={faceCy + 4} r={9} fill={p.skinShade} />
              <circle cx={144} cy={faceCy + 4} r={9} fill={p.skinShade} />
            </g>
          )}
          <ellipse cx={100} cy={faceCy} rx={faceRx} ry={faceRy} fill={p.skin} />
          <HairFront p={p} />
          <circle cx={74} cy={faceCy + 16} r={8} fill={C.blush} opacity={mood === "grin" ? 0.5 : 0.3} />
          <circle cx={126} cy={faceCy + 16} r={8} fill={C.blush} opacity={mood === "grin" ? 0.5 : 0.3} />
          {brow(-1)}
          {brow(1)}
          {eye(-1)}
          {eye(1)}
          <path d={`M97 ${eyeY + 8} Q101 ${eyeY + 15} 96 ${eyeY + 16}`} stroke={p.skinShade} strokeWidth={4} strokeLinecap="round" fill="none" />
          {p.mustache ? (
            <path
              d={`M82 ${faceCy + 16} C90 ${faceCy + 9} 97 ${faceCy + 11} 100 ${faceCy + 14} C103 ${faceCy + 11} 110 ${faceCy + 9} 118 ${faceCy + 16} C110 ${faceCy + 19} 104 ${faceCy + 18} 100 ${faceCy + 17} C96 ${faceCy + 18} 90 ${faceCy + 19} 82 ${faceCy + 16} Z`}
              fill={p.hair}
            />
          ) : null}
          {mouth}
          {p.glasses ? (
            <g stroke={C.ink} strokeWidth={4} fill="rgba(255,255,255,0.18)">
              <rect x={68} y={eyeY - 13} width={28} height={24} rx={9} />
              <rect x={104} y={eyeY - 13} width={28} height={24} rx={9} />
              <path d={`M96 ${eyeY - 3} Q100 ${eyeY - 7} 104 ${eyeY - 3}`} fill="none" />
            </g>
          ) : null}
        </g>
      </g>
      {ring ? <circle cx={100} cy={100} r={97.5} fill="none" stroke={C.ink} strokeWidth={5} /> : null}
    </svg>
  );
};

/** Lencana merek fiktif: kemeja terlipat + gelembung sabun. Dipakai sebagai foto profil usaha. */
export const BrandBadge: React.FC<{ size: number; frame: number; color?: string; soft?: string }> = ({ size, frame, color = C.brand, soft = C.brandSoft }) => {
  const b = (i: number) => clamp01(((frame * 0.02 + i * 0.33) % 1) * 1);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: "block", overflow: "visible" }}>
      <circle cx={50} cy={50} r={48.5} fill={color} stroke={C.ink} strokeWidth={3} />
      <path d="M30 36 L42 28 Q50 34 58 28 L70 36 L77 48 L68 53 L66 48 L66 76 L34 76 L34 48 L32 53 L23 48 Z" fill={soft} stroke={C.ink} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M42 28 L50 40 L58 28" fill="none" stroke={C.ink} strokeWidth={2.5} strokeLinejoin="round" />
      {[0, 1, 2].map((i) => {
        const t = b(i);
        return <circle key={i} cx={72 + i * 4 - t * 6} cy={30 - t * 18} r={3 + i} fill="none" stroke={soft} strokeWidth={2} opacity={1 - t} />;
      })}
    </svg>
  );
};
