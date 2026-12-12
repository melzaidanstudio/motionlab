import React from "react";
import { C } from "./tokens";
import { LandmarkIcon } from "./mapdata";

/** Ikon landmark sederhana, digambar di kotak -16..16, warna putih di atas lencana berwarna. */
export const LANDMARK_COLOR: Record<LandmarkIcon, string> = {
  sekolah: "#E9884B",
  pasar: "#D96A8C",
  masjid: "#3E9C7E",
  klinik: "#4C8FD6",
  halte: "#8A6BD1",
  taman: "#5EA352",
};

export const LandmarkGlyph: React.FC<{ icon: LandmarkIcon }> = ({ icon }) => {
  const s = { fill: "none", stroke: C.white, strokeWidth: 3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (icon) {
    case "sekolah":
      return (
        <g {...s}>
          <path d="M-12 12 V-2 L0 -10 L12 -2 V12 Z" />
          <path d="M-4 12 V4 H4 V12" />
          <path d="M0 -10 V-16 L7 -14 L0 -12" fill={C.white} />
        </g>
      );
    case "pasar":
      return (
        <g {...s}>
          <path d="M-13 -4 L-10 -12 H10 L13 -4 Z" fill={C.white} />
          <path d="M-11 -4 V12 H11 V-4" />
          <path d="M-4 12 V3 H4 V12" />
        </g>
      );
    case "masjid":
      return (
        <g {...s}>
          <path d="M-9 12 V2 A9 9 0 0 1 9 2 V12 Z" />
          <path d="M0 -7 V-12" />
          <path d="M-14 12 V-4 M14 12 V-4" />
        </g>
      );
    case "klinik":
      return (
        <g {...s} strokeWidth={4.5}>
          <path d="M0 -10 V10 M-10 0 H10" />
        </g>
      );
    case "halte":
      return (
        <g {...s}>
          <rect x={-10} y={-12} width={20} height={18} rx={4} />
          <path d="M-10 -2 H10" />
          <circle cx={-5} cy={10} r={2} fill={C.white} />
          <circle cx={5} cy={10} r={2} fill={C.white} />
        </g>
      );
    case "taman":
    default:
      return (
        <g {...s}>
          <circle cx={0} cy={-4} r={8} fill={C.white} />
          <path d="M0 4 V13" />
        </g>
      );
  }
};

/** Cangkir kopi (lambang Kedai Teduh di pin dan kotak antar). Kotak -16..16. */
export const CupGlyph: React.FC<{ color?: string; steam?: number }> = ({ color = C.white, steam = 0 }) => (
  <g>
    <path d="M-11 -3 H9 V5 A9 9 0 0 1 0 14 H-2 A9 9 0 0 1 -11 5 Z" fill={color} />
    <path d="M9 0 H11 A4 4 0 0 1 11 8 H8" fill="none" stroke={color} strokeWidth={3} />
    {[-5, 2].map((x, i) => (
      <path
        key={x}
        d={`M${x} -7 q 3 -4 0 -8 q -3 -4 0 -8`}
        fill="none"
        stroke={color}
        strokeWidth={2.6}
        strokeLinecap="round"
        opacity={0.55 + 0.45 * Math.sin(steam * 0.25 + i * 2)}
        transform={`translate(0 ${Math.sin(steam * 0.18 + i) * 1.5})`}
      />
    ))}
  </g>
);

/** Rumah (tujuan antar). */
export const HouseGlyph: React.FC<{ color?: string }> = ({ color = C.white }) => (
  <g>
    <path d="M-13 0 L0 -12 L13 0" fill="none" stroke={color} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M-9 -2 V12 H9 V-2" fill={color} />
    <rect x={-3} y={4} width={6} height={8} fill={C.house} />
  </g>
);
