/**
 * Hiasan ukiran peta kuno: kapal layar, ular laut, mawar angin (kompas), segel lilin.
 * Semua digambar di sekitar (0,0) dengan ukuran kecil (kapal ~90 lebar); posisikan dengan <g transform>.
 */
import React from "react";
import { atLen, hash } from "./geo";
import type { Line } from "./geo";
import { INK, INK2, PAPER_LT, RED, WAX } from "./palette";

// ---------------------------------------------------------------------------
/** Kapal layar ukiran, haluan ke kiri, garis air di y=0, lebar ~90. flagRed = bendera merah (kapal cerita) atau hitam (kapal lain). */
export const Ship: React.FC<{ frame: number; seed?: number; flagRed?: boolean }> = ({ frame, seed = 0, flagRed = true }) => {
  const wave = Math.sin(frame * 0.22 + seed);
  const sail = (x: number, top: number, bot: number, w: number, k: number) => {
    const bel = 4 + Math.sin(frame * 0.15 + seed + k) * 1.2;
    return (
      <g key={k}>
        <path
          d={`M${x - w} ${top} Q${x} ${top + 3} ${x + w} ${top} Q${x + w + bel} ${(top + bot) / 2} ${x + w} ${bot} Q${x} ${bot - 4} ${x - w} ${bot} Q${x - w + bel} ${(top + bot) / 2} ${x - w} ${top} Z`}
          fill={PAPER_LT}
          stroke={INK}
          strokeWidth={1.3}
        />
        {[0.25, 0.45, 0.65, 0.85].map((t, j) => (
          <path key={j} d={`M${x + w * 0.1 + bel * 0.6} ${top + (bot - top) * t} Q${x + w * 0.6 + bel} ${top + (bot - top) * t + 1.5} ${x + w + bel * 0.6} ${top + (bot - top) * t}`} stroke={INK} strokeWidth={0.7} fill="none" opacity={0.75} />
        ))}
      </g>
    );
  };
  return (
    <g>
      {/* buih & gelombang */}
      <g stroke={INK} strokeWidth={1} fill="none" strokeLinecap="round">
        <path d={`M-52 ${4 + wave} q8 -4 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0`} opacity={0.8} />
        <path d={`M-30 ${10 - wave} q6 -3 12 0 t12 0 t12 0 t12 0 t12 0`} opacity={0.6} />
        <path d={`M40 ${2 + wave} q8 3 18 1 M44 ${7} q10 3 24 1`} opacity={0.55} />
      </g>
      {/* tiang */}
      <g stroke={INK} strokeWidth={1.6}>
        <line x1={-16} y1={-4} x2={-16} y2={-62} />
        <line x1={6} y1={-4} x2={6} y2={-72} />
        <line x1={26} y1={-10} x2={26} y2={-50} />
        <line x1={-40} y1={-8} x2={-62} y2={-24} />
      </g>
      {/* tali */}
      <g stroke={INK} strokeWidth={0.6} opacity={0.7}>
        <line x1={-62} y1={-24} x2={-16} y2={-62} />
        <line x1={-16} y1={-62} x2={6} y2={-72} />
        <line x1={6} y1={-72} x2={26} y2={-50} />
        <line x1={26} y1={-50} x2={38} y2={-16} />
      </g>
      <path d="M-58 -22 L-20 -56 L-22 -18 Z" fill={PAPER_LT} stroke={INK} strokeWidth={1.1} />
      <path d="M-50 -24 L-24 -26 M-42 -32 L-24 -34 M-34 -40 L-23 -42" stroke={INK} strokeWidth={0.6} opacity={0.7} />
      {sail(-16, -58, -40, 11, 1)}
      {sail(-16, -37, -14, 13, 2)}
      {sail(6, -68, -48, 12, 3)}
      {sail(6, -45, -18, 15, 4)}
      {sail(26, -47, -22, 9, 5)}
      {/* lambung */}
      <path d="M-44 -9 Q-36 9 -12 11 L22 11 Q36 8 42 -14 L28 -12 L-44 -9 Z" fill={INK} stroke={INK} strokeWidth={1} />
      <path d="M28 -12 L42 -14 L41 -24 L29 -21 Z" fill={INK2} stroke={INK} strokeWidth={1} />
      <g stroke={PAPER_LT} strokeWidth={0.7} opacity={0.75}>
        <path d="M-40 -5 Q-20 -3 38 -8" fill="none" />
        <path d="M-35 1 Q-10 3 36 -2" fill="none" />
        <path d="M-26 6 Q0 8 30 4" fill="none" />
      </g>
      {[-30, -20, -10, 0, 10, 20].map((x) => (
        <rect key={x} x={x} y={-7.5} width={2.6} height={2.6} fill={PAPER_LT} opacity={0.8} />
      ))}
      {/* bendera */}
      <path d={`M6 -72 q6 ${-2 + wave} 12 0 q-6 ${2 - wave} -12 4 Z`} fill={flagRed ? RED : INK} />
      <path d={`M-16 -62 q5 ${-1.5 + wave} 9 0 q-4 ${1.5 - wave} -9 3 Z`} fill={flagRed ? RED : INK} />
    </g>
  );
};


/**
 * Kapal yang berlayar di sepanjang sebuah Line. t = 0..1 posisi di jalur. Otomatis menghadap arah gerak
 * (gambar dasar menghadap kiri; dibalik kalau jalur ke kanan). Ayunan dan naik-turun dari frame.
 */
export const MovingShip: React.FC<{ frame: number; line: Line; t: number; scale: number; seed: number; red?: boolean; op?: number }> = ({
  frame,
  line,
  t,
  scale,
  seed,
  red = false,
  op = 1,
}) => {
  if (t <= 0 || op <= 0) return null;
  const p = atLen(line.pts, line.c, line.len * Math.min(1, t)).p;
  const q = atLen(line.pts, line.c, line.len * Math.min(1, t) + 10).p;
  const right = q.x - p.x > 2;
  return (
    <g opacity={op} transform={`translate(${p.x} ${p.y - 3 + Math.sin(frame * 0.15 + seed) * 1.3}) rotate(${Math.sin(frame * 0.13 + seed) * 2.5}) scale(${right ? -scale : scale} ${scale})`}>
      <Ship frame={frame} seed={seed} flagRed={red} />
    </g>
  );
};

// ---------------------------------------------------------------------------
/** Ular laut doodle: kepala di kiri, punuk, ekor melingkar. Garis air y=0, lebar ~300. Hiasan laut kosong. */
export const Serpent: React.FC<{ frame: number }> = ({ frame }) => {
  const b = (k: number) => Math.sin(frame * 0.09 + k) * 2.2;
  const hump = (x0: number, x1: number, h: number, k: number) => {
    const mid = (x0 + x1) / 2;
    const hh = h + b(k);
    return (
      <g key={k}>
        <path d={`M${x0} 0 C${x0 + 2} ${-hh} ${x1 - 2} ${-hh} ${x1} 0 L${x1 - 13} 0 C${x1 - 15} ${-hh + 22} ${x0 + 15} ${-hh + 22} ${x0 + 13} 0 Z`} fill={PAPER_LT} stroke={INK} strokeWidth={1.6} />
        <path d={`M${x0 + 4} 0 C${x0 + 6} ${-hh + 10} ${x1 - 6} ${-hh + 10} ${x1 - 4} 0 L${x1 - 13} 0 C${x1 - 15} ${-hh + 22} ${x0 + 15} ${-hh + 22} ${x0 + 13} 0 Z`} fill="url(#pk-hatch)" opacity={0.6} />
        {Array.from({ length: 7 }).map((_, i) => {
          const t = (i + 0.5) / 7;
          const x = x0 + (x1 - x0) * t;
          const yTop = -hh * Math.sin(Math.PI * t) * 0.92;
          return <path key={i} d={`M${x} ${yTop + 2} q4 5 0 ${Math.max(4, -yTop * 0.35)}`} stroke={INK} strokeWidth={0.8} fill="none" opacity={0.8} />;
        })}
        {[0, 1, 2].map((i) => (
          <path key={`s${i}`} d={`M${mid - 11 + i * 8} ${-hh * 0.75 + 1} l3.5 -9 l3.5 9`} fill={INK} />
        ))}
        <path d={`M${x0 - 14} 3 q7 -5 14 0 M${x1} 3 q7 -5 14 0`} stroke={INK} strokeWidth={1} fill="none" />
      </g>
    );
  };
  const hb = b(0) * 1.4;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* air */}
      <g stroke={INK} strokeWidth={1} fill="none" opacity={0.85}>
        {[-6, 0, 6].map((dy, i) => (
          <path key={i} d={`M-150 ${8 + dy * 2} q10 -5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0`} opacity={1 - i * 0.25} />
        ))}
      </g>
      {/* leher & kepala */}
      <g transform={`translate(0 ${hb * 0.5}) rotate(${b(0.5) * 0.6} -70 0)`}>
        <path
          d="M-80 0 C-84 -38 -104 -52 -112 -70 L-146 -64 L-118 -76 L-148 -86 C-136 -102 -108 -108 -94 -94 C-84 -82 -80 -62 -70 -40 C-63 -24 -59 -10 -56 0 Z"
          fill={PAPER_LT}
          stroke={INK}
          strokeWidth={1.7}
        />
        <path d="M-146 -64 L-118 -76 L-148 -86" fill={RED} stroke={INK} strokeWidth={1} />
        <path d="M-118 -76 q-14 6 -30 4 l4 -3 m-4 3 l5 3" stroke={RED} strokeWidth={1.2} fill="none" />
        <circle cx={-110} cy={-90} r={3.6} fill={PAPER_LT} stroke={INK} strokeWidth={1.2} />
        <circle cx={-109.4} cy={-90} r={1.7} fill={INK} />
        <path d="M-118 -97 q8 -10 18 -6" stroke={INK} strokeWidth={1.2} fill="none" />
        {/* sirip kepala */}
        <path d="M-96 -96 l10 -18 l2 14 l10 -12 l0 14 l10 -8 l-6 16 Z" fill={INK} opacity={0.9} />
        {/* sisik leher */}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <path key={i} d={`M${-78 - i * 3} ${-8 - i * 9} q6 -3 10 2`} stroke={INK} strokeWidth={0.8} fill="none" opacity={0.85} />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={`f${i}`} d={`M${-70 + i * 2.5} ${-40 + i * 8} l9 -3 l-5 7`} fill={INK} />
        ))}
      </g>
      {hump(-34, 20, 52, 1)}
      {hump(34, 80, 42, 2)}
      {/* ekor */}
      <g transform={`rotate(${b(3) * 1.5} 90 0)`}>
        <path d="M88 0 C92 -34 128 -48 140 -26 C148 -10 134 2 124 -8 C118 -14 124 -24 132 -20 C126 -30 108 -26 106 -10 L104 0 Z" fill={PAPER_LT} stroke={INK} strokeWidth={1.6} />
        <path d="M138 -30 l16 -14 l-4 12 l14 -2 l-14 10 Z" fill={INK} />
      </g>
    </g>
  );
};


// ---------------------------------------------------------------------------
/** Mawar angin 16 arah dengan fleur-de-lis di utara. p = progres gambar 0..1. Jari-jari ~110 (fleur sampai -172). */
export const Compass: React.FC<{ p: number }> = ({ p }) => {
  const kite = (deg: number, len: number, w: number, k: string) => {
    const a = ((deg - 90) * Math.PI) / 180;
    const tip = { x: Math.cos(a) * len, y: Math.sin(a) * len };
    const l = { x: Math.cos(a - Math.PI / 2) * w, y: Math.sin(a - Math.PI / 2) * w };
    const r = { x: Math.cos(a + Math.PI / 2) * w, y: Math.sin(a + Math.PI / 2) * w };
    return (
      <g key={k}>
        <path d={`M0 0 L${tip.x} ${tip.y} L${l.x} ${l.y} Z`} fill={INK} stroke={INK} strokeWidth={1} />
        <path d={`M0 0 L${tip.x} ${tip.y} L${r.x} ${r.y} Z`} fill={PAPER_LT} stroke={INK} strokeWidth={1} />
      </g>
    );
  };
  const sc = 0.6 + 0.4 * p;
  const ticks = Array.from({ length: 64 }).map((_, i) => {
    const a = (i / 64) * Math.PI * 2;
    const r0 = i % 4 === 0 ? 92 : 96;
    return <line key={i} x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * 102} y2={Math.sin(a) * 102} stroke={INK} strokeWidth={i % 4 === 0 ? 1.3 : 0.7} />;
  });
  return (
    <g opacity={Math.min(1, p * 2)} transform={`scale(${sc}) rotate(${(1 - p) * -40})`}>
      <circle r={110} fill="none" stroke={INK} strokeWidth={1} strokeDasharray="2 3" />
      <circle r={102} fill="none" stroke={INK} strokeWidth={1.6} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
      <circle r={92} fill="none" stroke={INK} strokeWidth={1} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
      <g opacity={p}>{ticks}</g>
      <circle r={58} fill="none" stroke={RED} strokeWidth={1.2} opacity={0.8} />
      {Array.from({ length: 16 }).map((_, i) => (i % 2 ? kite(i * 22.5, 64, 7, `s${i}`) : null))}
      {[45, 135, 225, 315].map((d) => kite(d, 86, 12, `m${d}`))}
      {[0, 90, 180, 270].map((d) => kite(d, 128, 17, `c${d}`))}
      <circle r={7} fill={PAPER_LT} stroke={INK} strokeWidth={1.4} />
      <circle r={2.5} fill={RED} />
      {/* fleur-de-lis di utara */}
      <g transform="translate(0 -150)">
        <path d="M0 -22 C6 -14 7 -4 2 6 L-2 6 C-7 -4 -6 -14 0 -22 Z" fill={RED} stroke={INK} strokeWidth={1} />
        <path d="M-2 2 C-12 -4 -20 2 -16 10 C-14 4 -8 4 -3 8 Z M2 2 C12 -4 20 2 16 10 C14 4 8 4 3 8 Z" fill={RED} stroke={INK} strokeWidth={1} />
        <rect x={-8} y={7} width={16} height={4} fill={INK} />
        <path d="M-4 11 L0 20 L4 11 Z" fill={INK} />
      </g>
    </g>
  );
};


// ---------------------------------------------------------------------------
/** Lambang timbul di segel: ranting cengkih (default). Lambang lain: AnchorEmblem, StarEmblem, atau path sendiri ~ 40x48. */
export const CloveEmblem: React.FC = () => (
  <>
    <path d="M0 20 L0 -6" />
    <path d="M0 -6 C-8 -10 -8 -20 0 -24 C8 -20 8 -10 0 -6 Z" />
    <path d="M0 -6 L-10 -14 M0 -6 L10 -14" />
    <path d="M0 4 C-8 2 -14 6 -16 12 M0 10 C8 8 14 12 16 18" />
  </>
);

/** Jangkar (pelabuhan, pelayaran, selat). */
export const AnchorEmblem: React.FC = () => (
  <>
    <circle cx={0} cy={-19} r={5} />
    <path d="M0 -14 L0 22" />
    <path d="M-11 -6 L11 -6" />
    <path d="M-18 8 C-16 20 -6 24 0 22 C6 24 16 20 18 8" />
    <path d="M-18 8 L-22 13 M-18 8 L-13 11 M18 8 L22 13 M18 8 L13 11" />
  </>
);

/** Bintang delapan (kerajaan, legenda, tempat suci). */
export const StarEmblem: React.FC = () => (
  <>
    <path d="M0 -22 L5 -5 L22 0 L5 5 L0 22 L-5 5 L-22 0 L-5 -5 Z" />
    <path d="M-12 -12 L12 12 M12 -12 L-12 12" />
    <circle cx={0} cy={0} r={4} />
  </>
);

/** Segel lilin merah dengan lambang timbul (children = garis lambang, default cengkih). Jari-jari ~46. */
export const Seal: React.FC<{ emblem?: React.ReactNode }> = ({ emblem }) => {
  const n = 40;
  const pts = Array.from({ length: n }).map((_, i) => {
    const a = (i / n) * Math.PI * 2;
    const r = 46 + (hash(i * 3.1 + 9) - 0.5) * 9 + Math.sin(a * 3 + 1) * 3;
    return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  });
  const em = emblem ?? <CloveEmblem />;
  return (
    <g>
      <polygon points={pts.join(" ")} fill="#3a0d07" opacity={0.45} transform="translate(4 6)" filter="url(#pk-blur3)" />
      <polygon points={pts.join(" ")} fill="url(#pk-wax)" stroke={WAX.dark} strokeWidth={1.5} />
      <circle r={33} fill="none" stroke={WAX.dark} strokeWidth={3} opacity={0.7} />
      <circle r={33} fill="none" stroke="#e0705a" strokeWidth={1} opacity={0.5} transform="translate(-1 -1)" />
      <g transform="translate(0 2)">
        <g stroke={WAX.shine} strokeWidth={1.2} opacity={0.55} fill="none" transform="translate(-0.8 -0.8)">
          {em}
        </g>
        <g stroke={WAX.deep} strokeWidth={2} fill="none" opacity={0.85}>
          {em}
        </g>
      </g>
      <ellipse cx={-18} cy={-22} rx={14} ry={6} fill="#f2a08a" opacity={0.35} transform="rotate(-35 -18 -22)" />
    </g>
  );
};

/**
 * Animasi cap segel: t = frame sejak dicap (negatif = belum). Jatuh dari besar (2.6x) ke `size` dalam 6 frame,
 * memantul kecil, plus gelombang merah. Taruh di luar Sheet supaya bisa menimpa tepi kertas.
 */
export const SealStamp: React.FC<{ at: { x: number; y: number }; t: number; size?: number; rot?: number; ring?: number; emblem?: React.ReactNode }> = ({
  at,
  t,
  size = 1.35,
  rot = -12,
  ring = 60,
  emblem,
}) => {
  if (t < 0) return null;
  const k = size / 1.35;
  const sc = t < 6 ? (2.6 - 1.25 * (t / 6)) * k : size + Math.sin((t - 6) * 0.9) * 0.07 * k * Math.exp(-(t - 6) * 0.25);
  return (
    <g>
      {t < 22 ? <circle cx={at.x} cy={at.y} r={ring + t * 9} fill="none" stroke={RED} strokeWidth={4} opacity={(1 - t / 22) * 0.8} /> : null}
      <g transform={`translate(${at.x} ${at.y}) rotate(${rot}) scale(${sc})`} opacity={Math.min(1, t / 3 + 0.2)}>
        <Seal emblem={emblem} />
      </g>
    </g>
  );
};
