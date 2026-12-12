import React from "react";
import { random } from "remotion";
import { C } from "./palette";
import { along, Bone, ik2, RigRoot, Shaded, Stroke } from "./rig";
import { Blob, capsule, ellipse, Piece } from "./shapes";
import { Hand, HandPose } from "./hands";
import { Face, FaceFeatures } from "./face";

/**
 * CharacterRig: tokoh kartun 2D bertulang.
 * Hierarki: pinggul (akar) -> badan (condong) -> leher -> kepala ; badan -> bahu -> lengan atas -> siku -> lengan bawah -> tangan
 *           pinggul -> paha -> lutut -> betis -> telapak kaki (selalu rata tanah).
 * Tokoh menghadap +x di ruang lokal; `facing=-1` mencerminkan seluruh tokoh.
 * Kaki otomatis menapak tanah (`y` = garis tanah) kecuali `sit` (maka `y` = titik duduk / pinggul).
 */

export type ArmPose = { sh: number; el: number; wr?: number; hand: HandPose };
export type LegPose = { hip: number; knee: number };
export type Pose = {
  lean: number; // badan condong ke depan (+) / belakang (-)
  head: number; // kepala mengangguk (+) / mendongak (-)
  armN: ArmPose; // lengan dekat kamera
  armF: ArmPose; // lengan jauh
  legN: LegPose;
  legF: LegPose;
  bob?: number; // turun-naik tambahan (satuan lokal, + = turun)
  sq?: number; // squash & stretch: 1 normal, <1 gepeng, >1 memanjang (volume tetap)
};

export type Outfit = {
  top: string; topShade: string; topRim: string;
  sleeve: "long" | "short";
  bottom: string; bottomShade: string;
  shoe: string; shoeShade: string;
};

export type Design = {
  id: string;
  torsoLen: number;
  torso: string; // path badan (ruang pinggul, atas = -y)
  shN: readonly [number, number];
  shF: readonly [number, number];
  upper: number; fore: number;
  hipN: readonly [number, number];
  hipF: readonly [number, number];
  thigh: number; shin: number;
  armR: number; legR: number;
  neck: readonly [number, number];
  headC: readonly [number, number];
  outfit: Outfit;
  hair: "helmet" | "sidepart";
  glasses?: boolean;
  mustache?: boolean;
  extras?: "ojek" | "bag";
};

const SOLE = 16;

// ---------------- desain tokoh ----------------

/** Dodi: pengemudi ojek, gempal, jaket biru dengan strip kuning, helm berkaca. */
export const DODI: Design = {
  id: "dodi",
  torsoLen: 150,
  torso: "M-42 16 Q-50 -60 -42 -122 Q-34 -152 2 -154 Q38 -152 46 -122 Q54 -60 46 16 Q2 26 -42 16Z",
  shN: [16, -126], shF: [-22, -130],
  upper: 64, fore: 60,
  hipN: [10, 0], hipF: [-14, -2],
  thigh: 70, shin: 66,
  armR: 15, legR: 18,
  neck: [4, -150],
  headC: [6, -62],
  outfit: { top: C.jacket, topShade: C.jacketShade, topRim: C.jacketRim, sleeve: "long", bottom: C.pants, bottomShade: C.pantsShade, shoe: C.shoe, shoeShade: C.shoeShade },
  hair: "helmet",
  mustache: true,
  extras: "ojek",
};

/** Budi: penumpang, tinggi kurus, kacamata bulat, kemeja koral lengan pendek, tas selempang. */
export const BUDI: Design = {
  id: "budi",
  torsoLen: 160,
  torso: "M-34 14 Q-40 -60 -36 -132 Q-28 -162 2 -164 Q32 -162 38 -132 Q44 -60 38 14 Q2 22 -34 14Z",
  shN: [14, -136], shF: [-20, -140],
  upper: 68, fore: 62,
  hipN: [9, 0], hipF: [-12, -2],
  thigh: 80, shin: 76,
  armR: 12, legR: 15,
  neck: [4, -160],
  headC: [6, -62],
  outfit: { top: C.shirt, topShade: C.shirtShade, topRim: C.shirtRim, sleeve: "short", bottom: C.khaki, bottomShade: C.khakiShade, shoe: C.shoe, shoeShade: C.shoeShade },
  hair: "sidepart",
  glasses: true,
  extras: "bag",
};

// ---------------- pustaka pose ----------------

const arm = (sh: number, el: number, hand: HandPose, wr = 0): ArmPose => ({ sh, el, hand, wr });
const leg = (hip: number, knee: number): LegPose => ({ hip, knee });

export const POSES = {
  stand: { lean: 0, head: 0, armN: arm(8, 12, "open"), armF: arm(-6, 14, "open"), legN: leg(4, 2), legF: leg(-4, 2) },
  wave: { lean: -2, head: -4, armN: arm(150, 30, "spread", -10), armF: arm(-6, 14, "open"), legN: leg(4, 2), legF: leg(-4, 2) },
  surprised: { lean: -8, head: -8, armN: arm(16, 140, "spread", -20), armF: arm(4, 140, "spread", -20), legN: leg(6, 4), legF: leg(-8, 4) },
  point: { lean: 6, head: 0, armN: arm(88, 4, "point"), armF: arm(-8, 18, "open"), legN: leg(10, 4), legF: leg(-8, 2) },
  shh: { lean: 4, head: 6, armN: arm(30, 140, "point", 10), armF: arm(20, 100, "spread"), legN: leg(4, 2), legF: leg(-4, 2) },
  scratch: { lean: -2, head: 8, armN: arm(-8, 18, "open"), armF: arm(150, 120, "open"), legN: leg(2, 2), legF: leg(-6, 2) },
  laugh: { lean: -10, head: -14, armN: arm(18, 110, "open"), armF: arm(10, 110, "open"), legN: leg(8, 4), legF: leg(-8, 4) },
  bellyLaugh: { lean: 16, head: 10, armN: arm(30, 100, "open"), armF: arm(26, 96, "open"), legN: leg(10, 14), legF: leg(-6, 14) },
  bumpWind: { lean: -6, head: -2, armN: arm(-30, 120, "fist"), armF: arm(-6, 20, "open"), legN: leg(4, 4), legF: leg(-8, 4) },
  bumpHit: { lean: 10, head: 4, armN: arm(78, 8, "fist"), armF: arm(-14, 22, "open"), legN: leg(12, 6), legF: leg(-12, 4) },
  ride: { lean: 10, head: -4, armN: arm(60, 30, "grip"), armF: arm(60, 30, "grip"), legN: leg(80, 90), legF: leg(76, 90) },
  phone: { lean: 6, head: 18, armN: arm(24, 96, "grip", 30), armF: arm(-6, 14, "open"), legN: leg(4, 2), legF: leg(-4, 2) },
} satisfies Record<string, Pose>;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mixArm = (a: ArmPose, b: ArmPose, t: number): ArmPose => ({
  sh: lerp(a.sh, b.sh, t), el: lerp(a.el, b.el, t), wr: lerp(a.wr ?? 0, b.wr ?? 0, t), hand: t < 0.5 ? a.hand : b.hand,
});
const mixLeg = (a: LegPose, b: LegPose, t: number): LegPose => ({ hip: lerp(a.hip, b.hip, t), knee: lerp(a.knee, b.knee, t) });

/** Campur dua pose (t 0..1). Tangan berganti bentuk di tengah jalan. */
export const mixPose = (a: Pose, b: Pose, t: number): Pose => ({
  lean: lerp(a.lean, b.lean, t), head: lerp(a.head, b.head, t),
  armN: mixArm(a.armN, b.armN, t), armF: mixArm(a.armF, b.armF, t),
  legN: mixLeg(a.legN, b.legN, t), legF: mixLeg(a.legF, b.legF, t),
  bob: lerp(a.bob ?? 0, b.bob ?? 0, t), sq: lerp(a.sq ?? 1, b.sq ?? 1, t),
});

/**
 * Siklus jalan. phase dalam putaran (0..1 = satu langkah kiri+kanan).
 * Kaki berayun bergantian, lutut menekuk saat kaki terangkat, lengan berayun berlawanan, badan naik-turun.
 */
export const walkPose = (phase: number, base: Pose = POSES.stand): Pose => {
  const p = phase * Math.PI * 2;
  const s = Math.sin(p);
  const liftN = Math.max(0, Math.cos(p)) * 34;
  const liftF = Math.max(0, -Math.cos(p)) * 34;
  return {
    ...base,
    lean: 6,
    head: -2 + Math.sin(p * 2) * 2,
    legN: { hip: 24 * s + liftN * 0.3, knee: 6 + liftN },
    legF: { hip: -24 * s + liftF * 0.3, knee: 6 + liftF },
    armN: { ...base.armN, sh: -22 * s, el: 18 + 8 * Math.max(0, -s) },
    armF: { ...base.armF, sh: 22 * s, el: 18 + 8 * Math.max(0, s) },
    sq: 1 + Math.cos(p * 2) * 0.02,
  };
};

// ---------------- kinematika ----------------

export type CharProps = {
  design: Design;
  x: number;
  y: number;
  scale?: number;
  facing?: 1 | -1;
  pose: Pose;
  face?: Face;
  frame: number;
  seed?: string;
  sit?: boolean;
  layer?: "all" | "back" | "front" | "hand"; // "hand" = hanya tangan dekat (digambar lagi di atas benda yang dipegang)
  /** sasaran pergelangan tangan di DUNIA (IK menggantikan sudut lengan) */
  ikN?: readonly [number, number];
  ikF?: readonly [number, number];
  /** sasaran pergelangan kaki di DUNIA (mis. pijakan motor) */
  footN?: readonly [number, number];
  footF?: readonly [number, number];
  /** benda di tangan, digambar di ruang tangan (pergelangan = 0,0, tangan ke +y) */
  holdN?: React.ReactNode;
  holdF?: React.ReactNode;
  /** benda di depan/belakang tangan: true = benda di atas tangan */
  holdNOver?: boolean;
  visor?: number; // 0 kaca helm turun, 1 terangkat
  blinkOff?: boolean;
  helmet?: boolean; // pakai helm (untuk tokoh yang biasanya tanpa helm)
};

type Solved = {
  sx: number; sy: number; root: number; lean: number;
  shN: number; elN: number; shF: number; elF: number;
  legN: LegPose; legF: LegPose;
};

const rotPt = (x: number, y: number, deg: number): [number, number] => {
  const a = (deg * Math.PI) / 180;
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
};

const legEnd = (d: Design, hipPt: readonly [number, number], l: LegPose) => {
  const k = along(hipPt[0], hipPt[1], d.thigh, l.hip);
  const a = along(k[0], k[1], d.shin, l.hip - l.knee);
  return { k, a };
};

/** Hitung sudut akhir (termasuk IK) dan posisi akar. Dipakai render dan query. */
export const solve = (p: CharProps): Solved => {
  const d = p.design;
  const s = p.scale ?? 1;
  const f = p.facing ?? 1;
  const q = p.pose.sq ?? 1;
  const sx = 1 / Math.sqrt(q), sy = q;
  let legN = p.pose.legN, legF = p.pose.legF;
  let root: number;
  if (p.sit) {
    root = 0;
    const toLocal = (w: readonly [number, number]): [number, number] => [((w[0] - p.x) / (s * sx)) * f, (w[1] - p.y) / (s * sy)];
    if (p.footN) { const t = toLocal(p.footN); const r = ik2(d.hipN[0], d.hipN[1], t[0], t[1], d.thigh, d.shin, -1); legN = { hip: r.a1, knee: r.a2 }; }
    if (p.footF) { const t = toLocal(p.footF); const r = ik2(d.hipF[0], d.hipF[1], t[0], t[1], d.thigh, d.shin, -1); legF = { hip: r.a1, knee: r.a2 }; }
  } else {
    const yN = legEnd(d, d.hipN, legN).a[1];
    const yF = legEnd(d, d.hipF, legF).a[1];
    root = -(Math.max(yN, yF) + SOLE);
  }
  root += p.pose.bob ?? 0;
  const lean = p.pose.lean;
  const toHip = (w: readonly [number, number]): [number, number] => [((w[0] - p.x) / (s * sx)) * f, (w[1] - p.y) / (s * sy) - root];
  const armIK = (w: readonly [number, number] | undefined, sh: readonly [number, number], a: ArmPose) => {
    if (!w) return { sh: a.sh, el: a.el };
    const t = toHip(w);
    const S = rotPt(sh[0], sh[1], lean);
    const r = ik2(S[0], S[1], t[0], t[1], d.upper, d.fore, 1);
    return { sh: r.a1 + lean, el: r.a2 };
  };
  const n = armIK(p.ikN, d.shN, p.pose.armN);
  const fa = armIK(p.ikF, d.shF, p.pose.armF);
  return { sx, sy, root, lean, shN: n.sh, elN: n.el, shF: fa.sh, elF: fa.el, legN, legF };
};

/** Titik-titik dunia tokoh: mulut (untuk ekor balon), pusat kepala, pergelangan. */
export const query = (p: CharProps) => {
  const d = p.design;
  const s = p.scale ?? 1;
  const f = p.facing ?? 1;
  const r = solve(p);
  const toWorld = (lx: number, ly: number): [number, number] => [p.x + f * s * r.sx * lx, p.y + s * r.sy * (ly + r.root)];
  const inTorso = (x: number, y: number) => rotPt(x, y, r.lean);
  const neck = inTorso(d.neck[0], d.neck[1]);
  const hc = rotPt(d.headC[0], d.headC[1], r.lean + p.pose.head);
  const headC: [number, number] = [neck[0] + hc[0], neck[1] + hc[1]];
  const mo = rotPt(28, 40, r.lean + p.pose.head);
  const wrist = (sh: readonly [number, number], a: number, e: number) => {
    const E = along(sh[0], sh[1], d.upper, a);
    const W = along(E[0], E[1], d.fore, a + e);
    return inTorso(W[0], W[1]);
  };
  const wN = wrist(d.shN, r.shN, r.elN);
  const wF = wrist(d.shF, r.shF, r.elF);
  return {
    head: toWorld(headC[0], headC[1]),
    mouth: toWorld(headC[0] + mo[0], headC[1] + mo[1]),
    wristN: toWorld(wN[0], wN[1]),
    wristF: toWorld(wF[0], wF[1]),
    shoulderN: (() => { const q = inTorso(d.shN[0], d.shN[1]); return toWorld(q[0], q[1]); })(),
    top: toWorld(headC[0], headC[1] - 80),
    /** titik di ruang badan (pinggul = 0,0, ikut condong) */
    torsoAt: (lx: number, ly: number) => { const q = inTorso(lx, ly); return toWorld(q[0], q[1]); },
    /** titik di ruang pinggul (tidak ikut condong), mis. paha */
    hipAt: (lx: number, ly: number) => toWorld(lx, ly),
  };
};

// ---------------- gambar ----------------

const blinkOpen = (frame: number, seed: string): number => {
  // kedip tiap 70-120 frame, 5 frame: 1 .4 0 .4 1
  let t = 12 + random(`${seed}-b0`) * 40;
  let i = 0;
  while (t + 5 < frame) {
    i++;
    t += 70 + random(`${seed}-b${i}`) * 50;
  }
  const k = frame - t;
  if (k < 0 || k > 4) return 1;
  return [1, 0.35, 0, 0.35, 1][Math.floor(k)];
};

const Arm: React.FC<{ d: Design; sh: readonly [number, number]; a: number; e: number; pose: ArmPose; hold?: React.ReactNode; holdOver?: boolean; onlyHand?: boolean }> = ({ d, sh, a, e, pose, hold, holdOver, onlyHand }) => {
  const E = along(sh[0], sh[1], d.upper, a);
  const W = along(E[0], E[1], d.fore, a + e);
  const o = d.outfit;
  const r = d.armR;
  const sleeveEnd = along(sh[0], sh[1], d.upper * 0.62, a);
  const pieces: Piece[] =
    o.sleeve === "long"
      ? [
          { d: capsule(sh[0], sh[1], E[0], E[1], r + 3, r + 1), fill: o.top, shade: o.topShade, rim: o.topRim, shadeW: 8 },
          { d: capsule(E[0], E[1], W[0], W[1], r + 1, r), fill: o.top, shade: o.topShade, rim: o.topRim, shadeW: 8 },
        ]
      : [
          { d: capsule(sh[0], sh[1], E[0], E[1], r, r - 1), fill: C.skin, shade: C.skinShade, rim: C.skinRim, shadeW: 7 },
          { d: capsule(E[0], E[1], W[0], W[1], r - 1, r - 2), fill: C.skin, shade: C.skinShade, rim: C.skinRim, shadeW: 7 },
        ];
  const handRot = -(a + e + (pose.wr ?? 0));
  const hand = (
    <Bone x={W[0]} y={W[1]} rot={handRot}>
      {!holdOver && hold}
      <Hand pose={pose.hand} />
      {holdOver && hold}
    </Bone>
  );
  if (onlyHand) return hand;
  return (
    <g>
      <Blob pieces={pieces} />
      {o.sleeve === "short" ? (
        <Shaded d={capsule(sh[0], sh[1], sleeveEnd[0], sleeveEnd[1], r + 6, r + 5)} fill={o.top} shade={o.topShade} rim={o.topRim} shadeW={8} />
      ) : (
        <Shaded d={capsule(...along(E[0], E[1], d.fore - 4, a + e), ...along(E[0], E[1], d.fore + 2, a + e), r + 2, r + 2)} fill={C.stripe} line={C.line} lw={3.5} />
      )}
      {hand}
    </g>
  );
};

const Leg: React.FC<{ d: Design; hip: readonly [number, number]; l: LegPose }> = ({ d, hip, l }) => {
  const { k, a } = legEnd(d, hip, l);
  const o = d.outfit;
  const r = d.legR;
  return (
    <g>
      <Blob
        pieces={[
          { d: capsule(hip[0], hip[1], k[0], k[1], r + 2, r), fill: o.bottom, shade: o.bottomShade, shadeW: 9 },
          { d: capsule(k[0], k[1], a[0], a[1], r, r - 2), fill: o.bottom, shade: o.bottomShade, shadeW: 9 },
        ]}
      />
      <g transform={`translate(${a[0]} ${a[1]})`}>
        <Shaded d="M-17 -10 Q-20 14 -6 16 L38 16 Q48 16 46 4 Q42 -8 18 -10 Z" fill={o.shoe} shade={o.shoeShade} shadeW={6} />
        <Shaded d="M-14 10 L42 10 Q48 10 46 16 L-6 18 Q-16 18 -14 10Z" fill={C.sole} line={C.line} lw={3.5} />
      </g>
    </g>
  );
};

const HEAD_PIECES = (): Piece[] => [
  { d: ellipse(0, 0, 64, 62), fill: C.skin, shade: C.skinShade, rim: C.skinRim, shadeW: 13 },
  { d: ellipse(20, 22, 46, 40), fill: C.skin, shade: C.skinShade, rim: C.skinRim, shadeW: 11 },
  { d: capsule(52, 6, 62, 14, 10, 9), fill: C.skin, shade: C.skinShade, rim: C.skinRim, shadeW: 5 },
];

/** Helm ojek: tempurung + kaca (visor) yang bisa diangkat. visor 0 = turun, 1 = naik. */
export const Helmet: React.FC<{ visor: number; worn?: boolean }> = ({ visor, worn = true }) => (
  <g>
    <Shaded
      d="M-74 18 Q-82 -60 -6 -82 Q64 -90 78 -24 L80 -8 Q46 -14 14 -30 Q-14 -36 -30 -16 Q-40 4 -54 26 Q-66 30 -74 18Z"
      fill={C.helmet}
      shade={C.jacketShade}
      rim={C.jacketRim}
      shadeW={14}
    />
    <Shaded d="M-62 -40 Q-10 -70 50 -50 L54 -38 Q-6 -58 -60 -28Z" fill={C.stripe} line={C.line} lw={3.5} />
    {!worn ? <Shaded d="M-30 -16 Q-14 -36 14 -30 Q46 -14 80 -8 Q70 24 -4 26 Q-40 22 -30 -16Z" fill={C.helmet} shade={C.jacketShade} shadeW={10} /> : null}
    <g transform={`rotate(${-visor * 40} -14 -36)`}>
      <path d="M-14 -36 Q40 -40 82 -10 Q86 16 72 22 Q30 6 -8 -8 Z" fill={C.visor} opacity={0.55 + visor * 0.35} stroke={C.line} strokeWidth={4.5} strokeLinejoin="round" />
      <path d="M8 -28 Q40 -28 66 -8" fill="none" stroke={C.white} strokeWidth={5} strokeLinecap="round" opacity={0.8} />
    </g>
    <circle cx={-14} cy={-36} r={7} fill={C.chrome} stroke={C.line} strokeWidth={3.5} />
  </g>
);

const Head: React.FC<{ d: Design; face: Face; open: number; frame: number; visor: number; helmet?: boolean }> = ({ d, face, open, frame, visor, helmet }) => (
  <g transform={`translate(${d.headC[0]} ${d.headC[1]})`}>
    {/* telinga di belakang */}
    <Shaded d={ellipse(-30, 10, 13, 17)} fill={C.skin} shade={C.skinShade} shadeW={5} />
    {d.hair === "sidepart" ? (
      <Shaded d="M-60 34 Q-74 -10 -58 -46 Q-30 -82 18 -76 Q58 -68 66 -30 Q50 -38 30 -34 Q8 -46 -10 -36 Q-30 -20 -34 6 Q-42 24 -60 34Z" fill={C.hair} shade={C.hairShade} rim={C.hairRim} shadeW={10} />
    ) : null}
    <Blob pieces={HEAD_PIECES()}>
      <Stroke d="M-34 2 Q-26 10 -32 18" w={3.5} />
    </Blob>
    {d.hair === "sidepart" ? (
      <g>
        <Shaded d="M-50 -2 Q-56 -50 -20 -70 Q24 -84 62 -46 Q66 -34 58 -30 Q34 -46 8 -40 Q22 -54 4 -56 Q-16 -46 -26 -28 Q-36 -14 -38 2 Q-44 4 -50 -2Z" fill={C.hair} shade={C.hairShade} rim={C.hairRim} shadeW={10} />
        <Stroke d="M-8 -66 Q14 -64 30 -54" w={3} color={C.hairRim} />
      </g>
    ) : null}
    <FaceFeatures face={face} open={open} glasses={d.glasses} frame={frame} />
    {d.mustache ? <path d="M8 21 Q20 11 31 18 Q43 11 56 20 Q46 28 32 24 Q18 29 8 21Z" fill={C.hair} stroke={C.line} strokeWidth={3} strokeLinejoin="round" /> : null}
    {d.hair === "helmet" || helmet ? (
      <g>
        <Stroke d="M-40 8 Q-30 40 4 62" w={4} color={C.ink} />
        <Helmet visor={visor} />
      </g>
    ) : null}
  </g>
);

const Torso: React.FC<{ d: Design }> = ({ d }) => {
  const o = d.outfit;
  return (
    <g>
      {/* leher */}
      <Shaded d={capsule(d.neck[0], d.neck[1] + 16, d.neck[0] + 4, d.neck[1] - 16, 15, 14)} fill={C.skin} shade={C.skinShade} shadeW={8} />
      <Shaded d={d.torso} fill={o.top} shade={o.topShade} rim={o.topRim} shadeW={16} />
      {d.extras === "ojek" ? (
        <g>
          {/* strip reflektif + resleting + kerah + lencana kilat fiktif */}
          <clipPath id={`tj${d.id}`}>
            <path d={d.torso} />
          </clipPath>
          <g clipPath={`url(#tj${d.id})`}>
            <rect x={-60} y={-84} width={120} height={14} fill={C.stripe} />
            <path d="M-60 -84 H60 M-60 -70 H60" stroke={C.line} strokeWidth={3} />
            <rect x={-60} y={2} width={120} height={20} fill={C.jacketShade} />
          </g>
          <Stroke d="M18 -150 Q22 -60 18 14" w={3.5} />
          <Shaded d="M-14 -156 Q4 -134 22 -156 L30 -146 Q4 -122 -22 -146Z" fill={C.jacket} shade={C.jacketShade} shadeW={5} lw={4} />
          <circle cx={-6} cy={-108} r={13} fill={C.stripe} stroke={C.line} strokeWidth={3.5} />
          <path d="M-4 -118 L-11 -106 L-5 -106 L-8 -97 L0 -110 L-6 -110Z" fill={C.jacket} />
        </g>
      ) : null}
      {d.extras === "bag" ? (
        <g>
          {/* kerah polo + kancing + tali tas selempang */}
          <Shaded d="M-16 -166 Q4 -146 24 -166 L30 -150 Q14 -142 4 -136 Q-6 -142 -22 -150Z" fill={C.white} shade={C.sole} shadeW={4} lw={4} />
          <Stroke d="M6 -136 L8 -104" w={3.5} />
          <circle cx={8} cy={-122} r={3} fill={C.line} />
          <path d="M-30 -150 L36 -20" stroke={C.line} strokeWidth={15} strokeLinecap="round" />
          <path d="M-30 -150 L36 -20" stroke={C.bag} strokeWidth={9} strokeLinecap="round" />
        </g>
      ) : null}
    </g>
  );
};

/** Tas selempang di pinggul belakang (digambar di belakang badan). */
const Bag: React.FC = () => (
  <g>
    <Shaded d="M-60 -40 Q-62 -6 -50 4 L-12 4 Q-6 -20 -12 -42 Q-40 -50 -60 -40Z" fill={C.bag} shade={C.bagShade} shadeW={8} />
    <Stroke d="M-58 -26 Q-34 -20 -10 -28" w={3} />
  </g>
);

export const Character: React.FC<CharProps> = (p) => {
  const d = p.design;
  const s = p.scale ?? 1;
  const f = p.facing ?? 1;
  const r = solve(p);
  const layer = p.layer ?? "all";
  const face = p.face ?? {};
  const open = p.blinkOff || face.eyes === "closed" || face.eyes === "happy" ? 1 : blinkOpen(p.frame, p.seed ?? d.id);
  const pose = p.pose;
  const back = layer === "all" || layer === "back";
  const front = layer === "all" || layer === "front";
  if (layer === "hand") {
    return (
      <g transform={`translate(${p.x} ${p.y}) scale(${f * s * r.sx} ${s * r.sy}) translate(0 ${r.root})`}>
        <RigRoot flip={f}>
          <Bone rot={r.lean}>
            <Arm d={d} sh={d.shN} a={r.shN} e={r.elN} pose={pose.armN} hold={p.holdN} holdOver={p.holdNOver} onlyHand />
          </Bone>
        </RigRoot>
      </g>
    );
  }
  const far = { filter: "brightness(0.82) saturate(0.95)" };
  return (
    <g transform={`translate(${p.x} ${p.y}) scale(${f * s * r.sx} ${s * r.sy}) translate(0 ${r.root})`}>
      <RigRoot flip={f}>
        {back ? (
          <g style={far}>
            <Bone rot={r.lean}>
              <Arm d={d} sh={d.shF} a={r.shF} e={r.elF} pose={pose.armF} hold={p.holdF} />
            </Bone>
            <Leg d={d} hip={d.hipF} l={r.legF} />
          </g>
        ) : null}
        {front ? (
          <g>
            {d.extras === "bag" ? (
              <Bone rot={r.lean}>
                <Bag />
              </Bone>
            ) : null}
            <Leg d={d} hip={d.hipN} l={r.legN} />
            <Bone rot={r.lean}>
              <Torso d={d} />
              <Bone x={d.neck[0]} y={d.neck[1]} rot={pose.head}>
                <Head d={d} face={face} open={open} frame={p.frame} visor={p.visor ?? 1} helmet={p.helmet} />
              </Bone>
              <Arm d={d} sh={d.shN} a={r.shN} e={r.elN} pose={pose.armN} hold={p.holdN} holdOver={p.holdNOver} />
            </Bone>
          </g>
        ) : null}
      </RigRoot>
    </g>
  );
};

/** Bayangan kontak di tanah (elips gelap lembut di bawah kaki). */
export const GroundShadow: React.FC<{ x: number; y: number; w: number; opacity?: number }> = ({ x, y, w, opacity = 1 }) => (
  <ellipse cx={x} cy={y + 4} rx={w / 2} ry={w * 0.09} fill={C.shadow} opacity={opacity} />
);
