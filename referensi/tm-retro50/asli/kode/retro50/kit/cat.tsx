import React from "react";
import { K } from "./palette";
import { D, ik, Pt, Seg } from "./rig";

/**
 * HEWAN BERKAKI EMPAT: kucing lonjong (kapsul) dengan 4 kaki IK, ekor 3 ruas, kepala segitiga-telinga.
 * Pola ini juga dasar hewan lain (anjing, kambing): ganti kepala & warna, badan + kaki tetap.
 *
 * CatPose: (x, y) = titik tanah di bawah pusat badan. feet = 4 titik kaki dalam koordinat lokal kucing
 * (y = 0 tanah, negatif = terangkat): [belakang-jauh, depan-jauh, belakang-dekat, depan-dekat].
 * Pose siap pakai: catWalk (jalan/mengendap), catGallop (lari, on twos), catLeap (melompat), catSit (duduk).
 */
export type CatPose = {
  x: number;
  y: number;
  face: 1 | -1;
  rise: number;
  tilt: number;
  len: number;
  feet: [Pt, Pt, Pt, Pt];
  head: [number, number, number];
  tail: [number, number, number];
  eye: "n" | "wide" | "smug" | "shut";
  meat: boolean;
  chew: number;
};

/** Warna bulu. Default oranye. */
export type Coat = { main: string; dk: string; far: string; paw: string; muzzle: string };
export const GINGER: Coat = { main: K.ginger, dk: K.gingerDk, far: K.gingerFar, paw: K.creamLt, muzzle: K.creamLt };
export const GREY_CAT: Coat = { main: "#6c7180", dk: "#474c5a", far: "#5a5f6d", paw: K.creamLt, muzzle: K.creamLt };

const CAT_H = 64;
const CL1 = 46;
const CL2 = 46;
export const CAT_LEN = 190;

const CatLeg: React.FC<{ at: Pt; target: Pt; front: boolean; far: boolean; tilt: number; coat: Coat }> = ({ at, target, front, far, tilt, coat }) => {
  const l = ik(target[0] - at[0], target[1] - at[1], CL1, CL2, front ? 1 : -1);
  const col = far ? coat.far : coat.main;
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(${l[0]})`}>
      <Seg L={CL1} w1={front ? 24 : 34} w2={17} fill={col} />
      <g transform={`translate(0 ${CL1}) rotate(${l[1]})`}>
        <Seg L={CL2} w1={17} w2={13} fill={col} />
        <g transform={`translate(0 ${CL2}) rotate(${-(l[0] + l[1] + tilt)})`}>
          <ellipse cx={6} cy={2} rx={14} ry={8} fill={far ? coat.far : coat.paw} />
        </g>
      </g>
    </g>
  );
};

export const Cat: React.FC<{ p: CatPose; coat?: Coat }> = ({ p, coat = GINGER }) => {
  const L = p.len;
  const H = CAT_H;
  // tanah lokal -> bingkai badan (dibalik dari translate(0,-rise) rotate(tilt))
  const toBody = (q: Pt): Pt => {
    const a = -p.tilt / D;
    const x = q[0];
    const y = q[1] + p.rise;
    return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  };
  const hind: Pt = [-L / 2 + 30, 8];
  const front: Pt = [L / 2 - 30, 8];
  const tailSeg = (i: number, w1: number, w2: number, child?: React.ReactNode) => (
    <g transform={`rotate(${p.tail[i]})`}>
      <Seg L={40} w1={w1} w2={w2} fill={coat.main} />
      {i === 2 && <circle cx={0} cy={40} r={w2 / 2 + 1} fill={coat.dk} />}
      <g transform="translate(0 38)">{child}</g>
    </g>
  );
  const [hx, hy, hr] = p.head;
  return (
    <g transform={`translate(${p.x} ${p.y}) scale(${p.face} 1)`}>
      <g transform={`translate(0 ${-p.rise}) rotate(${p.tilt})`}>
        <g transform={`translate(${-L / 2 + 10} ${-14})`}>{tailSeg(0, 18, 15, tailSeg(1, 15, 12, tailSeg(2, 12, 9)))}</g>
        <CatLeg at={[hind[0] - 6, hind[1]]} target={toBody(p.feet[0])} front={false} far tilt={p.tilt} coat={coat} />
        <CatLeg at={[front[0] - 6, front[1]]} target={toBody(p.feet[1])} front far tilt={p.tilt} coat={coat} />
        <rect x={-L / 2} y={-H / 2} width={L} height={H} rx={H / 2} fill={coat.main} />
        <path d={`M ${-L / 2 + 10} ${H / 2 - 18} Q 0 ${H / 2 + 6} ${L / 2 - 10} ${H / 2 - 18} L ${L / 2 - 20} ${H / 2 - 4} Q 0 ${H / 2 + 4} ${-L / 2 + 20} ${H / 2 - 4} Z`} fill={coat.dk} opacity={0.55} />
        {[-0.3, -0.1, 0.1].map((k) => (
          <path key={k} d={`M ${k * L} ${-H / 2} L ${k * L + 14} ${-H / 2 + 26} L ${k * L + 26} ${-H / 2}`} fill={coat.dk} />
        ))}
        <CatLeg at={hind} target={toBody(p.feet[2])} front={false} far={false} tilt={p.tilt} coat={coat} />
        <CatLeg at={front} target={toBody(p.feet[3])} front far={false} tilt={p.tilt} coat={coat} />
        <g transform={`translate(${L / 2 - 14 + hx} ${-H * 0.3 + hy}) rotate(${hr})`}>
          <ellipse cx={-10} cy={8} rx={24} ry={26} fill={coat.main} />
          <path d="M -8 -24 L 0 -64 L 18 -30 Z" fill={coat.far} />
          <ellipse cx={14} cy={-6} rx={33} ry={27} fill={coat.main} />
          <path d="M 12 -28 L 28 -68 L 42 -24 Z" fill={coat.main} />
          <path d="M 20 -32 L 28 -56 L 35 -30 Z" fill={coat.dk} />
          <ellipse cx={42} cy={6} rx={19} ry={13} fill={coat.muzzle} />
          <path d="M 54 -6 L 64 -4 L 58 4 Z" fill={K.rustDk} />
          {p.eye === "wide" ? (
            <g>
              <circle cx={28} cy={-12} r={14} fill={K.creamLt} />
              <circle cx={32} cy={-12} r={5} fill={K.navy} />
            </g>
          ) : p.eye === "shut" ? (
            <path d="M 18 -12 Q 28 -4 38 -12" stroke={K.navy} strokeWidth={4} fill="none" strokeLinecap="round" />
          ) : (
            <g>
              <ellipse cx={29} cy={-12} rx={9} ry={7} fill="#e2b23c" />
              <rect x={28} y={-18} width={3.5} height={12} rx={1.5} fill={K.navy} />
              {p.eye === "smug" && <path d="M 18 -14 L 40 -16 L 40 -21 L 18 -21 Z" fill={coat.main} />}
            </g>
          )}
          <path d="M 50 8 L 82 2 M 50 12 L 84 14" stroke={K.navy} strokeWidth={2} />
          {p.meat && (
            <g transform={`translate(0 ${p.chew * 4})`}>
              <circle cx={62} cy={14} r={15} fill={K.meat} />
              <circle cx={57} cy={9} r={4} fill={K.ochreLt} opacity={0.6} />
              <path d="M 40 14 Q 52 22 50 26" stroke={coat.main} strokeWidth={8} fill="none" />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

/** Jalan/mengendap. ph = fase langkah (naik terus), low 0..1 = seberapa merunduk. */
export const catWalk = (x: number, y: number, face: 1 | -1, ph: number, low: number): CatPose => {
  const s = (o: number) => Math.sin(ph + o);
  const lift = (o: number) => Math.max(0, Math.cos(ph + o)) * 18;
  const L = 190;
  return {
    x,
    y,
    face,
    rise: 92 - low * 26 + Math.abs(s(0)) * 3,
    tilt: 0,
    len: L,
    feet: [
      [-L / 2 + 24 + s(0) * 26, -lift(0)],
      [L / 2 - 30 + s(Math.PI) * 26, -lift(Math.PI)],
      [-L / 2 + 30 + s(Math.PI) * 26, -lift(Math.PI)],
      [L / 2 - 24 + s(0) * 26, -lift(0)],
    ],
    head: [0, low * 22, low * 8],
    tail: [130 + s(0) * 10, -30 + s(1) * 20, -30 + s(2) * 25],
    eye: "n",
    meat: false,
    chew: 0,
  };
};

/** Lari kencang: dua gambar bergantian tiap 2 frame (rentang / kumpul), khas animasi terbatas. */
export const catGallop = (x: number, y: number, t: number, face: 1 | -1, meat = true): CatPose => {
  const p = catWalk(x, y, face, 0, 0.5);
  const g = Math.floor(t / 2) % 2;
  p.len = g ? 230 : 180;
  p.rise = g ? 74 : 84;
  p.feet = g
    ? [
        [-170, -10],
        [150, -6],
        [-150, -20],
        [170, -16],
      ]
    : [
        [-20, 0],
        [10, 0],
        [-6, 0],
        [26, 0],
      ];
  p.meat = meat;
  p.tail = [100, 0, 0];
  p.head = [4, 8, 0];
  return p;
};

/** Melompat: u 0..1 sepanjang lengkung (pakai arc()), down = fase turun/mendarat. */
export const catLeap = (x: number, y: number, face: 1 | -1, u: number, down: boolean, meat = true): CatPose => {
  const p = catWalk(x, y, face, 0, 0);
  p.tilt = down ? 22 : -28 + (18 + 28) * u;
  p.len = 220;
  p.rise = 80;
  p.feet = down
    ? [
        [-150, -30],
        [140, 20],
        [-130, -20],
        [160, 30],
      ]
    : [
        [-150, 20],
        [130, -40],
        [-130, 30],
        [150, -30],
      ];
  p.meat = meat;
  p.tail = [100, -10, -10];
  return p;
};

/** Duduk tegak, ekor mengibas pelan; meat = mengunyah sesuatu. */
export const catSit = (x: number, y: number, face: 1 | -1, t: number, eye: CatPose["eye"], meat: boolean): CatPose => {
  const chew = meat ? Math.floor(t / 4) % 2 : 0;
  return {
    x,
    y,
    face,
    rise: 70,
    tilt: -40,
    len: 170,
    feet: [
      [-40, 0],
      [44, 0],
      [-30, 0],
      [56, 0],
    ],
    head: [-6, -10, 34],
    tail: [40 + Math.sin(t * 0.25) * 25, 30 + Math.sin(t * 0.25 + 1) * 20, 20],
    eye,
    meat,
    chew,
  };
};

// ---------------- anak kucing ----------------
export type KitMode = "peek" | "mew" | "eat" | "look";
const KIT_COL: [string, string][] = [
  [K.ginger, K.gingerDk],
  [K.creamLt, K.ginger],
  ["#6c7180", "#474c5a"],
];
/** Anak kucing sederhana (badan lonjong + kepala bulat besar). i = 0..2 pilih warna. body=false: hanya kepala (mengintip). */
export const Kitten: React.FC<{ x: number; y: number; face: 1 | -1; i: number; mode: KitMode; t: number; body?: boolean }> = ({ x, y, face, i, mode, t, body = true }) => {
  const [col, dk] = KIT_COL[i];
  const bob = Math.floor((t + i * 2) / 4) % 2;
  const headY = mode === "eat" ? -34 + bob * 8 : -78;
  const headX = mode === "eat" ? 58 : 38;
  const tilt = mode === "eat" ? 26 : mode === "look" ? -10 + i * 6 : bob ? -8 : 6;
  const open = mode === "mew" && Math.floor((t + i * 3) / 6) % 2 === 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${face} 1)`}>
      {body && (
        <g>
          <path d={`M -44 -40 Q -90 ${-80 - bob * 10} -70 -120`} stroke={col} strokeWidth={12} fill="none" strokeLinecap="round" />
          <ellipse cx={0} cy={-34} rx={50} ry={30} fill={col} />
          <path d="M -20 -62 L -10 -40 L 0 -64 Z" fill={dk} />
          {[-30, -8, 18, 36].map((lx, k) => (
            <rect key={k} x={lx} y={-20} width={13} height={20} rx={6} fill={k % 2 ? dk : col} />
          ))}
        </g>
      )}
      <g transform={`translate(${headX} ${headY}) rotate(${tilt})`}>
        <path d="M -26 -14 L -22 -52 L -2 -24 Z" fill={col} />
        <path d="M 6 -26 L 22 -56 L 30 -16 Z" fill={col} />
        <path d="M 10 -28 L 21 -48 L 25 -22 Z" fill={dk} />
        <circle cx={0} cy={0} r={32} fill={col} />
        <ellipse cx={20} cy={10} rx={14} ry={10} fill={i === 1 ? K.cream : K.creamLt} />
        <circle cx={6} cy={-6} r={10} fill={K.creamLt} />
        <circle cx={9} cy={-5} r={6} fill={K.navy} />
        <circle cx={11} cy={-8} r={2} fill={K.creamLt} />
        <path d="M 28 4 L 34 6 L 30 10 Z" fill={K.rustDk} />
        {open ? <ellipse cx={26} cy={18} rx={6} ry={7} fill={K.mouth} /> : <path d="M 20 16 Q 26 20 32 16" stroke={K.navy} strokeWidth={3} fill="none" />}
      </g>
    </g>
  );
};
