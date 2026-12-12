import React from "react";
import { C } from "./palette";

/**
 * Latar dan isi lukisan. Isi lukisan (Landscape, FishPanel) digambar di dalam kotak bingkai dan di-clip.
 */

/** Jalan senja satu titik hilang (cakrawala y 520). dash = posisi marka (animasikan (f*26)%260 untuk melaju; tetap untuk macet). */
export const Road: React.FC<{ dash?: number }> = ({ dash = 90 }) => (
  <g>
    <rect x={-2000} y={-1600} width={5080} height={2120} fill="url(#sky)" />
    <circle cx={760} cy={430} r={120} fill="#FFE07A" opacity={0.9} />
    <path d="M-2000 520 Q-600 360 200 470 Q700 380 1400 480 Q2200 400 3080 520 Z" fill="#3D2B5A" />
    <path d="M-2000 520 L3080 520 L3080 4200 L-2000 4200 Z" fill="#2F5A3A" />
    {Array.from({ length: 16 }).map((_, i) => <path key={i} d={`M-2000 ${560 + i * i * 14} L3080 ${560 + i * i * 14}`} stroke="#3E7048" strokeWidth={6 + i} />)}
    <path d="M540 520 L-2200 4200 L3280 4200 Z" fill="#2B2830" />
    {Array.from({ length: 14 }).map((_, i) => {
      const y = 560 + i * 260 + dash;
      const w = 10 + (y - 520) * 0.03;
      return <rect key={i} x={540 - w / 2} y={y} width={w} height={120 + (y - 520) * 0.04} fill="#F4E9C8" opacity={0.85} />;
    })}
  </g>
);

/**
 * Pemandangan khas lukisan bak truk: langit senja bergaris, matahari berpendar, gunung ungu, sawah hijau berundak,
 * dua pohon kelapa melambai. Menyesuaikan kotak (x,y,w,h). id unik per pemakaian.
 */
export const Landscape: React.FC<{ f: number; id: string; x: number; y: number; w: number; h: number }> = ({ f, id, x, y, w, h }) => (
  <g>
    <clipPath id={`pc${id}`}><rect x={x} y={y} width={w} height={h} rx={16} /></clipPath>
    <g clipPath={`url(#pc${id})`}>
      <g transform={`translate(${x} ${y}) scale(${w / 840} ${h / 700}) translate(-120 -700)`}>
        {["#FF7A3A", "#FF9440", "#FFAE4A", "#FFC75A", "#FFDB7A"].map((c, i) => <rect key={c} x={120} y={700 + i * 70} width={840} height={72} fill={c} />)}
        <circle cx={820} cy={850} r={85} fill="#FFF0A8" stroke={C.ink} strokeWidth={7} />
        <circle cx={820} cy={850} r={112 + 8 * Math.sin(f / 10)} fill="none" stroke="#FFF0A8" strokeWidth={10} opacity={0.6} />
        <path d="M120 1080 L300 900 L420 1010 L560 860 L760 1050 L860 960 L960 1060 L960 1400 L120 1400 Z" fill="#5B3F8C" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
        <path d="M300 900 L340 950 L290 960 Z M560 860 L600 910 L548 918 Z" fill="#B79AE0" />
        <path d="M120 1130 Q330 1060 540 1120 Q760 1180 960 1110 L960 1400 L120 1400 Z" fill={C.green} stroke={C.ink} strokeWidth={7} />
        {[0, 1, 2, 3].map((k) => <path key={k} d={`M120 ${1170 + k * 55} Q330 ${1110 + k * 55} 540 ${1165 + k * 55} Q760 ${1225 + k * 55} 960 ${1150 + k * 55}`} fill="none" stroke={C.green2} strokeWidth={8} />)}
        {[[200, 1180], [880, 1170]].map(([px, py], i) => (
          <g key={i} transform={`translate(${px} ${py}) rotate(${Math.sin(f / 14 + i) * 3})`}>
            <path d="M0 0 Q6 -90 0 -170" stroke={C.ink} strokeWidth={14} fill="none" />
            <path d="M0 -170 Q-70 -190 -110 -140 M0 -170 Q70 -195 110 -140 M0 -170 Q-30 -230 -80 -230 M0 -170 Q35 -232 85 -228" stroke={C.green2} strokeWidth={22} fill="none" strokeLinecap="round" />
          </g>
        ))}
      </g>
    </g>
  </g>
);

/** Lukisan ikan mas di laut bergaris (kotak bak truk 120,700 840x700). squint 0..1 = matanya memicing kesal. */
export const FishPanel: React.FC<{ f: number; squint: number }> = ({ f, squint }) => (
  <g>
    <clipPath id="fishClip"><rect x={120} y={700} width={840} height={700} rx={16} /></clipPath>
    <g clipPath="url(#fishClip)">
      {["#2C8BD6", "#3A9BE0", "#4FAEE8", "#6BC0EE", "#8AD0F2"].map((c, i) => <rect key={c} x={120} y={700 + i * 140} width={840} height={142} fill={c} />)}
      {[0, 1, 2].map((k) => <path key={k} d={`M120 ${1260 + k * 50} Q330 ${1220 + k * 50} 540 ${1260 + k * 50} Q760 ${1300 + k * 50} 960 ${1260 + k * 50}`} fill="none" stroke="#1E6FB0" strokeWidth={10} />)}
      <g transform={`translate(540 1040) rotate(${Math.sin(f / 10) * 3})`}>
        <path d="M200 0 L330 -110 L320 110 Z" fill={C.orange} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
        <ellipse rx={240} ry={160} fill={C.yellow} stroke={C.ink} strokeWidth={9} />
        {[-60, 0, 60].map((x) => <path key={x} d={`M${x} -120 Q${x + 50} 0 ${x} 120`} fill="none" stroke={C.orange} strokeWidth={14} />)}
        <circle cx={-140} cy={-30} r={50} fill="#fff" stroke={C.ink} strokeWidth={9} />
        <circle cx={-150} cy={-24} r={22} fill={C.ink} />
        <rect x={-196} y={-84} width={112} height={56 * squint} fill={C.yellow} stroke={squint > 0.05 ? C.ink : "none"} strokeWidth={6} />
        <path d={squint > 0.5 ? "M-230 50 L-180 40" : "M-230 40 Q-200 70 -170 46"} fill="none" stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
      </g>
    </g>
  </g>
);

/** Langit garis-garis datar ala lukisan (pengganti gradasi). colors dari atas ke bawah. */
export const BandSky: React.FC<{ x: number; y: number; w: number; h: number; colors: string[] }> = ({ x, y, w, h, colors }) => (
  <g>{colors.map((c, i) => <rect key={c + i} x={x} y={y + (i * h) / colors.length} width={w} height={h / colors.length + 2} fill={c} />)}</g>
);
