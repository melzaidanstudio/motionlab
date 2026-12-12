import React from "react";
import { add, capsule, dir, ell, type Pt } from "./geom";
import { Ink, Line, T, type Tone } from "./halftone";

/**
 * Lengan bersendi: bahu -> siku -> pergelangan -> tangan. Sudut dalam derajat:
 * 0 = lurus ke bawah, 90 = ke kanan layar, -90 = ke kiri, 180 = ke atas. a2 = tekukan siku (ditambah ke a1).
 * Benda yang dipegang digambar DI BAWAH jari, di koordinat tangan (pergelangan = 0,0; telapak ke +y),
 * jadi tangan benar-benar menggenggam.
 */
export type HandKind = "open" | "fist" | "point" | "flat";

export type ArmPose = {
  a1: number;
  a2: number;
  hand?: HandKind;
  /** putar tangan tambahan relatif lengan bawah */
  hr?: number;
  hold?: React.ReactNode;
  /** benda di atas jari (mis. ujung sendok menonjol ke depan) */
  holdFront?: React.ReactNode;
};

export const armJoints = (sh: Pt, a1: number, a2: number, L1: number, L2: number) => {
  const el = add(sh, dir(a1, L1));
  const wr = add(el, dir(a1 + a2, L2));
  return { el, wr, fa: a1 + a2 };
};

const skinTones = [T.skin()];

const deg = (dx: number, dy: number) => (Math.atan2(dx, dy) * 180) / Math.PI;

/**
 * IK dua ruas: cari a1/a2 supaya pergelangan tepat di `target` (koordinat lokal tokoh).
 * bend = 1 atau -1 memilih arah siku menekuk.
 */
export const ik = (sh: Pt, target: Pt, L1: number, L2: number, bend: 1 | -1 = 1): { a1: number; a2: number; fa: number } => {
  const dx = target[0] - sh[0], dy = target[1] - sh[1];
  const d = Math.max(Math.abs(L1 - L2) + 1, Math.min(L1 + L2 - 0.5, Math.hypot(dx, dy)));
  const base = deg(dx, dy);
  const alpha = (Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)) * 180) / Math.PI;
  const a1 = base + bend * alpha;
  const el = add(sh, dir(a1, L1));
  const fa = deg(target[0] - el[0], target[1] - el[1]);
  return { a1, a2: fa - a1, fa };
};

/** Benda di tangan yang menunjuk ke arah dunia `phi` (konvensi sudut sama), digeser `off` di telapak. */
export const holdDir = (fa: number, phi: number, node: React.ReactNode, off = 24): React.ReactNode => (
  <g transform={`translate(0 ${off}) rotate(${90 - phi + fa})`}>{node}</g>
);

export const Hand: React.FC<{ kind?: HandKind; thumb?: 1 | -1; sw?: number }> = ({ kind = "open", thumb = 1, sw = 5 }) => {
  if (kind === "open") {
    return (
      <g>
        <Ink d={capsule([thumb * 14, 6], [thumb * 32, 24], 15)} tones={skinTones} sw={sw} />
        <Ink d={ell(0, 26, 22, 27)} tones={skinTones} sw={sw} />
        <Line d={`M ${-8} 40 L ${-9} 52 M 2 42 L 2 54 M 11 40 L 12 51`} sw={3} />
      </g>
    );
  }
  if (kind === "flat") {
    return (
      <g>
        <Ink d={ell(0, 28, 20, 30)} tones={skinTones} sw={sw} />
        <Ink d={capsule([thumb * 12, 10], [thumb * 26, 30], 14)} tones={skinTones} sw={sw} />
      </g>
    );
  }
  // fist / point
  return (
    <g>
      {kind === "point" ? <Ink d={capsule([thumb * -4, 34], [thumb * -6, 82], 15)} tones={skinTones} sw={sw} /> : null}
      <Ink d={ell(0, 24, 25, 23)} tones={skinTones} sw={sw} />
      <Line d={`M ${-20} 30 L ${20} 30 M ${-18} 38 Q 0 44 18 38`} sw={3} />
      <Ink d={capsule([thumb * 20, 12], [thumb * 2, 20], 14)} tones={skinTones} sw={sw * 0.8} />
    </g>
  );
};

export const Arm: React.FC<{
  sh: Pt; pose: ArmPose; L1: number; L2: number; w1: number; w2: number;
  upper: { fill: string; tones: readonly Tone[] };
  lower: { fill: string; tones: readonly Tone[] };
  /** lengan pendek: lengan baju menutup sampai pecahan ini dari lengan atas */
  shortSleeve?: { fill: string; tones: readonly Tone[]; frac: number };
  cuff?: { fill: string; tones: readonly Tone[] };
  thumb?: 1 | -1;
}> = ({ sh, pose, L1, L2, w1, w2, upper, lower, shortSleeve, cuff, thumb = 1 }) => {
  const { el, wr, fa } = armJoints(sh, pose.a1, pose.a2, L1, L2);
  const ss = shortSleeve ? add(sh, dir(pose.a1, L1 * shortSleeve.frac)) : null;
  const cuffP = add(wr, dir(fa, -16));
  return (
    <g>
      <Ink d={capsule(sh, el, w1, w1 * 0.92)} fill={upper.fill} tones={upper.tones} />
      <Ink d={capsule(el, wr, w2 * 1.02, w2 * 0.86)} fill={lower.fill} tones={lower.tones} />
      {shortSleeve && ss ? <Ink d={capsule(add(sh, dir(pose.a1, -6)), ss, w1 * 1.25, w1 * 1.18)} fill={shortSleeve.fill} tones={shortSleeve.tones} /> : null}
      {cuff ? <Ink d={capsule(cuffP, add(wr, dir(fa, -2)), w2 * 1.0)} fill={cuff.fill} tones={cuff.tones} sw={5} /> : null}
      <g transform={`translate(${wr[0]} ${wr[1]}) rotate(${-(fa + (pose.hr ?? 0))})`}>
        {pose.hold}
        <Hand kind={pose.hand} thumb={thumb} />
        {pose.holdFront}
      </g>
    </g>
  );
};
