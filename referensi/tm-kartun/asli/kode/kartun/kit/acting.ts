import { Easing, interpolate } from "remotion";
import type { ArmPose, Pose } from "./character";
import type { HandPose } from "./hands";

/**
 * Alat akting: jalur kunci untuk angka, pose, dan lengan.
 *
 * armTrack: tiap kunci adalah SASARAN DUNIA (`w`, lengan memakai IK -> tangan benar-benar menyentuh benda)
 * atau pose FK (`fk`, sudut bebas untuk gestur). Antara dua jenis berbeda, pose FK diubah ke posisi
 * pergelangannya lalu diinterpolasi sebagai titik, jadi perpindahan dari gestur ke pegangan selalu mulus.
 */
export type Ease = "inOut" | "out" | "in" | "snap" | "back";

const EASES: Record<Ease, (t: number) => number> = {
  inOut: Easing.inOut(Easing.cubic),
  out: Easing.out(Easing.cubic),
  in: Easing.in(Easing.cubic),
  snap: Easing.in(Easing.quad),
  back: Easing.out(Easing.back(1.8)),
};

export const prog = (frame: number, a: number, b: number, ease: Ease = "inOut") =>
  interpolate(frame, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASES[ease] });

/** Kunci angka: [[frame, nilai, ease?], ...] */
export const track = (frame: number, keys: readonly (readonly [number, number, Ease?])[]): number => {
  if (frame <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, v0] = keys[i];
    const [f1, v1, e] = keys[i + 1];
    if (frame <= f1) return v0 + (v1 - v0) * prog(frame, f0, f1, e ?? "inOut");
  }
  return keys[keys.length - 1][1];
};

export type ArmTarget = { w?: readonly [number, number]; fk?: ArmPose; hand?: HandPose };
export type ArmKey = readonly [number, ArmTarget, Ease?];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Hasil: { ik } = titik pergelangan dunia untuk IK, atau { arm } = pose FK.
 * fkWrist(arm) = posisi pergelangan dunia bila lengan memakai pose FK itu (dari `query`).
 */
export const armTrack = (
  frame: number,
  keys: readonly ArmKey[],
  fkWrist: (a: ArmPose) => readonly [number, number],
  fallbackHand: HandPose = "open",
): { ik?: [number, number]; arm?: ArmPose; hand: HandPose } => {
  const at = (k: ArmTarget) => k;
  let i = 0;
  if (frame <= keys[0][0]) {
    const k = at(keys[0][1]);
    return k.w ? { ik: [k.w[0], k.w[1]], hand: k.hand ?? fallbackHand } : { arm: k.fk, hand: k.fk?.hand ?? fallbackHand };
  }
  for (i = 0; i < keys.length - 1; i++) if (frame <= keys[i + 1][0]) break;
  if (i >= keys.length - 1) {
    const k = keys[keys.length - 1][1];
    return k.w ? { ik: [k.w[0], k.w[1]], hand: k.hand ?? fallbackHand } : { arm: k.fk, hand: k.fk?.hand ?? fallbackHand };
  }
  const [f0, a] = keys[i];
  const [f1, b, e] = keys[i + 1];
  const t = prog(frame, f0, f1, e ?? "inOut");
  const hand = (t < 0.5 ? a.hand ?? a.fk?.hand : b.hand ?? b.fk?.hand) ?? fallbackHand;
  if (a.fk && b.fk) {
    return {
      arm: { sh: lerp(a.fk.sh, b.fk.sh, t), el: lerp(a.fk.el, b.fk.el, t), wr: lerp(a.fk.wr ?? 0, b.fk.wr ?? 0, t), hand },
      hand,
    };
  }
  const pa = a.w ?? fkWrist(a.fk!);
  const pb = b.w ?? fkWrist(b.fk!);
  return { ik: [lerp(pa[0], pb[0], t), lerp(pa[1], pb[1], t)], hand };
};

/** Pose dengan lengan diganti (dipakai bersama armTrack). */
export const withArms = (p: Pose, armN?: ArmPose, armF?: ArmPose): Pose => ({ ...p, armN: armN ?? p.armN, armF: armF ?? p.armF });
