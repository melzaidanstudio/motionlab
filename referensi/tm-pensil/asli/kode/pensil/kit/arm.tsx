/**
 * Lengan berartikulasi untuk tokoh pensil: bahu -> siku -> pergelangan, bentuk meruncing (deltoid, lengan bawah
 * menggembung di bawah siku), tonjolan siku di sisi luar tekukan dan lipatan di sisi dalam, arsiran lintas-kontur
 * di sisi gelap, lengan baju pendek dengan keliman melengkung, garis bantu sendi samar, lalu tangan (hand.tsx).
 */
import React from "react";
import { Hand, HandPose } from "./hand";
import { FormHatch, GuideEllipse, Line, PaperFill } from "./marks";
import { P, spline } from "./pencil";

export type Arm = {
  /** titik siku dan pergelangan dalam koordinat lokal kepala (pakai `ikElbow` supaya panjang lengan tetap) */
  elbow: P;
  hand: P;
  /** kompatibel lama: grip = pose "grip" */
  grip?: boolean;
  /** pose tangan: open, relax, grip, hook (lihat hand.tsx) */
  pose?: HandPose;
  /** 0..1 seberapa erat jari menekuk */
  curl?: number;
  /** tekuk pergelangan (radian) relatif arah lengan bawah */
  wristBend?: number;
  /** sisi ibu jari dipaksa (-1/1); default mengikuti sisi lengan */
  thumb?: number;
  /** punggung tangan digambar? false = tertutup benda, hanya jari */
  palm?: boolean;
  /** lengan baju pendek di lengan atas (default true) */
  sleeve?: boolean;
};

/** Panjang lengan atas dan bawah standar tokoh (unit lokal kepala). */
export const UPPER = 172;
export const FORE = 158;

/**
 * Siku dari bahu dan pergelangan dengan panjang ruas tetap (IK dua ruas).
 * `bend` 1/-1 memilih ke sisi mana siku menonjol (normal kiri/kanan arah bahu->pergelangan).
 */
export const ikElbow = (shoulder: P, wrist: P, bend: number, l1 = UPPER, l2 = FORE): P => {
  const dx = wrist[0] - shoulder[0];
  const dy = wrist[1] - shoulder[1];
  const d0 = Math.hypot(dx, dy) || 1;
  const d = Math.min(d0, l1 + l2 - 2);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const ux = dx / d0;
  const uy = dy / d0;
  return [shoulder[0] + ux * a - uy * h * bend, shoulder[1] + uy * a + ux * h * bend];
};

const prof = (pr: readonly (readonly [number, number])[], t: number): number => {
  for (let i = 1; i < pr.length; i++) {
    if (t <= pr[i][0]) {
      const [t0, w0] = pr[i - 1];
      const [t1, w1] = pr[i];
      return w0 + ((w1 - w0) * (t - t0)) / (t1 - t0 || 1);
    }
  }
  return pr[pr.length - 1][1];
};
/** setengah lebar lengan atas: bulatan bahu, deltoid, menyempit ke siku */
const UPPER_W = [[0, 30], [0.2, 31], [0.5, 25], [0.8, 21.5], [1, 20]] as const;
/** lengan bawah: menggembung di bawah siku, meruncing ke pergelangan */
const FORE_W = [[0, 20], [0.22, 22.5], [0.55, 18.5], [0.85, 15], [1, 14]] as const;

/** sisi gelap (1 = normal kiri) untuk ruas berarah (dx, dy) dengan cahaya dari sisi layar `lightSide` */
const shadowSide = (dx: number, dy: number, lightSide: number): number => {
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L;
  const ny = dx / L;
  if (Math.abs(nx) < 0.3) return ny > 0 ? 1 : -1; // ruas mendatar: bawahnya gelap
  return nx * lightSide < 0 ? 1 : -1;
};

type ArmDrawProps = {
  from: P;
  arm: Arm;
  seed: string;
  lw: number;
  amp: number;
  sp: number;
  shade: number;
  side: -1 | 1;
  lightSide: number;
  guides: boolean;
};

export const ArmDraw: React.FC<ArmDrawProps> = ({ from, arm, seed, lw, amp, sp, shade, side, lightSide, guides }) => {
  const { elbow: E, hand: W } = arm;
  const S = from;
  const pose: HandPose = arm.pose ?? (arm.grip ? "grip" : "open");
  const sleeve = arm.sleeve ?? true;
  const d1x = E[0] - S[0];
  const d1y = E[1] - S[1];
  const l1 = Math.hypot(d1x, d1y) || 1;
  const d2x = W[0] - E[0];
  const d2y = W[1] - E[1];
  const l2 = Math.hypot(d2x, d2y) || 1;
  const u1: P = [d1x / l1, d1y / l1];
  const u2: P = [d2x / l2, d2y / l2];
  const n1: P = [-u1[1], u1[0]];
  const n2: P = [-u2[1], u2[0]];
  const cross = u1[0] * u2[1] - u1[1] * u2[0];
  const dot = u1[0] * u2[0] + u1[1] * u2[1];
  const bendAmt = Math.min(1, Math.acos(Math.max(-1, Math.min(1, dot))) / 1.6);
  const inner = cross >= 0 ? 1 : -1; // sisi dalam tekukan (1 = normal kiri)
  let nE: P = [n1[0] + n2[0], n1[1] + n2[1]];
  const nEl = Math.hypot(nE[0], nE[1]);
  nE = nEl < 0.2 ? n1 : [nE[0] / nEl, nE[1] / nEl];
  const wE = 20;

  const A: P[] = [];
  const B: P[] = [];
  [0, 0.2, 0.5, 0.8].forEach((t) => {
    const c: P = [S[0] + d1x * t, S[1] + d1y * t];
    const w = prof(UPPER_W, t);
    A.push([c[0] + n1[0] * w, c[1] + n1[1] * w]);
    B.push([c[0] - n1[0] * w, c[1] - n1[1] * w]);
  });
  // siku: sisi luar menonjol (tulang siku), sisi dalam melipat
  const outerW = wE + 4 + bendAmt * 7;
  const innerW = wE * (1 - bendAmt * 0.3);
  const wA = inner === 1 ? innerW : outerW;
  const wB = inner === -1 ? innerW : outerW;
  A.push([E[0] + nE[0] * wA, E[1] + nE[1] * wA]);
  B.push([E[0] - nE[0] * wB, E[1] - nE[1] * wB]);
  [0.22, 0.55, 0.85, 1].forEach((t) => {
    const c: P = [E[0] + d2x * t, E[1] + d2y * t];
    const w = prof(FORE_W, t);
    A.push([c[0] + n2[0] * w, c[1] + n2[1] * w]);
    B.push([c[0] - n2[0] * w, c[1] - n2[1] * w]);
  });
  const shape: P[] = [...A, ...B.slice().reverse()];
  const s1 = shadowSide(d1x, d1y, lightSide);
  const s2 = shadowSide(d2x, d2y, lightSide);
  const amt = 0.2 + shade * 0.48;

  // lengan baju pendek: menutup 0..0.46 lengan atas, sedikit lebih lebar, keliman melengkung (penampang)
  const tH = 0.4;
  const cH: P = [S[0] + d1x * tH, S[1] + d1y * tH];
  const wH = prof(UPPER_W, tH) + 5;
  const q = (t: number, k: number, extra: number): P => {
    const w = prof(UPPER_W, t) + extra;
    return [S[0] + d1x * t + n1[0] * w * k, S[1] + d1y * t + n1[1] * w * k];
  };
  const sleeveShape: P[] = [
    [S[0] + n1[0] * 33 - u1[0] * 6, S[1] + n1[1] * 33 - u1[1] * 6],
    q(0.2, 1, 5),
    [cH[0] + n1[0] * wH, cH[1] + n1[1] * wH],
    [cH[0] + u1[0] * 9, cH[1] + u1[1] * 9],
    [cH[0] - n1[0] * wH, cH[1] - n1[1] * wH],
    q(0.2, -1, 5),
    [S[0] - n1[0] * 33 - u1[0] * 6, S[1] - n1[1] * 33 - u1[1] * 6],
  ];
  const hem: P[] = [
    sleeveShape[2],
    [cH[0] + u1[0] * 8 + n1[0] * wH * 0.55, cH[1] + u1[1] * 8 + n1[1] * wH * 0.55],
    sleeveShape[3],
    [cH[0] + u1[0] * 7 - n1[0] * wH * 0.6, cH[1] + u1[1] * 7 - n1[1] * wH * 0.6],
    sleeveShape[4],
  ];
  const handDir = Math.atan2(u2[1], u2[0]) + (arm.wristBend ?? 0);
  const thumbSide = arm.thumb ?? side;
  // lipatan siku
  const ci = (k: number, along: number): P => [E[0] + nE[0] * inner * innerW * k + u2[0] * along, E[1] + nE[1] * inner * innerW * k + u2[1] * along];
  const co = (k: number, a1: number, a2: number): P => [E[0] - nE[0] * inner * outerW * k + u1[0] * a1 + u2[0] * a2, E[1] - nE[1] * inner * outerW * k + u1[1] * a1 + u2[1] * a2];

  return (
    <g>
      <PaperFill shape={shape} />
      <FormHatch axis={[S, E]} width={(t) => prof(UPPER_W, t)} side={s1} amount={amt} seed={seed + "uh"} spacing={sp * 0.95} w={lw * 0.45} dark={0.7} bow={0.5} clip={shape} />
      <FormHatch axis={[E, W]} width={(t) => prof(FORE_W, t)} side={s2} amount={amt} seed={seed + "fh"} spacing={sp * 0.95} w={lw * 0.45} dark={0.7} bow={0.5} clip={shape} />
      <Line pts={spline(A, 4)} seed={seed + "lA"} w={lw} amp={amp * 0.7} />
      <Line pts={spline(B, 4)} seed={seed + "lB"} w={lw} amp={amp * 0.7} />
      {bendAmt > 0.15 && (
        <g>
          <Line pts={[ci(0.95, 0), ci(0.4, 7)]} seed={seed + "crease"} w={lw * 0.6} dark={0.6} amp={amp * 0.4} step={6} />
          <Line pts={spline([co(0.95, -12, 0), co(0.72, 0, 0), co(0.88, 0, 12)], 4)} seed={seed + "olec"} w={lw * 0.4} dark={0.4} amp={amp * 0.3} step={6} />
        </g>
      )}
      {guides && (
        <g>
          <GuideEllipse cx={E[0]} cy={E[1]} rx={wE + 4} ry={wE + 4} dark={0.1} />
          <GuideEllipse cx={W[0]} cy={W[1]} rx={17} ry={17} dark={0.1} />
          <Line pts={[S, E, W]} seed={seed + "axis"} w={lw * 0.3} dark={0.1} amp={amp * 0.5} />
        </g>
      )}
      {sleeve && (
        <g>
          <PaperFill shape={sleeveShape} />
          <FormHatch axis={[[S[0] - u1[0] * 22, S[1] - u1[1] * 22], cH]} width={() => wH} side={s1} amount={amt + 0.08} seed={seed + "slh"} spacing={sp} w={lw * 0.45} dark={0.7} bow={0.6} clip={sleeveShape} />
          <Line pts={spline(sleeveShape.slice(0, 4), 4)} seed={seed + "sl1"} w={lw * 0.9} amp={amp * 0.6} />
          <Line pts={spline(sleeveShape.slice(3), 4)} seed={seed + "sl2"} w={lw * 0.9} amp={amp * 0.6} />
          <Line pts={spline(hem, 4)} seed={seed + "slhem"} w={lw * 0.7} dark={0.7} amp={amp * 0.4} />
          <Line pts={[q(0.06, -0.5, 0), q(0.4, -0.15, 0)]} seed={seed + "slf"} w={lw * 0.45} dark={0.45} amp={amp * 0.4} />
        </g>
      )}
      <Hand at={W} dir={handDir} pose={pose} size={1.08} seed={seed + "h"} lw={lw} shade={shade} side={thumbSide} lightSide={lightSide} palm={arm.palm ?? true} guides={guides} curl={arm.curl ?? 1} />
    </g>
  );
};

/**
 * Lengan yang meraih titik: pergelangan dijepit ke jangkauan lengan, siku dari IK, lalu pergelangan ditekuk supaya
 * jari menghadap `dirWanted` (radian, arah layar lokal). Pakai ini di cerita, jangan menebak titik siku.
 */
export const reachArm = (shoulder: P, wrist: P, bend: number, dirWanted: number, extra: Partial<Arm> = {}): Arm => {
  const dx = wrist[0] - shoulder[0];
  const dy = wrist[1] - shoulder[1];
  const d = Math.hypot(dx, dy) || 1;
  const max = UPPER + FORE - 6;
  const w: P = d > max ? [shoulder[0] + (dx / d) * max, shoulder[1] + (dy / d) * max] : wrist;
  const elbow = ikElbow(shoulder, w, bend);
  const fore = Math.atan2(w[1] - elbow[1], w[0] - elbow[0]);
  let wb = dirWanted - fore;
  while (wb > Math.PI) wb -= Math.PI * 2;
  while (wb < -Math.PI) wb += Math.PI * 2;
  // pergelangan manusia tidak menekuk lebih dari ~80 derajat
  wb = Math.max(-1.4, Math.min(1.4, wb));
  return { elbow, hand: w, wristBend: wb, ...extra };
};
