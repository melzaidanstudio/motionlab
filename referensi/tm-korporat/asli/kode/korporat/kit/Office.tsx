import React from "react";
import { BRAND, C } from "./tokens";
import { prog } from "./motion";
import { Person, TeamPortrait } from "./TeamPortrait";
import { LogoShape } from "./Brand";

/**
 * Ilustrasi ruang kerja (viewBox 936x560): jendela kota, papan ide, lampu gantung, meja panjang.
 * Dua tokoh selalu beraksi: satu mengetik di laptop, satu menunjuk papan sambil bicara,
 * catatan tempel baru menempel di papan. Kaki tersembunyi di balik meja (potongan jelas).
 */
export const Office: React.FC<{ f: number; at: number; typist: Person; presenter: Person; width?: number }> = ({ f, at, typist, presenter, width = 936 }) => {
  const s = width / 936;
  const note = prog(f, at + 18, at + 34);
  const steam = (i: number) => ((f * 0.8 + i * 14) % 40) / 40;
  return (
    <div style={{ width, height: 490 * s, position: "relative", overflow: "hidden", borderRadius: 14 }}>
      <svg width={width} height={560 * s} viewBox="0 0 936 560" style={{ position: "absolute", inset: 0 }}>
        <rect width={936} height={560} fill="#E6EAE7" />
        {/* lantai kayu tipis di bawah meja */}
        <rect y={520} width={936} height={40} fill="#D3D8D4" />
        {/* jendela kota */}
        <g>
          <rect x={36} y={44} width={392} height={300} rx={8} fill="#CFE3DB" />
          <circle cx={340} cy={110} r={34} fill="#F7F3E4" opacity={0.9} />
          {[
            [50, 190, 60, 160], [116, 150, 46, 200], [168, 210, 70, 140], [244, 120, 52, 230], [302, 180, 64, 170], [372, 230, 50, 120],
          ].map(([x, y, w, h], i) => (
            <g key={i}>
              <rect x={x} y={y} width={w} height={h} fill={i % 2 ? "#9EC4B6" : "#B7D3C8"} />
              {Array.from({ length: Math.floor(h / 28) }).map((_, j) => (
                <rect key={j} x={x + 10} y={y + 12 + j * 28} width={w - 20} height={8} fill="#E3EFEA" opacity={0.7} />
              ))}
            </g>
          ))}
          <rect x={36} y={44} width={392} height={300} rx={8} fill="none" stroke="#FFFFFF" strokeWidth={12} />
          <line x1={232} y1={44} x2={232} y2={344} stroke="#FFFFFF" strokeWidth={10} />
        </g>
        {/* lampu gantung */}
        {[520, 700].map((x, i) => (
          <g key={x} transform={`rotate(${Math.sin(f * 0.05 + i) * 1.5} ${x} 0)`}>
            <line x1={x} y1={0} x2={x} y2={60} stroke={C.ink2} strokeWidth={3} />
            <path d={`M${x - 34} 92 Q${x} 48 ${x + 34} 92 Z`} fill={i ? BRAND.color : C.ink} />
            <ellipse cx={x} cy={93} rx={12} ry={5} fill="#FFF6D8" />
          </g>
        ))}
        {/* papan ide */}
        <g>
          <rect x={740} y={110} width={170} height={230} rx={8} fill="#FFFFFF" />
          <rect x={740} y={110} width={170} height={230} rx={8} fill="none" stroke="#C7CDC9" strokeWidth={3} />
          {[
            [758, 128, "#F6D77A", -3], [826, 132, BRAND.soft, 2], [760, 200, "#F2B8A6", 2],
          ].map(([x, y, c, r], i) => (
            <rect key={i} x={x as number} y={y as number} width={62} height={56} fill={c as string} transform={`rotate(${r} ${(x as number) + 31} ${(y as number) + 28})`} />
          ))}
          <path d="M770 300 L800 278 L830 290 L880 250" fill="none" stroke={BRAND.color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(f, at + 6, at + 30)} />
          {/* catatan baru menempel */}
          <rect
            x={828}
            y={202}
            width={62}
            height={56}
            fill={BRAND.color}
            opacity={note}
            transform={`translate(${(1 - note) * -60} ${(1 - note) * 30}) rotate(${(1 - note) * -25 - 2} 859 230)`}
          />
        </g>
        {/* tanaman */}
        <g transform={`rotate(${Math.sin(f * 0.07) * 1.2} 880 520)`}>
          {[-40, -18, 6, 28, 46].map((a, i) => (
            <ellipse key={i} cx={880} cy={400} rx={14} ry={62} fill={i % 2 ? "#3F8C6E" : "#2F7559"} transform={`rotate(${a} 880 470)`} />
          ))}
        </g>
        <path d="M846 470 L914 470 L906 524 L854 524 Z" fill="#C9A98A" />
      </svg>

      {/* penyaji: berdiri di balik meja, menunjuk papan */}
      <div style={{ position: "absolute", left: 470 * s, top: 150 * s }}>
        <TeamPortrait p={presenter} f={f} size={250 * s} expr="talk" arms="point" look={0.9} tilt={-3} armIn={prog(f, at + 4, at + 18)} />
      </div>
      {/* pengetik: duduk di balik laptop */}
      <div style={{ position: "absolute", left: 108 * s, top: 150 * s }}>
        <TeamPortrait p={typist} f={f} size={260 * s} expr={f % 90 < 50 ? "focus" : "smile"} arms="type" look={f % 90 < 50 ? 0.2 : 0.9} />
      </div>

      <svg width={width} height={560 * s} viewBox="0 0 936 560" style={{ position: "absolute", inset: 0 }}>
        {/* laptop dilihat dari belakang */}
        <path d="M152 356 L324 356 L332 446 L144 446 Z" fill="#C5CCC8" />
        <path d="M152 356 L324 356 L326 370 L150 370 Z" fill="#D9DEDB" />
        {/* meja */}
        <rect x={0} y={440} width={936} height={22} fill="#FFFFFF" />
        <rect x={0} y={462} width={936} height={60} fill="#EDEFEC" />
        <rect x={40} y={462} width={10} height={60} fill="#D6DAD7" />
        <rect x={886} y={462} width={10} height={60} fill="#D6DAD7" />
        {/* cangkir dan uap */}
        <rect x={392} y={398} width={40} height={44} rx={6} fill={BRAND.deep} />
        <path d="M432 408 Q450 412 432 430" fill="none" stroke={BRAND.deep} strokeWidth={6} />
        {[0, 1].map((i) => (
          <path key={i} d={`M${404 + i * 14} ${390 - steam(i) * 50} q6 -10 0 -20`} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={1 - steam(i)} />
        ))}
        {/* buku sketsa */}
        <rect x={560} y={424} width={150} height={18} rx={3} fill={C.ink} transform="rotate(-2 635 433)" />
      </svg>
      <div style={{ position: "absolute", left: 220 * s, top: 388 * s, opacity: 0.9 }}>
        <LogoShape size={36 * s} light />
      </div>
    </div>
  );
};
