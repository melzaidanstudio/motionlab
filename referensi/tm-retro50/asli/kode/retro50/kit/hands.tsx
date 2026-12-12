import React from "react";
import { Bowl, FishBone, Lid } from "./props";

/**
 * Bentuk tangan. Bingkai: pergelangan di (0,0), lengan bawah mengarah ke +y.
 * `abs` = rotasi total lengan, dipakai supaya benda yang dipegang tetap tegak di dunia (rotate(-abs)).
 *
 * open  : telapak terbuka santai          fist  : kepalan
 * point : menunjuk (satu jari)            wave  : jari terbuka lebar (kaget, melambai)
 * flat  : telapak rata (di dada, menadah)  claw  : jari mencakar (mau menerkam)
 * visor : tangan di dahi (mencari)         grip  : kepalan memegang `item` (benda apa pun)
 * lid / bowl / bone : contoh grip siap pakai (tutup dandang, mangkuk, tulang ikan)
 *
 * Benda baru di tangan: pakai "grip" + Pose.nItem / fItem. Gambar benda dengan GAGANGNYA di (0,0),
 * badan benda ke +y (menggantung) atau ke -y (diangkat); kepalan digambar di atasnya, jadi jari menutupi gagang.
 */
export type Hold = "open" | "fist" | "wave" | "lid" | "bowl" | "point" | "flat" | "visor" | "bone" | "claw" | "grip";

export const Hand: React.FC<{ kind: Hold; abs: number; skin: string; skinDk: string; item?: React.ReactNode }> = ({ kind, abs, skin, skinDk, item }) => {
  switch (kind) {
    case "fist":
      return (
        <g>
          <circle cx={0} cy={16} r={17} fill={skin} />
          <ellipse cx={11} cy={8} rx={6} ry={9} fill={skinDk} />
        </g>
      );
    case "grip":
      return (
        <g>
          <g transform={`translate(0 16) rotate(${-abs})`}>{item}</g>
          <circle cx={0} cy={16} r={18} fill={skin} />
          <ellipse cx={-10} cy={10} rx={6} ry={9} fill={skinDk} />
        </g>
      );
    case "lid":
      return (
        <g>
          <g transform={`translate(0 18) rotate(${-abs})`}>
            <Lid />
          </g>
          <circle cx={0} cy={16} r={18} fill={skin} />
          <ellipse cx={-10} cy={10} rx={6} ry={9} fill={skinDk} />
        </g>
      );
    case "bowl":
      return (
        <g>
          <g transform={`translate(0 10) rotate(${-abs}) translate(0 -18)`}>
            <Bowl w={0.85} />
          </g>
          <circle cx={0} cy={14} r={14} fill={skin} />
        </g>
      );
    case "point":
      return (
        <g>
          <circle cx={0} cy={14} r={15} fill={skin} />
          <rect x={-5} y={18} width={10} height={36} rx={5} fill={skin} />
          <ellipse cx={10} cy={6} rx={5} ry={8} fill={skinDk} />
        </g>
      );
    case "wave":
      return (
        <g>
          {[-34, -12, 10, 32].map((a) => (
            <g key={a} transform={`translate(0 22) rotate(${a})`}>
              <rect x={-5} y={0} width={10} height={34} rx={5} fill={skin} />
            </g>
          ))}
          <ellipse cx={0} cy={20} rx={18} ry={17} fill={skin} />
          <ellipse cx={-18} cy={12} rx={6} ry={12} fill={skin} transform="rotate(30 -18 12)" />
        </g>
      );
    case "visor":
      return (
        <g>
          <circle cx={0} cy={6} r={12} fill={skin} />
          <g transform={`translate(0 6) rotate(${-abs})`}>
            <path d="M -6 -10 Q 30 -16 66 -6 Q 70 4 62 8 Q 30 6 -6 10 Z" fill={skin} />
            <path d="M 4 -12 Q 18 -24 30 -12" stroke={skinDk} strokeWidth={8} fill="none" strokeLinecap="round" />
          </g>
        </g>
      );
    case "bone":
      return (
        <g>
          <ellipse cx={0} cy={28} rx={13} ry={32} fill={skin} />
          <g transform={`translate(0 34) rotate(${-abs})`}>
            <FishBone />
          </g>
          <ellipse cx={-12} cy={16} rx={5} ry={12} fill={skinDk} transform="rotate(25 -12 16)" />
        </g>
      );
    case "claw":
      return (
        <g>
          {[-30, -6, 18].map((a) => (
            <g key={a} transform={`translate(0 18) rotate(${a})`}>
              <path d="M -5 0 L -5 26 Q 0 38 10 32" stroke={skin} strokeWidth={10} fill="none" strokeLinecap="round" />
            </g>
          ))}
          <ellipse cx={0} cy={16} rx={16} ry={15} fill={skin} />
        </g>
      );
    case "flat":
      return (
        <g>
          <ellipse cx={0} cy={28} rx={13} ry={32} fill={skin} />
          <ellipse cx={-12} cy={16} rx={5} ry={12} fill={skinDk} transform="rotate(25 -12 16)" />
        </g>
      );
    default:
      return (
        <g>
          <ellipse cx={0} cy={24} rx={15} ry={24} fill={skin} />
          <ellipse cx={13} cy={12} rx={6} ry={12} fill={skinDk} transform="rotate(-25 13 12)" />
        </g>
      );
  }
};
