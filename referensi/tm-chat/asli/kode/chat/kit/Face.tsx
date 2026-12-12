import React from "react";
import { isBlinking } from "./motion";

/** Ekspresi wajah. Pilih yang sesuai situasi, jangan satu ekspresi untuk semua. */
export type Mood =
  | "datar"
  | "kesal"
  | "ketik"
  | "senyum"
  | "kaget"
  | "panik"
  | "takut"
  | "lega"
  | "tawa"
  | "hancur"
  | "licik";

export type Hair = "acak" | "hijab" | "topi" | "keriting" | "botak" | "rapi";

export type Look = {
  skin: string;
  hair: Hair;
  hairColor: string;
  shirt: string;
  /** warna kerudung / topi */
  cloth?: string;
  glasses?: boolean;
  mustache?: boolean;
  bg: string;
  seed: number;
};

const INK = "#2A1E1A";

/**
 * Wajah ilustrasi untuk foto profil dan kamera reaksi. viewBox 200x200, kepala di tengah.
 * `f` = frame (untuk kedip), `shake` = getar ketakutan 0..1.
 */
export const Face: React.FC<{ look: Look; mood: Mood; f: number; size: number; round?: boolean; shake?: number; tilt?: number }> = ({
  look,
  mood,
  f,
  size,
  round = true,
  shake = 0,
  tilt = 0,
}) => {
  const blink = isBlinking(f, look.seed) && !["tawa", "lega", "hancur", "kaget", "takut"].includes(mood);
  const jx = shake * Math.sin(f * 2.3) * 3;
  const pale = mood === "takut";
  const skin = look.skin;
  const id = `clip${look.seed}${round ? "r" : "s"}`;

  // ---------- mata ----------
  const eye = (cx: number, side: -1 | 1) => {
    const cy = 108;
    if (blink) return <path d={`M${cx - 9} ${cy} Q${cx} ${cy + 4} ${cx + 9} ${cy}`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />;
    switch (mood) {
      case "kaget":
      case "takut": {
        const r = mood === "kaget" ? 14 : 12;
        const pr = mood === "kaget" ? 4.6 : 3;
        const px = mood === "takut" ? Math.sin(f * 1.7 + side) * 1.5 : 0;
        return (
          <>
            <circle cx={cx} cy={cy - 2} r={r} fill="#fff" stroke={INK} strokeWidth={3.5} />
            <circle cx={cx + px} cy={cy - 2} r={pr} fill={INK} />
          </>
        );
      }
      case "lega":
      case "tawa":
        return <path d={`M${cx - 10} ${cy + 3} Q${cx} ${cy - 9} ${cx + 10} ${cy + 3}`} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
      case "hancur":
        return (
          <>
            <path d={`M${cx - 11} ${cy} L${cx + 11} ${cy}`} stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
            <ellipse cx={cx} cy={cy + 4} rx={4} ry={3} fill={INK} />
          </>
        );
      case "ketik":
        return (
          <>
            <ellipse cx={cx} cy={cy + 5} rx={6} ry={6.5} fill={INK} />
            <path d={`M${cx - 10} ${cy - 1} L${cx + 10} ${cy - 1}`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          </>
        );
      case "kesal":
        return (
          <>
            <ellipse cx={cx} cy={cy + 2} rx={6.5} ry={7.5} fill={INK} />
            <path d={`M${cx - 11} ${cy - 3 + side * 0} L${cx + 11} ${cy - 3}`} stroke={skin} strokeWidth={7} />
            <path d={`M${cx - 10} ${cy - 1} L${cx + 10} ${cy - 1}`} stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
          </>
        );
      case "panik":
        return (
          <>
            <circle cx={cx} cy={cy - 1} r={11} fill="#fff" stroke={INK} strokeWidth={3.5} />
            <circle cx={cx + side * -2} cy={cy} r={4.5} fill={INK} />
          </>
        );
      case "licik":
        return (
          <>
            <ellipse cx={cx + 3} cy={cy + 2} rx={6} ry={6} fill={INK} />
            <path d={`M${cx - 11} ${cy - 2} L${cx + 11} ${cy - 2}`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          </>
        );
      default:
        return (
          <>
            <ellipse cx={cx} cy={cy} rx={6.5} ry={8.5} fill={INK} />
            <circle cx={cx + 2.2} cy={cy - 3} r={2.2} fill="#fff" />
          </>
        );
    }
  };

  // ---------- alis ----------
  const brow = (cx: number, side: -1 | 1) => {
    // side -1 = kiri, 1 = kanan. inner = ujung dekat hidung.
    const table: Partial<Record<Mood, [number, number]>> = {
      // [tinggi luar, tinggi dalam] (y)
      kesal: [80, 90],
      kaget: [70, 70],
      takut: [82, 72],
      panik: [84, 74],
      hancur: [88, 86],
      lega: [80, 80],
      tawa: [80, 82],
      ketik: [84, 86],
      licik: [80, 86],
    };
    const [yo, yi] = table[mood] ?? [84, 84];
    const xo = cx + side * 12;
    const xi = cx - side * 12;
    return <path d={`M${xo} ${yo} Q${cx} ${Math.min(yo, yi) - 4} ${xi} ${yi}`} stroke={look.hair === "botak" ? "#8A8A8A" : INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
  };

  // ---------- mulut ----------
  const mouth = () => {
    const y = 144;
    switch (mood) {
      case "kesal":
        return <path d={`M86 ${y + 4} Q100 ${y - 6} 114 ${y + 4}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
      case "senyum":
        return <path d={`M82 ${y - 4} Q100 ${y + 12} 118 ${y - 4}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
      case "licik":
        return <path d={`M84 ${y} Q104 ${y + 8} 120 ${y - 8}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
      case "kaget": {
        const o = 1 + Math.sin(f * 0.5) * 0.06;
        return (
          <>
            <ellipse cx={100} cy={y + 2} rx={11 * o} ry={15 * o} fill={INK} />
            <ellipse cx={100} cy={y + 10} rx={6} ry={4} fill="#FF7C8C" />
          </>
        );
      }
      case "panik":
        return (
          <>
            <rect x={80} y={y - 8} width={40} height={20} rx={7} fill="#fff" stroke={INK} strokeWidth={4} />
            <path d={`M80 ${y + 2} L120 ${y + 2} M90 ${y - 8} L90 ${y + 12} M100 ${y - 8} L100 ${y + 12} M110 ${y - 8} L110 ${y + 12}`} stroke={INK} strokeWidth={2.4} />
          </>
        );
      case "takut": {
        const w = (k: number) => Math.sin(f * 1.3 + k) * 2;
        return <path d={`M82 ${y + w(0)} Q88 ${y - 6 + w(1)} 94 ${y + w(2)} Q100 ${y + 6 + w(3)} 106 ${y + w(4)} Q112 ${y - 6 + w(5)} 118 ${y + w(6)}`} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
      }
      case "lega":
        return <path d={`M80 ${y - 6} Q100 ${y + 18} 120 ${y - 6} Z`} fill={INK} stroke={INK} strokeWidth={3} strokeLinejoin="round" />;
      case "tawa":
        return (
          <>
            <path d={`M76 ${y - 8} Q100 ${y - 4} 124 ${y - 8} Q120 ${y + 20} 100 ${y + 20} Q80 ${y + 20} 76 ${y - 8}Z`} fill={INK} />
            <path d={`M88 ${y + 10} Q100 ${y + 4} 112 ${y + 10} Q106 ${y + 17} 100 ${y + 17} Q94 ${y + 17} 88 ${y + 10}Z`} fill="#FF7C8C" />
          </>
        );
      case "hancur":
        return <path d={`M92 ${y + 2} L108 ${y + 2}`} stroke={INK} strokeWidth={4.5} strokeLinecap="round" />;
      case "ketik":
        return <path d={`M90 ${y} Q100 ${y + 5} 110 ${y}`} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
      default:
        return <path d={`M88 ${y} Q100 ${y + 4} 112 ${y}`} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
    }
  };

  // ---------- rambut ----------
  const hairBack = () => {
    if (look.hair === "hijab") return <path d="M28 120 Q24 30 100 26 Q176 30 172 120 Q178 168 196 200 L4 200 Q22 168 28 120Z" fill={look.cloth ?? "#6A5ACD"} />;
    if (look.hair === "keriting")
      return (
        <g fill={look.hairColor}>
          {[
            [52, 70, 24],
            [74, 50, 26],
            [102, 44, 27],
            [130, 52, 25],
            [150, 74, 23],
            [44, 98, 20],
            [158, 100, 20],
            [48, 126, 16],
            [154, 128, 16],
          ].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} />
          ))}
        </g>
      );
    return null;
  };

  const hairFront = () => {
    switch (look.hair) {
      case "acak":
        return (
          <path
            d="M40 104 Q34 56 64 44 L60 30 L80 40 L84 22 L100 36 L114 22 L120 40 L140 30 L138 48 Q166 60 160 104 Q150 76 128 70 Q132 82 122 86 Q114 70 96 70 Q94 84 80 86 Q82 74 74 72 Q54 78 40 104Z"
            fill={look.hairColor}
          />
        );
      case "rapi":
        return <path d="M40 104 Q34 46 100 40 Q166 46 160 104 Q156 74 140 70 Q110 76 76 66 Q50 70 40 104Z" fill={look.hairColor} />;
      case "botak":
        return (
          <>
            <path d="M40 116 Q38 80 52 70 Q50 92 54 116Z" fill={look.hairColor} />
            <path d="M160 116 Q162 80 148 70 Q150 92 146 116Z" fill={look.hairColor} />
            <ellipse cx={86} cy={62} rx={14} ry={6} fill="#fff" opacity={0.35} transform="rotate(-18 86 62)" />
          </>
        );
      case "topi":
        return (
          <>
            <path d="M42 98 Q40 40 100 38 Q160 40 158 98 Z" fill={look.cloth ?? "#3B6FD8"} />
            <path d="M100 98 Q150 92 182 104 Q176 112 150 110 Q120 106 100 108Z" fill={look.cloth ?? "#3B6FD8"} stroke="rgba(0,0,0,0.18)" strokeWidth={3} />
            <circle cx={100} cy={40} r={6} fill="rgba(0,0,0,0.2)" />
            <path d="M44 100 L54 116 L54 100Z M156 100 L146 116 L146 100Z" fill={look.hairColor} />
          </>
        );
      case "keriting":
        return (
          <g fill={look.hairColor}>
            {[
              [64, 74, 16],
              [86, 66, 17],
              [110, 64, 17],
              [134, 72, 16],
            ].map(([x, y, r], i) => (
              <circle key={i} cx={x} cy={y} r={r} />
            ))}
          </g>
        );
      case "hijab":
        return <path d="M40 106 Q42 44 100 40 Q158 44 160 106 Q150 74 100 70 Q50 74 40 106Z" fill={look.cloth ?? "#6A5ACD"} />;
      default:
        return null;
    }
  };

  const faceRx = look.hair === "hijab" ? 54 : 58;
  const body = (
    <g transform={`translate(${jx} 0) rotate(${tilt} 100 150)`}>
      {/* badan */}
      <path d="M22 200 Q26 166 70 160 L130 160 Q174 166 178 200Z" fill={look.shirt} />
      <path d="M84 160 L100 178 L116 160" fill="none" stroke="rgba(0,0,0,0.18)" strokeWidth={4} />
      {hairBack()}
      {/* leher */}
      <rect x={86} y={146} width={28} height={20} rx={8} fill={skin} />
      {/* telinga */}
      {look.hair !== "hijab" && (
        <>
          <ellipse cx={42} cy={112} rx={10} ry={13} fill={skin} />
          <ellipse cx={158} cy={112} rx={10} ry={13} fill={skin} />
        </>
      )}
      {/* kepala */}
      <ellipse cx={100} cy={106} rx={faceRx} ry={62} fill={skin} />
      {/* pucat: biru memudar dari dahi ke pipi */}
      {pale && <ellipse cx={100} cy={100} rx={faceRx - 2} ry={56} fill={`url(#pale${look.seed})`} />}
      {hairFront()}
      {brow(78, -1)}
      {brow(122, 1)}
      {eye(78, -1)}
      {eye(122, 1)}
      {look.glasses && (
        <g fill="none" stroke={INK} strokeWidth={3.5}>
          <rect x={58} y={94} width={38} height={28} rx={10} />
          <rect x={104} y={94} width={38} height={28} rx={10} />
          <path d="M96 106 L104 106" />
        </g>
      )}
      {/* hidung */}
      <path d="M98 118 Q94 128 102 130" stroke="rgba(60,30,20,0.45)" strokeWidth={3.5} fill="none" strokeLinecap="round" />
      {look.mustache && <path d="M78 136 Q90 128 100 134 Q110 128 122 136 Q112 140 100 137 Q88 140 78 136Z" fill={look.hairColor} />}
      {mouth()}
      {(mood === "lega" || mood === "senyum" || mood === "tawa") && (
        <>
          <ellipse cx={64} cy={130} rx={10} ry={6} fill="#FF8A7A" opacity={0.45} />
          <ellipse cx={136} cy={130} rx={10} ry={6} fill="#FF8A7A" opacity={0.45} />
        </>
      )}
      {(mood === "panik" || mood === "takut") && (
        <g fill="#7CC8F8" stroke={INK} strokeWidth={2.5}>
          <path d={`M152 ${62 + ((f * 1.2) % 18)} q-9 14 0 18 q9 -4 0 -18Z`} />
          <path d={`M46 ${74 + ((f * 0.9 + 9) % 16)} q-7 11 0 14 q7 -3 0 -14Z`} />
        </g>
      )}
      {mood === "kesal" && <path d="M138 58 l8 8 m0 -8 l-8 8 M142 54 l0 16 M134 62 l16 0" stroke="#E5383B" strokeWidth={4} strokeLinecap="round" />}
      {mood === "hancur" && <path d={`M70 ${114} Q66 ${140 + (f % 20)} 70 ${160}`} stroke="#7CC8F8" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.9} />}
      {mood === "tawa" && (
        <g fill="#7CC8F8">
          <ellipse cx={56} cy={112} rx={5} ry={7} />
          <ellipse cx={144} cy={112} rx={5} ry={7} />
        </g>
      )}
    </g>
  );

  return (
    <svg viewBox="0 0 200 200" width={size} height={size} style={{ display: "block" }}>
      <defs>
        <linearGradient id={`pale${look.seed}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8FA9E6" stopOpacity={0.55} />
          <stop offset="0.6" stopColor="#8FA9E6" stopOpacity={0.15} />
          <stop offset="1" stopColor="#8FA9E6" stopOpacity={0} />
        </linearGradient>
        <clipPath id={id}>{round ? <circle cx={100} cy={100} r={100} /> : <rect x={0} y={0} width={200} height={200} rx={44} />}</clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect x={0} y={0} width={200} height={200} fill={look.bg} />
        {body}
      </g>
    </svg>
  );
};
