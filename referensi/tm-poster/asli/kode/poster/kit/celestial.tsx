/**
 * Elemen langit pahlawan (hero): Moon, Sun, Earth. Satuan: cx, cy, r dalam px layar 1080x1920.
 * Pola elemen baru: translate(cx cy) scale(r/100), gambar di lingkaran r=100, sinar dewa + halo di belakang.
 */
import React from "react";
import { hash } from "./palette";

export const Moon: React.FC<{ f: number; cx: number; cy: number; r: number; bright: number }> = ({ f, cx, cy, r, bright }) => {
  const s = r / 100;
  const craters = [
    [22, 40, 4], [48, -12, 3], [-12, 55, 3.5], [10, -55, 2.5], [-60, 15, 3], [62, 30, 2.5], [35, 5, 2],
  ];
  return (
    <g transform={`translate(${cx} ${cy}) scale(${s})`}>
      {/* god rays */}
      <g opacity={0.35 + 0.35 * bright} style={{ mixBlendMode: "screen" }} filter="url(#b6)">
        {Array.from({ length: 18 }, (_, i) => {
          const a = (i / 18) * Math.PI * 2 + f * 0.0016 + hash(i) * 0.2;
          const wd = 0.03 + hash(i * 4.4) * 0.05;
          const L = 900;
          return (
            <polygon
              key={i}
              points={`0,0 ${Math.cos(a - wd) * L},${Math.sin(a - wd) * L} ${Math.cos(a + wd) * L},${Math.sin(a + wd) * L}`}
              fill="url(#rayFade)"
              opacity={0.25 + hash(i * 3.7) * 0.4}
            />
          );
        })}
      </g>
      <circle r={240} fill="url(#moonHalo)" opacity={0.6 + 0.3 * bright} />
      <g clipPath="url(#moonClip)">
        <circle r={100} fill="url(#moonDisk)" />
        {/* maria: irregular soft patches */}
        <g fill="#C3A0AE" filter="url(#b1)" opacity={0.55}>
          <path d="M-52,-30 C-44,-48 -18,-50 -6,-38 C6,-28 -4,-14 -18,-10 C-30,-4 -40,4 -50,-6 C-58,-14 -56,-22 -52,-30Z" />
          <path d="M2,-44 C14,-52 32,-46 34,-34 C36,-24 22,-20 12,-24 C2,-28 -4,-38 2,-44Z" />
          <path d="M10,-6 C22,-16 44,-12 48,4 C52,18 40,30 26,26 C14,22 4,8 10,-6Z" />
          <path d="M-30,14 C-20,8 -6,14 -4,26 C-2,38 -16,44 -28,38 C-38,32 -38,20 -30,14Z" />
          <path d="M-74,-2 C-68,-14 -58,-10 -58,2 C-58,18 -66,30 -74,22 C-80,14 -78,6 -74,-2Z" />
        </g>
        <g fill="#AF8C9C" filter="url(#b1)" opacity={0.3}>
          <ellipse cx={-30} cy={-28} rx={12} ry={8} />
          <ellipse cx={30} cy={6} rx={10} ry={8} />
          <ellipse cx={-20} cy={26} rx={6} ry={5} />
        </g>
        <rect x={-100} y={-100} width={200} height={200} filter="url(#moonTex)" opacity={0.5} />
        {craters.map(([x, y, cr], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={cr} fill="none" stroke="#B898A6" strokeWidth={cr * 0.3} opacity={0.18} />
            <circle cx={x - cr * 0.15} cy={y - cr * 0.15} r={cr * 0.75} fill="none" stroke="#FFFFFF" strokeWidth={cr * 0.18} opacity={0.15} />
          </g>
        ))}
        {/* limb darkening + atmospheric warm tint near the horizon */}
        <circle r={100} fill="none" stroke="#C99AAE" strokeWidth={14} opacity={0.35} filter="url(#b6)" />
        <rect x={-100} y={-100} width={200} height={200} fill="url(#moonTint)" />
      </g>
    </g>
  );
};

/** Sinar dewa (god rays) memancar dari (0,0) dalam satuan elemen (r=100). Dipakai Sun; Moon punya sendiri. */
export const GodRays: React.FC<{ f: number; o: number; n?: number; L?: number; color?: string; spin?: number }> = ({ f, o, n = 18, L = 900, spin = 0.0016 }) => (
  <g opacity={o} style={{ mixBlendMode: "screen" }} filter="url(#b6)">
    {Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + f * spin + hash(i) * 0.2;
      const wd = 0.03 + hash(i * 4.4) * 0.05;
      return (
        <polygon
          key={i}
          points={`0,0 ${Math.cos(a - wd) * L},${Math.sin(a - wd) * L} ${Math.cos(a + wd) * L},${Math.sin(a + wd) * L}`}
          fill="url(#rayFade)"
          opacity={0.25 + hash(i * 3.7) * 0.4}
        />
      );
    })}
  </g>
);

/**
 * Matahari (terbit/terbenam). Pakai seperti Moon. `bright` 0..1 menguatkan sinar.
 * Taruh siluet (candi, gunung, kota) DI DEPANNYA supaya bentuk terbaca sebagai siluet bertepi cahaya.
 */
export const Sun: React.FC<{ f: number; cx: number; cy: number; r: number; bright: number }> = ({ f, cx, cy, r, bright }) => {
  const s = r / 100;
  const pulse = 1 + 0.02 * Math.sin(f * 0.09);
  return (
    <g transform={`translate(${cx} ${cy}) scale(${s})`}>
      <GodRays f={f} o={0.45 + 0.45 * bright} n={22} L={1000} spin={0.0022} />
      <circle r={300 * pulse} fill="url(#sunHalo)" opacity={0.7 + 0.3 * bright} />
      <circle r={100} fill="url(#sunDisk)" />
      <circle r={100} fill="none" stroke="#FFF8E0" strokeWidth={10} opacity={0.6} filter="url(#b6)" />
    </g>
  );
};

/** Bumi (diagram): samudra biru, benua hijau bergeser, sisi malam. id unik lewat `uid` bila dipakai dua kali. */
export const Earth: React.FC<{ f: number; cx: number; cy: number; r: number; uid?: string }> = ({ f, cx: ex, cy: ey, r: er, uid = "e" }) => (
  <g>
    <defs>
      <radialGradient id={`earth${uid}`} cx="0.38" cy="0.35" r="0.75">
        <stop offset="0" stopColor="#9FD0FF" />
        <stop offset="0.45" stopColor="#3D72C8" />
        <stop offset="1" stopColor="#1A2558" />
      </radialGradient>
      <radialGradient id={`atmo${uid}`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0.82" stopColor="#8CC8FF" stopOpacity="0" />
        <stop offset="0.9" stopColor="#8CC8FF" stopOpacity="0.55" />
        <stop offset="1" stopColor="#8CC8FF" stopOpacity="0" />
      </radialGradient>
      <clipPath id={`earthClip${uid}`}>
        <circle cx={ex} cy={ey} r={er} />
      </clipPath>
    </defs>
    <circle cx={ex} cy={ey} r={er * 1.25} fill={`url(#atmo${uid})`} />
    <circle cx={ex} cy={ey} r={er} fill={`url(#earth${uid})`} />
    <g clipPath={`url(#earthClip${uid})`} fill="#5FA86A" opacity={0.85}>
      <path d={`M${ex - 90},${ey - 70} q40,-30 80,-10 q30,20 10,50 q-30,30 -60,10 q-40,-20 -30,-50z`} transform={`translate(${(f * 0.4) % 60} 0)`} />
      <path d={`M${ex + 10},${ey + 20} q50,-10 70,30 q10,40 -30,50 q-40,0 -50,-30 q-10,-30 10,-50z`} transform={`translate(${(f * 0.4) % 60} 0)`} />
    </g>
    <circle cx={ex + er * 0.35} cy={ey} r={er} fill="#0A0418" opacity={0.35} clipPath={`url(#earthClip${uid})`} />
  </g>
);
