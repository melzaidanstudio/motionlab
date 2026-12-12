import React, { useId } from "react";
import { blink } from "./motion";

/**
 * Potret tim semi-flat dengan bayangan lembut, digambar dengan SVG (viewBox 300x340, sebatas dada).
 * Satu tangan saja yang bisa terangkat (kanan layar); tangan lain tersembunyi oleh badan/potongan.
 */
export type Person = {
  skin: string;
  skinShade: string;
  hair: string;
  hairStyle: "short" | "bun" | "curly" | "long" | "hijab" | "crop" | "wavy";
  /** warna kerudung (hairStyle hijab) */
  scarf?: string;
  shirt: string;
  shirtShade: string;
  collar: "tee" | "shirt" | "blazer" | "turtle";
  /** warna dalaman blazer */
  inner?: string;
  glasses?: boolean;
  beard?: boolean;
  seed: number;
};

export type Expr = "smile" | "talk" | "grin" | "focus" | "wow";
export type Arms = "none" | "wave" | "point" | "type" | "raise";

type Props = {
  p: Person;
  f: number;
  size?: number;
  expr?: Expr;
  arms?: Arms;
  /** arah pandang -1 (kiri) .. 1 (kanan) */
  look?: number;
  /** derajat miring kepala */
  tilt?: number;
  /** 0..1 angguk kecil */
  nod?: number;
  /** 0..1 seberapa jauh tangan sudah naik (untuk masuk-keluar gerak) */
  armIn?: number;
};

const Hand: React.FC<{ skin: string; shade: string; pointing?: boolean }> = ({ skin, shade, pointing }) =>
  pointing ? (
    <g>
      {/* kepalan + telunjuk lurus ke kanan */}
      <rect x={-6} y={-20} width={40} height={38} rx={15} fill={skin} />
      <rect x={24} y={-19} width={44} height={13} rx={6.5} fill={skin} />
      <path d="M2 6 Q16 14 30 8" stroke={shade} strokeWidth={3} fill="none" strokeLinecap="round" />
      <rect x={4} y={-28} width={20} height={14} rx={7} fill={skin} />
    </g>
  ) : (
    <g>
      {/* telapak terbuka menghadap kamera: 4 jari + jempol */}
      <rect x={-19} y={-30} width={38} height={40} rx={13} fill={skin} />
      {[-15, -5.5, 4, 13].map((x, i) => (
        <rect key={i} x={x - 4.5} y={-62 + Math.abs(i - 1.5) * 5} width={9.5} height={40} rx={4.75} fill={skin} />
      ))}
      <rect x={-34} y={-24} width={12} height={30} rx={6} fill={skin} transform="rotate(-38 -28 -9)" />
      <path d="M-11 -2 Q0 4 11 -2" stroke={shade} strokeWidth={2.6} fill="none" strokeLinecap="round" />
    </g>
  );

export const TeamPortrait: React.FC<Props> = ({ p, f, size = 300, expr = "smile", arms = "none", look = 0, tilt = 0, nod = 0, armIn = 1 }) => {
  const raw = useId();
  const id = "tp" + raw.replace(/[^a-zA-Z0-9]/g, "");
  const b = blink(f, p.seed);
  const breath = Math.sin((f + p.seed * 11) * 0.09);
  const headTilt = tilt + Math.sin((f + p.seed * 7) * 0.05) * 1.6 + (expr === "talk" ? Math.sin(f * 0.31) * 1.4 : 0);
  const nodY = nod * Math.max(0, Math.sin(f * 0.32)) * 7;
  const lx = look * 3.6;
  const talkOpen = expr === "talk" ? 0.35 + 0.65 * Math.abs(Math.sin(f * 0.55 + p.seed)) : 0;
  const typeBob = arms === "type" ? Math.sin(f * 0.9 + p.seed) * 1.8 : 0;

  const browLift = expr === "wow" ? -7 : expr === "talk" ? -2 - talkOpen * 2 : expr === "focus" ? 2 : 0;

  // ----- mulut -----
  const mouth = (() => {
    if (expr === "grin")
      return (
        <g>
          <path d="M131 158 Q150 182 169 158 Z" fill="#5A2A27" />
          <path d="M134 159.5 L166 159.5 Q164 166 150 166 Q137 166 134 159.5 Z" fill="#FFFFFF" />
        </g>
      );
    if (expr === "talk")
      return <ellipse cx={150} cy={163} rx={9 + talkOpen * 2} ry={3 + talkOpen * 7} fill="#5A2A27" />;
    if (expr === "wow") return <ellipse cx={150} cy={165} rx={7} ry={9} fill="#5A2A27" />;
    if (expr === "focus") return <path d="M140 162 Q150 165 160 162" stroke="#5A2A27" strokeWidth={4} fill="none" strokeLinecap="round" />;
    return <path d="M135 157 Q150 172 165 157" stroke="#5A2A27" strokeWidth={4.5} fill="none" strokeLinecap="round" />;
  })();

  // ----- rambut belakang (di belakang kepala) -----
  const hairBack = (() => {
    switch (p.hairStyle) {
      case "long":
        return <path d="M84 120 Q80 60 150 52 Q220 60 216 120 L224 250 Q150 270 76 250 Z" fill={p.hair} />;
      case "wavy":
        return <path d="M86 118 Q84 58 150 52 Q216 58 214 118 Q232 160 212 200 Q190 214 150 212 Q110 214 88 200 Q68 160 86 118 Z" fill={p.hair} />;
      case "bun":
        return <circle cx={150} cy={52} r={30} fill={p.hair} />;
      case "curly":
        return (
          <g fill={p.hair}>
            {[
              [96, 96, 30], [120, 68, 32], [150, 58, 34], [180, 68, 32], [204, 96, 30], [92, 130, 24], [208, 130, 24],
            ].map(([x, y, r], i) => (
              <circle key={i} cx={x} cy={y} r={r} />
            ))}
          </g>
        );
      case "hijab":
        return <path d="M78 140 Q76 54 150 50 Q224 54 222 140 L236 262 Q150 292 64 262 Z" fill={p.scarf ?? p.hair} />;
      default:
        return null;
    }
  })();

  // ----- rambut depan (poni / atas) -----
  const hairFront = (() => {
    switch (p.hairStyle) {
      case "short":
        return <path d="M92 124 Q88 66 150 62 Q214 64 210 122 Q200 98 176 92 Q150 104 112 96 Q98 104 92 124 Z" fill={p.hair} />;
      case "crop":
        return <path d="M95 112 Q96 70 150 66 Q206 70 206 112 Q190 90 150 88 Q112 90 95 112 Z" fill={p.hair} />;
      case "bun":
        return <path d="M93 122 Q90 70 150 66 Q210 70 207 122 Q196 92 150 88 Q106 92 93 122 Z" fill={p.hair} />;
      case "long":
        return <path d="M92 132 Q92 66 150 64 Q208 66 208 132 Q196 96 158 90 Q130 112 92 132 Z" fill={p.hair} />;
      case "wavy":
        return <path d="M92 126 Q92 64 150 62 Q210 64 208 126 Q190 92 150 96 Q118 92 92 126 Z" fill={p.hair} />;
      case "curly":
        return (
          <g fill={p.hair}>
            {[[112, 86, 20], [134, 78, 20], [158, 78, 20], [182, 86, 20], [200, 104, 16], [100, 104, 16]].map(([x, y, r], i) => (
              <circle key={i} cx={x} cy={y} r={r} />
            ))}
          </g>
        );
      case "hijab":
        // tepi depan kerudung membingkai wajah
        return <path d="M86 152 Q82 54 150 52 Q218 54 214 152 Q206 98 150 94 Q94 98 86 152 Z" fill={p.scarf ?? p.hair} />;
      default:
        return null;
    }
  })();

  const isHijab = p.hairStyle === "hijab";

  // ----- tangan -----
  const armLayer = (() => {
    if (arms === "wave" || arms === "raise") {
      const swing = arms === "wave" ? 6 + Math.sin(f * 0.42 + p.seed) * 11 : Math.sin(f * 0.12) * 3;
      // lengan dari bahu kanan, siku di bawah, lengan bawah tegak ke atas
      const up = armIn;
      const elbowX = 262;
      const elbowY = 300 - up * 18;
      const wristLen = 70 + up * 50;
      return (
        <g>
          <g transform={`rotate(${(1 - up) * 70} ${elbowX} ${elbowY + 40})`}>
            <g transform={`rotate(${swing} ${elbowX} ${elbowY})`}>
              <rect x={elbowX - 22} y={elbowY - wristLen} width={44} height={wristLen + 140} rx={22} fill={p.shirt} stroke={p.shirtShade} strokeWidth={3} />
              <rect x={elbowX - 22} y={elbowY - wristLen} width={44} height={14} rx={7} fill={p.shirtShade} opacity={0.6} />
              <g transform={`translate(${elbowX} ${elbowY - wristLen - 4})`}>
                <Hand skin={p.skin} shade={p.skinShade} />
              </g>
            </g>
          </g>
        </g>
      );
    }
    if (arms === "point") {
      const reach = armIn;
      const bob = Math.sin(f * 0.2) * 3;
      return (
        <g transform={`rotate(${-8 - (1 - reach) * 40 + bob} 236 262)`}>
          <rect x={222} y={244} width={70 + reach * 40} height={40} rx={20} fill={p.shirt} />
          <g transform={`translate(${292 + reach * 40} 264)`}>
            <Hand skin={p.skin} shade={p.skinShade} pointing />
          </g>
        </g>
      );
    }
    return null;
  })();

  return (
    <svg width={size} height={(size * 340) / 300} viewBox="0 0 300 340" overflow="visible" style={{ display: "block", overflow: "visible" }}>
      <defs>
        <clipPath id={`${id}h`}>
          <ellipse cx={150} cy={132} rx={56} ry={67} />
        </clipPath>
        <clipPath id={`${id}t`}>
          <path d="M28 345 C30 268 76 232 150 230 C224 232 270 268 272 345 Z" />
        </clipPath>
        <radialGradient id={`${id}g`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.22} />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
        </radialGradient>
      </defs>
      <g transform={`translate(${typeBob} ${breath * 1.2})`}>
        {/* badan */}
        <g clipPath={`url(#${id}t)`}>
          <rect x={0} y={220} width={300} height={130} fill={p.shirt} />
          {/* bayangan lembut sisi kanan badan */}
          <path d="M200 236 C246 250 272 280 272 345 L210 345 Z" fill={p.shirtShade} opacity={0.55} />
          {p.collar === "blazer" && (
            <g>
              <path d="M124 232 L150 300 L176 232 Z" fill={p.inner ?? "#FFFFFF"} />
              <path d="M118 232 L150 312 L134 345 L100 345 L106 262 Z" fill={p.shirtShade} opacity={0.9} />
              <path d="M182 232 L150 312 L166 345 L200 345 L194 262 Z" fill={p.shirtShade} opacity={0.9} />
            </g>
          )}
          {p.collar === "shirt" && (
            <g>
              <path d="M126 230 L150 258 L134 272 L116 240 Z" fill="#FFFFFF" opacity={0.92} />
              <path d="M174 230 L150 258 L166 272 L184 240 Z" fill="#FFFFFF" opacity={0.92} />
              <line x1={150} y1={258} x2={150} y2={345} stroke={p.shirtShade} strokeWidth={3} />
              <circle cx={150} cy={290} r={3.5} fill={p.shirtShade} />
              <circle cx={150} cy={318} r={3.5} fill={p.shirtShade} />
            </g>
          )}
          {p.collar === "tee" && <path d="M124 230 Q150 256 176 230" fill="none" stroke={p.shirtShade} strokeWidth={7} />}
          {p.collar === "turtle" && <rect x={122} y={214} width={56} height={34} rx={14} fill={p.shirtShade} />}
        </g>
        {armLayer && arms === "point" ? armLayer : null}

        {/* leher + kepala, miring di pangkal leher */}
        <g transform={`translate(0 ${nodY}) rotate(${headTilt} 150 200)`}>
          {hairBack}
          {!isHijab && <rect x={130} y={168} width={40} height={(p.collar === "turtle" ? 54 : 70)} rx={14} fill={p.skinShade} />}
          {!isHijab && (
            <g>
              <ellipse cx={94} cy={136} rx={11} ry={15} fill={p.skin} />
              <ellipse cx={206} cy={136} rx={11} ry={15} fill={p.skinShade} />
            </g>
          )}
          <ellipse cx={150} cy={132} rx={56} ry={67} fill={p.skin} />
          {/* bayangan lembut: sisi kanan + bawah dagu */}
          <g clipPath={`url(#${id}h)`}>
            <ellipse cx={196} cy={150} rx={40} ry={80} fill={p.skinShade} opacity={0.45} />
            <ellipse cx={150} cy={132} rx={56} ry={67} fill={`url(#${id}g)`} />
          </g>
          {hairFront}
          {p.beard && <path d="M106 150 Q108 204 150 206 Q192 204 194 150 Q186 182 150 184 Q114 182 106 150 Z" fill={p.hair} opacity={0.95} />}

          {/* alis */}
          <g transform={`translate(0 ${browLift})`}>
            <path d="M118 112 Q129 106 140 111" stroke={p.hairStyle === "hijab" ? "#2B1D17" : p.hair} strokeWidth={5} fill="none" strokeLinecap="round" />
            <path d="M160 111 Q171 106 182 112" stroke={p.hairStyle === "hijab" ? "#2B1D17" : p.hair} strokeWidth={5} fill="none" strokeLinecap="round" />
          </g>
          {/* mata */}
          {[129, 171].map((x) => (
            <g key={x} transform={`translate(${x + lx} 132) scale(1 ${1 - b * 0.9}) ${expr === "grin" ? "translate(0 1)" : ""}`}>
              <ellipse cx={0} cy={0} rx={6} ry={expr === "wow" ? 8.5 : 7.2} fill="#1C1513" />
              <circle cx={2} cy={-2.6} r={1.9} fill="#FFFFFF" />
            </g>
          ))}
          {expr === "grin" && (
            <g stroke={p.skinShade} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.8}>
              <path d={`M${119 + lx} 141 Q129 145 139 141`} />
              <path d={`M${161 + lx} 141 Q171 145 181 141`} />
            </g>
          )}
          {/* kacamata */}
          {p.glasses && (
            <g fill="none" stroke="#1E2328" strokeWidth={4}>
              <rect x={111} y={119} width={36} height={27} rx={9} />
              <rect x={153} y={119} width={36} height={27} rx={9} />
              <line x1={147} y1={128} x2={153} y2={128} />
            </g>
          )}
          {/* hidung */}
          <path d="M150 136 Q146 150 151 153" stroke={p.skinShade} strokeWidth={3.5} fill="none" strokeLinecap="round" />
          {/* pipi */}
          <circle cx={118} cy={154} r={10} fill="#E26D5A" opacity={0.16} />
          <circle cx={182} cy={154} r={10} fill="#E26D5A" opacity={0.16} />
          {mouth}
        </g>
        {armLayer && arms !== "point" ? armLayer : null}
      </g>
    </svg>
  );
};

/** Tim contoh beragam; ganti/duplikat untuk perusahaan lain. */
export const TEAM: Record<string, Person> = {
  rani: { skin: "#C98B62", skinShade: "#A86E49", hair: "#2A1B15", hairStyle: "hijab", scarf: "#0B6B55", shirt: "#E8ECEA", shirtShade: "#C3CBC7", collar: "blazer", inner: "#0B6B55", seed: 2 },
  bima: { skin: "#8C5A3C", skinShade: "#6E4329", hair: "#17110E", hairStyle: "short", shirt: "#20262C", shirtShade: "#0F1317", collar: "tee", beard: true, seed: 5 },
  sekar: { skin: "#F0CBA9", skinShade: "#D6A985", hair: "#3B261A", hairStyle: "long", shirt: "#FFFFFF", shirtShade: "#D9DEDB", collar: "shirt", glasses: true, seed: 9 },
  dodi: { skin: "#D9A47A", skinShade: "#BA855C", hair: "#25201D", hairStyle: "crop", shirt: "#9FB7AE", shirtShade: "#7E978E", collar: "turtle", glasses: true, seed: 13 },
  ayu: { skin: "#B37A54", skinShade: "#93603D", hair: "#1D1612", hairStyle: "curly", shirt: "#0B6B55", shirtShade: "#06483A", collar: "tee", seed: 17 },
  yoga: { skin: "#E8B892", skinShade: "#C99872", hair: "#4A3527", hairStyle: "wavy", shirt: "#CDD6D2", shirtShade: "#AAB6B1", collar: "shirt", seed: 21 },
};
