/**
 * Tokoh SILUET (gaya ini tanpa wajah): sosok gelap bertepi cahaya dari arah benda langit, untuk skala dan emosi.
 * Satu <Siluet> = satu orang dengan TEPAT dua lengan dan dua kaki (jangan menumpuk dua Siluet di tempat sama).
 * (x, y) = titik di antara kedua telapak kaki (di tanah), h = tinggi badan px. Sudut dalam derajat dari arah bawah
 * (0 = lurus ke bawah, 90 = ke samping kanan layar, 180 = lurus ke atas, -90 = ke kiri).
 * Pose siap pakai di POSE; campur dua pose dengan mixPose(a, b, t). Tokoh harus beraksi tiap shot (menunjuk,
 * mengangkat tangan, melangkah, menoleh), bukan berdiri kaku.
 */
import React from "react";

export type Pose = {
  /** lengan kiri layar: bahu, siku (relatif lengan atas) */
  lA: number;
  lB: number;
  /** lengan kanan layar */
  rA: number;
  rB: number;
  /** kaki kiri / kanan: pinggul (deg), lutut (relatif) */
  lL: number;
  lK: number;
  rL: number;
  rK: number;
  /** condong badan (deg, + = ke kanan) dan tengok kepala (deg) */
  lean: number;
  head: number;
};

export const POSE: Record<"berdiri" | "menunjuk" | "takjub" | "melangkah" | "rentang", Pose> = {
  berdiri: { lA: -8, lB: 4, rA: 8, rB: -4, lL: -4, lK: 0, rL: 4, rK: 0, lean: 0, head: 0 },
  menunjuk: { lA: -10, lB: 8, rA: 140, rB: 5, lL: -6, lK: 0, rL: 6, rK: 0, lean: -3, head: -10 },
  takjub: { lA: -150, lB: -10, rA: 150, rB: 10, lL: -8, lK: 0, rL: 8, rK: 0, lean: 0, head: -18 },
  melangkah: { lA: 20, lB: 15, rA: -20, rB: 10, lL: -18, lK: 10, rL: 14, rK: -2, lean: 2, head: 0 },
  rentang: { lA: -100, lB: 0, rA: 100, rB: 0, lL: -10, lK: 0, rL: 10, rK: 0, lean: 0, head: -8 },
};

export const mixPose = (a: Pose, b: Pose, t: number): Pose => {
  const o = {} as Pose;
  (Object.keys(a) as (keyof Pose)[]).forEach((k) => {
    o[k] = a[k] + (b[k] - a[k]) * t;
  });
  return o;
};

const rad = (d: number) => (d * Math.PI) / 180;
/** Arah sudut-dari-bawah ke vektor layar. */
const dirv = (deg: number, len: number): [number, number] => [Math.sin(rad(deg)) * len, Math.cos(rad(deg)) * len];

export const Siluet: React.FC<{ x: number; y: number; h: number; pose: Pose; fill?: string; rim?: string; rimSide?: 1 | -1 }> = ({
  x,
  y,
  h,
  pose: p,
  fill = "#120818",
  rim = "#FFC9A0",
  rimSide = 1,
}) => {
  const u = h / 100; // satuan: tinggi 100
  const hip: [number, number] = [0, -48];
  const neck: [number, number] = [Math.sin(rad(p.lean)) * 32, -48 - Math.cos(rad(p.lean)) * 32];
  const shL: [number, number] = [neck[0] - 9, neck[1] + 3];
  const shR: [number, number] = [neck[0] + 9, neck[1] + 3];
  const limb = (from: [number, number], a: number, b: number, l1: number, l2: number) => {
    const d1 = dirv(a, l1);
    const j: [number, number] = [from[0] + d1[0], from[1] + d1[1]];
    const d2 = dirv(a + b, l2);
    const e: [number, number] = [j[0] + d2[0], j[1] + d2[1]];
    return `M${from[0]},${from[1]} L${j[0]},${j[1]} L${e[0]},${e[1]}`;
  };
  // kaki: pinggul -> lutut -> telapak; telapak kiri/kanan tetap dekat tanah
  const legL = limb([hip[0] - 5, hip[1]], p.lL, p.lK, 25, 24);
  const legR = limb([hip[0] + 5, hip[1]], p.rL, p.rK, 25, 24);
  const armL = limb(shL, p.lA, p.lB, 15, 14);
  const armR = limb(shR, p.rA, p.rB, 15, 14);
  const headC: [number, number] = [neck[0] + Math.sin(rad(p.lean + p.head * 0.3)) * 7, neck[1] - 8];
  const torso = `M${shL[0] - 2},${shL[1]} L${shR[0] + 2},${shR[1]} L${hip[0] + 8},${hip[1]} L${hip[0] - 8},${hip[1]} Z`;
  const body = (stroke: string, extra: number, o: number, dx = 0) => (
    <g transform={`translate(${dx} 0)`} opacity={o}>
      <path d={legL} stroke={stroke} strokeWidth={8.5 + extra} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={legR} stroke={stroke} strokeWidth={8.5 + extra} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={torso} fill={stroke} stroke={stroke} strokeWidth={6 + extra} strokeLinejoin="round" />
      <path d={armL} stroke={stroke} strokeWidth={6 + extra} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={armR} stroke={stroke} strokeWidth={6 + extra} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx={headC[0]} cy={headC[1]} r={7.5 + extra / 2} fill={stroke} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${u})`}>
      {/* bayangan memanjang di tanah */}
      <ellipse cx={-rimSide * 18} cy={1} rx={30} ry={3} fill="#000" opacity={0.35} />
      {/* tepi cahaya: salinan bergeser sedikit ke arah sumber cahaya, lalu badan gelap menimpanya */}
      {body(rim, 0, 0.85, rimSide * 1.6)}
      {body(fill, 0, 1)}
    </g>
  );
};
