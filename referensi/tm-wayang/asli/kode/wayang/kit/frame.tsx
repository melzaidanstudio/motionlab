/**
 * Bingkai kelir: plangitan (beludru atas) + blencong, tiang samping, palang caption, dan sisi dalang di
 * bawah (gedebog, kotak wayang, cempala, kepyak, gong). Bagian bawah ringkas dan HIDUP: setiap `hits`
 * (frame aksi penting) cempala mengetuk kotak, kepyak bergetar, gong berayun dan memancarkan gelang suara.
 */
import React from "react";
import { Pt } from "./core";
import { LAMP, STAGE } from "./stage";

/** 0..1: besar hentakan terakhir (meluruh) */
export const hitAmt = (f: number, hits: number[], decay = 7): number =>
  hits.reduce((m, h) => (f >= h ? Math.max(m, Math.exp(-(f - h) / decay)) : m), 0);
const sinceHit = (f: number, hits: number[]): number => hits.reduce((m, h) => (f >= h ? Math.min(m, f - h) : m), 9999);

/** blencong: lampu minyak perunggu berbentuk burung, tergantung di atas kelir */
export const Blencong: React.FC<{ x: number; y: number; flame: number; f: number }> = ({ x, y, flame, f }) => {
  const fl = 1 + flame;
  const lean = Math.sin(f * 0.21) * 4 + Math.sin(f * 0.53) * 2;
  return (
    <g transform={`translate(${x},${y})`}>
      <line x1={0} y1={-260} x2={0} y2={-44} stroke="#2a180c" strokeWidth={4} strokeDasharray="10 4" />
      <path
        d="M-70,-10 C-60,-40 -20,-46 20,-40 C44,-36 62,-30 74,-44 C86,-58 104,-60 112,-50 C100,-50 92,-42 90,-30 C86,-6 60,6 30,8 C0,10 -40,8 -70,-10 Z"
        fill="url(#wy-brass)"
        stroke="#2a160a"
        strokeWidth={3}
      />
      <path d="M-70,-10 C-86,-24 -100,-20 -108,-6 C-96,-10 -86,-6 -80,0 Z" fill="url(#wy-brass)" stroke="#2a160a" strokeWidth={3} />
      <path d="M-40,-30 C-10,-36 20,-34 46,-26" fill="none" stroke="#5a3410" strokeWidth={2.5} strokeDasharray="4 5" />
      <path d="M-30,-6 C0,-2 30,-4 56,-14" fill="none" stroke="#fff0b8" strokeWidth={2} opacity={0.6} />
      <circle cx={100} cy={-50} r={3} fill="#2a160a" />
      <g transform={`translate(-104,-12) rotate(${lean}) scale(${fl})`}>
        <path d="M0,0 C-14,-10 -12,-34 0,-58 C12,-34 14,-10 0,0 Z" fill="url(#wy-flame)" />
        <path d="M0,-4 C-6,-10 -5,-22 0,-34 C5,-22 6,-10 0,-4 Z" fill="#fffbe8" opacity={0.95} />
      </g>
    </g>
  );
};

export const blencongFlamePos = (x: number, y: number): Pt => ({ x: x - 104, y: y - 36 });

const Gunungan16: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y}) scale(1.5)`}>
    <path d="M-14,12 L-12,8 C-14,0 -12,-8 -8,-14 C-4,-20 0,-26 0,-30 C0,-26 4,-20 8,-14 C12,-8 14,0 12,8 L14,12 Z" fill="url(#wy-gold)" stroke="#3a1c08" strokeWidth={1} />
    <path d="M0,-24 L0,8 M0,-12 C-4,-14 -6,-10 -5,-7 M0,-12 C4,-14 6,-10 5,-7 M0,-2 C-5,-4 -8,0 -6,3 M0,-2 C5,-4 8,0 6,3" stroke="#5a1a08" strokeWidth={1.2} fill="none" />
  </g>
);

export type FrameProps = {
  f: number;
  /** api blencong (dari flicker) */
  flame: number;
  /** frame-frame aksi penting: cempala mengetuk, kepyak & gong berbunyi */
  hits?: number[];
};

export const Frame: React.FC<FrameProps> = ({ f, flame, hits = [] }) => {
  const fringe: string[] = [];
  for (let x = 0; x < 1080; x += 24) fringe.push(`M${x},236 L${x + 12},262 L${x + 24},236 Z`);
  const h = hitAmt(f, hits);
  const since = sinceHit(f, hits);
  const Y = STAGE.y1;
  const GY = Y + 120; // gedebog
  // cempala: terangkat, jatuh tepat di frame hit, lalu naik lagi
  const up = Math.min(1, since / 10);
  const mallet = -6 - up * 22;
  return (
    <g>
      {/* plangitan: kain beludru atas */}
      <rect x={0} y={0} width={1080} height={240} fill="url(#wy-velvet)" />
      {Array.from({ length: 14 }).map((_, i) => {
        const x = 40 + i * 77;
        return Math.abs(x - 540) < 130 ? null : (
          <g key={i} transform={`translate(${x},150)`} opacity={0.55}>
            <ellipse cx={0} cy={-11} rx={7} ry={10} fill="none" stroke="#c8902e" strokeWidth={2} />
            <ellipse cx={0} cy={11} rx={7} ry={10} fill="none" stroke="#c8902e" strokeWidth={2} />
            <ellipse cx={-11} cy={0} rx={10} ry={7} fill="none" stroke="#c8902e" strokeWidth={2} />
            <ellipse cx={11} cy={0} rx={10} ry={7} fill="none" stroke="#c8902e" strokeWidth={2} />
            <circle r={2.5} fill="#e9b84f" />
          </g>
        );
      })}
      <path d="M0,222 H1080" stroke="url(#wy-gold)" strokeWidth={6} />
      <path d="M0,208 H1080" stroke="#e9b84f" strokeWidth={1.5} strokeDasharray="2 8" />
      <path d={fringe.join("")} fill="#7a1a10" stroke="#e9b84f" strokeWidth={1.4} />
      {/* tiang samping */}
      <rect x={0} y={236} width={STAGE.x0} height={Y - 236} fill="#1a0c06" />
      <rect x={STAGE.x1} y={236} width={1080 - STAGE.x1} height={Y - 236} fill="#1a0c06" />
      <path d={`M${STAGE.x0 - 4},262 V${Y} M${STAGE.x1 + 4},262 V${Y}`} stroke="url(#wy-gold)" strokeWidth={3} />
      {/* palang bawah tempat teks */}
      <rect x={0} y={Y} width={1080} height={112} fill="url(#wy-bar)" />
      <path d={`M0,${Y + 4} H1080 M0,${Y + 106} H1080`} stroke="url(#wy-gold)" strokeWidth={3} />
      <path d={`M0,${Y + 12} H1080 M0,${Y + 98} H1080`} stroke="#c8902e" strokeWidth={1} strokeDasharray="1 7" />
      <Gunungan16 x={56} y={Y + 56} />
      <Gunungan16 x={1024} y={Y + 56} />

      {/* ---- sisi dalang: ringkas, gelap, bereaksi pada hentakan ---- */}
      <rect x={0} y={Y + 112} width={1080} height={1920 - Y - 112} fill="url(#wy-floor)" />
      {/* gedebog tunggal tempat gapit ditancapkan */}
      <rect x={-20} y={GY} width={1120} height={46} rx={23} fill="url(#wy-gedebog)" />
      <rect x={-20} y={GY} width={1120} height={46} rx={23} fill="#000" filter="url(#wy-fiber)" opacity={0.5} />
      {/* simpingan: barisan boneka di kiri-kanan, hanya gapitnya terlihat */}
      {[40, 78, 116, 964, 1002, 1040].map((x, i) => (
        <path key={i} d={`M${x},${GY + 34} L${x + (i < 3 ? 6 : -6)},${GY - 8}`} stroke="#120804" strokeWidth={7} strokeLinecap="round" />
      ))}

      {/* gamelan kecil di lantai, semua bergerak saat hentakan */}
      <g transform={`translate(0,${GY + 60})`}>
        {/* kendang */}
        <g transform={`translate(60,60) scale(0.56)`}>
          <path d="M0,0 C0,-44 40,-60 120,-60 L220,-54 C270,-50 290,-30 290,4 C290,40 270,58 220,62 L120,68 C40,68 0,46 0,0 Z" fill="#3a1e0c" stroke="#1a0c04" strokeWidth={3} />
          <ellipse cx={288} cy={4} rx={14} ry={58} fill="#c8a870" opacity={0.45 + h * 0.3} />
          {Array.from({ length: 9 }).map((_, i) => (
            <path key={i} d={`M${40 + i * 26},-56 L${54 + i * 26},64`} stroke="#c8902e" strokeWidth={1.6} opacity={0.35} />
          ))}
        </g>
        {/* kotak wayang + kepyak (lempeng logam tergantung) + cempala */}
        <g transform="translate(520,30)">
          <path d="M-180,0 H180 L194,120 H-194 Z" fill="#1a0d06" stroke="#0a0502" strokeWidth={2} />
          <path d="M-180,0 H180" stroke="url(#wy-gold)" strokeWidth={4} />
          {Array.from({ length: 6 }).map((_, i) => (
            <path key={i} d={`M${-150 + i * 54},58 c10,-28 36,-28 36,0 c0,19 -21,21 -23,7 c-1,-8 9,-10 11,-4`} fill="none" stroke="url(#wy-gold)" strokeWidth={3} opacity={0.45} />
          ))}
          {[0, 1, 2].map((i) => {
            const flap = Math.sin(since * 1.9 + i * 1.3) * 18 * h;
            return (
              <g key={i} transform={`translate(${178},${10 + i * 2}) rotate(${flap - 4 + i * 4})`}>
                <line x1={0} y1={0} x2={0} y2={10} stroke="#2a160a" strokeWidth={2} />
                <rect x={-2 + i * 6} y={10} width={18} height={38} rx={2} fill="url(#wy-brass)" stroke="#2a160a" strokeWidth={1.5} opacity={0.7 + h * 0.3} />
              </g>
            );
          })}
          {/* cempala */}
          <g transform={`translate(-150,-4) rotate(${mallet})`}>
            <path d="M0,0 L-80,-12" stroke="#4a2a10" strokeWidth={8} strokeLinecap="round" />
            <ellipse cx={6} cy={0} rx={17} ry={11} fill="#6a3c18" stroke="#1a0c04" strokeWidth={2} />
          </g>
          {h > 0.05 ? (
            <g opacity={h} transform="translate(-140,-6)">
              <path d="M-10,-6 l-14,-12 M8,-12 l0,-18 M22,-6 l14,-12" stroke="#ffd98a" strokeWidth={3} strokeLinecap="round" />
            </g>
          ) : null}
        </g>
        {/* gong pada ancak, berayun saat dipukul, gelang suara meluas */}
        <g transform="translate(900,0)">
          <path d="M-110,0 C-60,-18 60,-18 110,0" fill="none" stroke="#3a2010" strokeWidth={12} />
          <path d="M-110,0 L-104,170 M110,0 L104,170" stroke="#2a1608" strokeWidth={10} />
          {[
            { x: -46, r: 48, ph: 0 },
            { x: 54, r: 36, ph: 1.4 },
          ].map((g, i) => {
            const sw = Math.sin(since * 0.45 + g.ph) * 7 * hitAmt(f, hits, 22);
            return (
              <g key={i} transform={`translate(${g.x},-6) rotate(${sw})`}>
                <line x1={0} y1={0} x2={0} y2={70 - g.r} stroke="#1a0c04" strokeWidth={3} />
                <circle cx={0} cy={70} r={g.r} fill="url(#wy-gong)" stroke="#1a0c04" strokeWidth={3} />
                <circle cx={0} cy={70} r={g.r * 0.6} fill="none" stroke="#e9b84f" strokeWidth={1.6} opacity={0.3 + h * 0.5} />
                <circle cx={-g.r * 0.08} cy={70 - g.r * 0.1} r={g.r * 0.24} fill="url(#wy-brass)" opacity={0.75 + h * 0.25} />
              </g>
            );
          })}
          {since < 30
            ? [0, 1].map((k) => {
                const t = (since + k * 8) / 32;
                return t <= 1 ? <circle key={k} cx={-46} cy={64} r={48 + t * 100} fill="none" stroke="#ffcf7a" strokeWidth={3 * (1 - t)} opacity={(1 - t) * 0.55} /> : null;
              })
            : null}
        </g>
      </g>
      <rect x={0} y={Y + 112} width={1080} height={1920 - Y - 112} fill="url(#wy-floorlight)" opacity={0.85 + flame * 2 + h * 0.4} style={{ mixBlendMode: "screen" }} />
      <Blencong x={LAMP.x + 104} y={LAMP.y + 36} flame={flame} f={f} />
    </g>
  );
};
