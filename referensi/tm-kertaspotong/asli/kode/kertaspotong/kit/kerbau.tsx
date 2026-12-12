/**
 * Kerbau (pola hewan berkaki empat). Asal (0,0) = tanah di bawah tengah badan, menghadap KANAN (+x).
 * Menghadap kiri: bungkus dengan scale(-s s) dan pakai kerbauToWorld(..., flip=-1) untuk titik dunia.
 *  - walk: fase langkah (mis. f*0.18 saat berjalan, tetap saat diam). Kaki tetap EMPAT: dua jauh (gelap, di belakang
 *    badan) dan dua dekat (di depan badan). Jangan menambah kaki untuk "gerak".
 *  - head: sudut kepala dari leher. 0 = lurus, 30-40 = merumput/menunduk, -12 = kaget mendongak.
 *  - blink 0..1, ear (kibasan telinga -1..1), tail (ayunan ekor -1..1).
 *  - children (opsional) digambar di ruang kepala, misalnya benda yang tersangkut di tanduk: taruh di HORN_TIP.
 * Badan kira-kira x -175..150, y -235..0; kepala menjulur sampai x ~260.
 */
import React from "react";
import { LAND } from "./palette";
import { P, rot } from "./util";

/** Pangkal leher (sumbu putar kepala) dan ujung tanduk dekat, dalam koordinat kepala. */
export const NECK: P = { x: 128, y: -168 };
export const HORN_TIP: P = { x: -128, y: -46 };

/** Titik di ruang kepala -> dunia, untuk kerbau di translate(x y) scale(flip*s, s) dengan sudut kepala head. */
export const kerbauToWorld = (pt: P, at: { x: number; y: number; s: number; flip?: number; head: number }): P => {
  const local = rot({ x: NECK.x + pt.x, y: NECK.y + pt.y }, NECK, at.head);
  return { x: at.x + (at.flip ?? 1) * at.s * local.x, y: at.y + at.s * local.y };
};

const Leg: React.FC<{ hip: P; swing: number; lift: number; color: string }> = ({ hip, swing, lift, color }) => {
  const len = 118 - lift;
  const r = (swing * Math.PI) / 180;
  const foot = { x: hip.x + Math.sin(r) * len, y: hip.y + Math.cos(r) * len };
  const k = { x: hip.x + Math.sin(r) * len * 0.55 + 4, y: hip.y + Math.cos(r) * len * 0.55 };
  return (
    <g>
      <path
        d={`M ${hip.x - 19} ${hip.y} L ${hip.x + 19} ${hip.y} L ${k.x + 13} ${k.y} L ${foot.x + 11} ${foot.y - 10} L ${foot.x - 11} ${foot.y - 10} L ${k.x - 14} ${k.y} Z`}
        fill={color}
      />
      <path d={`M ${foot.x - 13} ${foot.y - 14} L ${foot.x + 14} ${foot.y - 14} L ${foot.x + 16} ${foot.y} L ${foot.x - 13} ${foot.y} Z`} fill="#2F3338" />
    </g>
  );
};

export const Kerbau: React.FC<{ walk?: number; head?: number; blink?: number; ear?: number; tail?: number; children?: React.ReactNode }> = ({
  walk = 0,
  head = 0,
  blink = 0,
  ear = 0,
  tail = 0,
  children,
}) => {
  const step = (off: number) => Math.sin(walk + off) * 14;
  const lift = (off: number) => Math.max(0, Math.cos(walk + off)) * 10 * (walk === 0 ? 0 : 1);
  const bob = walk === 0 ? 0 : Math.abs(Math.sin(walk)) * -4;
  return (
    <g transform={`translate(0 ${bob.toFixed(2)})`}>
      {/* kaki jauh (gelap, di belakang badan) */}
      <Leg hip={{ x: 70, y: -112 }} swing={-step(Math.PI)} lift={lift(Math.PI)} color={LAND.buffaloDark} />
      <Leg hip={{ x: -142, y: -112 }} swing={-step(0)} lift={lift(0)} color={LAND.buffaloDark} />
      {/* ekor */}
      <g transform={`rotate(${(tail * 12).toFixed(2)} -168 -200)`}>
        <path d="M -168 -204 C -186 -170 -190 -130 -186 -96 L -178 -96 C -180 -130 -176 -170 -160 -200 Z" fill={LAND.buffaloDark} />
        <path d="M -192 -100 C -196 -84 -186 -70 -178 -66 C -174 -78 -172 -92 -176 -102 Z" fill="#2F3338" />
      </g>
      {/* badan */}
      <path
        d="M -172 -190 C -170 -224 -120 -236 -40 -232 C 30 -230 80 -250 118 -228 C 150 -210 156 -170 150 -130 C 146 -100 120 -92 90 -94 C 30 -98 -40 -92 -100 -96 C -150 -98 -176 -120 -176 -150 Z"
        fill={LAND.buffalo}
      />
      <path d="M -150 -112 C -90 -104 40 -106 120 -104 C 110 -96 70 -92 40 -94 C -30 -96 -100 -94 -150 -112 Z" fill={LAND.buffaloBelly} />
      <path d="M -120 -214 C -60 -222 20 -220 80 -236" stroke="#6E7880" strokeWidth={5} fill="none" strokeLinecap="round" />
      {/* kaki dekat */}
      <Leg hip={{ x: 96, y: -110 }} swing={step(0)} lift={lift(0)} color={LAND.buffalo} />
      <Leg hip={{ x: -122, y: -110 }} swing={step(Math.PI)} lift={lift(Math.PI)} color={LAND.buffalo} />
      {/* kepala (berputar di NECK) */}
      <g transform={`translate(${NECK.x} ${NECK.y}) rotate(${head.toFixed(2)})`}>
        {/* tanduk jauh: sedikit bergeser, lebih gelap */}
        <path d="M 18 -30 C -26 -74 -96 -82 -120 -52 C -96 -64 -40 -56 4 -18 Z" fill={LAND.hornDark} transform="translate(12 -6)" />
        <path d="M -6 -40 C 30 -50 80 -30 104 6 C 116 24 110 44 92 50 C 60 56 20 40 -8 24 C -24 12 -24 -26 -6 -40 Z" fill={LAND.buffalo} />
        <path d="M 74 4 C 92 4 112 16 112 30 C 112 46 100 52 86 50 C 72 48 64 36 64 24 C 64 12 68 6 74 4 Z" fill="#8F8C90" />
        <ellipse cx={98} cy={26} rx={4} ry={3} fill="#3E4248" />
        {/* mata */}
        <ellipse cx={42} cy={-10} rx={8} ry={Math.max(0.8, 8 * (1 - blink))} fill="#F2EDE2" />
        {blink < 0.6 && <circle cx={45} cy={-10} r={4.6} fill="#23262B" />}
        <path d={`M 32 ${-18 + blink * 6} Q 42 ${-23 + blink * 9} 52 ${-17 + blink * 6}`} stroke="#3B4248" strokeWidth={3} fill="none" strokeLinecap="round" />
        {/* telinga */}
        <g transform={`rotate(${(ear * 18).toFixed(2)} 4 -6)`}>
          <path d="M 4 -8 C -16 -6 -36 4 -44 16 C -28 18 -8 10 6 2 Z" fill={LAND.buffaloDark} />
        </g>
        {/* tanduk dekat: bulan sabit melengkung ke belakang */}
        <path d="M 14 -36 C -26 -82 -98 -86 -130 -48 C -100 -62 -44 -60 0 -20 Z" fill={LAND.horn} />
        <path d="M 0 -26 C -40 -60 -90 -64 -118 -50" stroke={LAND.hornDark} strokeWidth={4} fill="none" />
        {children}
      </g>
    </g>
  );
};
