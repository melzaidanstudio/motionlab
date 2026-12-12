import React from "react";
import { Arm, Legs, type HandP } from "./body";
import { Brow, Eye, Highlight, Mouth, Shades } from "./face";
import { C, OUT } from "./palette";
import { ToaFront, ToaSide } from "./props";

/**
 * TOKOH LUKISAN. Semua tokoh dibangun dengan pola yang sama (salin `Tiger` untuk tokoh baru):
 *   1. Titik (0,0) = tengah kepala. Kepala ±430 lebar (y -205..185), badan y 160..495, pinggul y 465,
 *      telapak berdiri y ±700 (pakai `TIGER_FOOT` untuk menaruh tokoh di lantai: y_lantai - FOOT*skala).
 *   2. Urutan gambar: ekor/benda belakang -> Legs -> badan -> perut/loreng -> pakaian -> telinga -> kepala
 *      (isi, bayangan rata di-clip, outline lagi) -> highlight -> moncong -> Eye/Brow -> hidung -> Mouth
 *      -> kacamata/topi -> benda yang dipegang -> Arm kiri & kanan (paling depan).
 *   3. Semua akting lewat satu objek `Pose` per frame (fungsi pose(f) di cerita), bukan prop terpisah-pisah.
 *   4. Bungkus dengan filter="url(#brush)" supaya tepi bergetar halus seperti kuas.
 *   5. clipPath memakai id unik per pemakaian (prop id), karena tokoh yang sama bisa tampil dua kali di layar.
 */

export type Pose = {
  /** kacamata: 0 = di mata, 1 = di dahi */
  lift: number;
  wink: boolean;
  blink?: boolean;
  smile: number;
  /** mulut bicara/teriak 0..1 (isi dari talk()) */
  open: number;
  /** 1 marah, 0 datar, -1 memelas */
  brow: number;
  look: [number, number];
  /** skala mata, 1.2+ = melotot */
  eye: number;
  tongue?: boolean;
  L: HandP;
  R: HandP;
  legs: "stand" | "sit" | "run";
  run?: number;
  toa?: "side" | "front" | null;
  /** ayunan ekor -1..1 */
  tail: number;
};

/** Pose netral: berdiri, tangan mengepal di samping. Salin lalu timpa field yang berubah. */
export const basePose = (f: number): Pose => ({
  lift: 1, wink: false, blink: false, smile: 0, open: 0, brow: 0, look: [0, 0], eye: 1,
  L: { x: -175, y: 330, k: "fist" }, R: { x: 175, y: 330, k: "fist" }, legs: "stand", toa: null, tail: Math.sin(f / 8),
});

/** Jarak (0,0) tokoh ke dasar telapak saat berdiri, dan ke pantat saat duduk. */
export const TIGER_FOOT = 715;
export const TIGER_SEAT = 500;

const HEAD = "M-215 -10 Q-225 -190 0 -205 Q225 -190 215 -10 Q205 165 0 185 Q-205 165 -215 -10 Z";

/** Macan lukisan bak truk: oranye, loreng hitam, syal merah, kacamata hitam. */
export const Tiger: React.FC<{ f: number; p: Pose; id: string }> = ({ f, p, id }) => {
  const tailD = `M120 440 Q${280 + 30 * p.tail} ${430 - 20 * p.tail} ${250 + 50 * p.tail} ${260 - 10 * p.tail}`;
  return (
    <g filter="url(#brush)">
      {/* ekor */}
      <path d={tailD} fill="none" stroke={C.ink} strokeWidth={44} strokeLinecap="round" />
      <path d={tailD} fill="none" stroke={C.orange} strokeWidth={28} strokeLinecap="round" />
      <Legs mode={p.legs} run={p.run} />
      {/* badan */}
      <path d="M-150 160 Q-205 330 -140 495 Q0 535 140 495 Q205 330 150 160 Z" fill={C.orange} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
      <ellipse cx={0} cy={350} rx={92} ry={122} fill={C.cream} stroke={C.ink} strokeWidth={6} />
      {["M-182 290 Q-150 296 -130 320", "M-176 380 Q-146 380 -128 404", "M182 290 Q150 296 130 320", "M176 380 Q146 380 128 404"].map((d, i) => (
        <path key={i} d={d} fill="none" stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
      ))}
      {/* syal */}
      <path d="M-150 150 Q0 230 150 150 L170 205 Q0 290 -170 205 Z" fill={C.red} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
      <path d={`M90 200 L${150 + 6 * Math.sin(f / 5)} 330 L80 310 Z`} fill={C.red2} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
      {/* telinga */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M${s * 120} -150 Q${s * 175} -250 ${s * 205} -120 Z`} fill={C.orange} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
          <path d={`M${s * 138} -150 Q${s * 172} -210 ${s * 188} -132 Z`} fill={C.cream} />
        </g>
      ))}
      {/* kepala: isi, bayangan rata di-clip, outline lagi */}
      <path d={HEAD} fill={C.orange} stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
      <clipPath id={`hc${id}`}><path d={HEAD} /></clipPath>
      <g clipPath={`url(#hc${id})`}>
        <path d="M60 -230 Q260 -60 120 230 L300 230 L300 -230 Z" fill={C.orangeDk} />
        <path d="M-230 120 Q0 230 230 120 L230 240 L-230 240 Z" fill={C.orangeDk} opacity={0.7} />
      </g>
      <path d={HEAD} fill="none" stroke={C.ink} strokeWidth={OUT} strokeLinejoin="round" />
      <Highlight d="M-160 -120 Q-120 -175 -40 -182" w={14} />
      <Highlight d="M150 -60 Q175 -10 165 40" w={10} />
      {["M-30 -200 Q-20 -160 -38 -130", "M30 -200 Q20 -160 38 -130", "M0 -205 L0 -150", "M-212 -40 Q-170 -45 -150 -20", "M-208 20 Q-165 10 -150 30", "M212 -40 Q170 -45 150 -20", "M208 20 Q165 10 150 30"].map((d, i) => (
        <path key={i} d={d} fill="none" stroke={C.ink} strokeWidth={16} strokeLinecap="round" />
      ))}
      {/* moncong */}
      <ellipse cx={0} cy={80} rx={130} ry={88} fill={C.cream} stroke={C.ink} strokeWidth={OUT} />
      {[-1, 1].map((s) => (
        <Eye key={s} x={s * 82} y={-40} s={p.eye} look={p.look} closed={p.blink || (s === 1 && p.wink)} />
      ))}
      {[-1, 1].map((s) => <Brow key={`b${s}`} side={s} brow={p.brow} />)}
      {/* hidung + mulut */}
      <path d="M-34 24 Q0 6 34 24 Q18 58 0 60 Q-18 58 -34 24 Z" fill={C.ink} />
      <Mouth open={p.open} smile={p.smile} tongue={p.tongue} />
      {[-1, 1].map((s) => [0, 1, 2].map((k) => <circle key={`${s}${k}`} cx={s * (62 + k * 22)} cy={64 + (k % 2) * 16} r={6} fill={C.ink} />))}
      <Shades lift={p.lift} />
      {p.toa === "front" ? <ToaFront f={f} /> : null}
      {p.toa === "side" ? <g transform={`translate(${p.L.x} ${p.L.y - 40})`}><ToaSide /></g> : null}
      <Arm side={-1} h={p.L} />
      <Arm side={1} h={p.R} />
    </g>
  );
};
