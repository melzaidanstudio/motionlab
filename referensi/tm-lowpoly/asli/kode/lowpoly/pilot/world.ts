/**
 * Koreografi: seluruh keadaan dunia (pose Bu Sari, pose kucing, pintu, teko, kopi, lampu) sebagai
 * fungsi murni dari nomor frame global dan shot. Ganti file ini untuk cerita baru.
 */
import { Easing, interpolate } from "remotion";
import { ramp } from "../../../core/ease";
import { type CatPose } from "../kit/Cat";
import { BENCH_Y, FLOOR, leafPoint, TABLE_Y } from "./Warung";
import { add3, mix3, tp, mat, type V3 } from "../kit/geo";
import { type PersonPose, restHand, torsoOf } from "../kit/Person";
import { kettleGrip } from "../kit/Props";

type Key<T> = readonly [number, T];
const IO = Easing.inOut(Easing.cubic);

/** Trek keyframe angka, tiap segmen ber-easing S. */
export const kf = (f: number, keys: readonly Key<number>[], ease = IO): number => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [a, va] = keys[i];
    const [b, vb] = keys[i + 1];
    if (f <= b) return interpolate(f, [a, b], [va, vb], { easing: ease, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  }
  return keys[keys.length - 1][1];
};
export const kf3 = (f: number, keys: readonly Key<V3>[], ease = IO): V3 => [
  kf(f, keys.map(([t, v]) => [t, v[0]] as const), ease),
  kf(f, keys.map(([t, v]) => [t, v[1]] as const), ease),
  kf(f, keys.map(([t, v]) => [t, v[2]] as const), ease),
];
/** Benjolan 0..1..0 antara a dan b. */
const bump = (f: number, a: number, b: number) => (f <= a || f >= b ? 0 : Math.sin(((f - a) / (b - a)) * Math.PI));
const blink = (f: number, at: readonly number[]) => Math.max(0, ...at.map((t) => 1 - Math.abs(f - t) / 3));

export type World = {
  sari: PersonPose;
  cat: CatPose;
  doorA: number;
  kettleC: V3;
  kettleTilt: number;
  flow: number;
  level: number;
  steam: number;
  lampOn: number;
};

export const GLASS_AT: V3 = [0.34, TABLE_Y, 0.02];
const K_REST: V3 = [0.08, TABLE_Y + 0.072, -0.05];
const K_LIFT: V3 = [0.13, TABLE_Y + 0.27, -0.01];
const K_POUR: V3 = [0.161, TABLE_Y + 0.21, 0.02];


// ---------------- kucing ----------------
const rotY = (x: number, z: number, yaw: number): [number, number] => [x * Math.cos(yaw) + z * Math.sin(yaw), -x * Math.sin(yaw) + z * Math.cos(yaw)];

/** Kucing duduk (k=0) atau merunduk siap lompat (k=1) di permukaan base. */
const catStance = (base: V3, yaw: number, k: number) => {
  const pitch = -0.1 + 0.16 * k;
  const h = 0.235 - 0.12 * k;
  const back = 0.02 * k;
  const [bx, bz] = rotY(0, -back, yaw);
  const paw = (x: number, z: number): V3 => {
    const [px, pz] = rotY(x, z, yaw);
    return [base[0] + px, base[1] + 0.022, base[2] + pz];
  };
  return {
    pos: [base[0] + bx, base[1] + h, base[2] + bz] as V3,
    pitch,
    paws: [paw(0.055, 0.15 + 0.06 * k), paw(-0.055, 0.15 + 0.06 * k), paw(0.07, -0.15 - 0.02 * k), paw(-0.07, -0.15 - 0.02 * k)] as [V3, V3, V3, V3],
  };
};

const BENCH_SPOT: V3 = [1.2, BENCH_Y, 0.12];
const TABLE_SPOT: V3 = [0.68, TABLE_Y, 0.06];
const STREET_SPOT: V3 = [1.85, 0, 0.5];

const catAt = (f: number, shot: 1 | 2 | 3): CatPose => {
  const swish = f * 0.11;
  if (shot === 1) {
    const yaw = -1.75;
    const s = catStance(STREET_SPOT, yaw, 0);
    const yawn = bump(f, 72, 96);
    return {
      ...s,
      yaw,
      head: [kf(f, [[0, 0.1], [12, -0.05], [72, -0.05], [80, -0.35], [92, -0.35], [100, 0.05]]), kf(f, [[0, 0.6], [10, 0.6], [18, 0.15], [60, 0.05], [100, 0.05], [112, 0.5]]), 0.08 * Math.sin(f * 0.05)],
      tail: { up: 0.3 + 0.15 * Math.sin(f * 0.07), swish, curl: 0.4 },
      eyes: { open: Math.max(1 - blink(f, [40, 108]) - yawn, 0) * kf(f, [[0, 0.7], [10, 1]]), happy: yawn * 0.9 },
      ears: kf(f, [[0, 0.4], [10, 0], [72, 0], [80, 0.5], [96, 0.5], [104, 0]]),
      mouth: yawn,
    };
  }
  if (f < 214 || shot === 2) {
    const yaw = -Math.PI / 2;
    const s = catStance(BENCH_SPOT, yaw, ramp(f, 214, 226));
    const meow = bump(f, 176, 188);
    return {
      ...s,
      yaw,
      head: [kf(f, [[106, 0.0], [150, 0.15], [176, -0.2], [190, 0.1], [214, 0.25]]), kf(f, [[106, 0.55], [128, 0.5], [142, 0.0], [175, -0.1], [205, 0.0]]), 0.1 * Math.sin(f * 0.04)],
      tail: { up: 0.35 + 0.2 * Math.sin(f * 0.05), swish: swish * 1.3, curl: 0.3 },
      eyes: { open: 1 - blink(f, [140, 200]), happy: 0 },
      ears: 0.05 * Math.sin(f * 0.3) + meow * 0.2,
      mouth: meow * 0.7,
    };
  }
  // shot 3: merunduk, lompat, mendarat, duduk, dielus
  const yawB = -Math.PI / 2;
  const yawT = -Math.PI / 2;
  const crouch = catStance(BENCH_SPOT, yawB, 1);
  const sit = catStance(TABLE_SPOT, yawT, 0);
  const wiggle = f < 236 ? Math.sin(f * 0.9) * 0.012 * ramp(f, 224, 230) : 0;
  const TAKE = 234;
  const LAND = 248;
  const pleased = ramp(f, 290, 300);
  const common = {
    tail: { up: 0.4 + 0.1 * Math.sin(f * 0.06), swish: swish * (1 - pleased * 0.6), curl: 0.3 + pleased * 0.6 },
    ears: f < TAKE ? 0.25 : 0.05 + pleased * 0.35,
    mouth: 0,
  };
  if (f < TAKE) {
    return {
      ...crouch,
      pos: [crouch.pos[0] + wiggle, crouch.pos[1], crouch.pos[2]],
      yaw: yawB,
      roll: wiggle * 4,
      head: [0.15, 0, 0],
      eyes: { open: 1.1, happy: 0 },
      ...common,
    };
  }
  if (f < LAND + 8) {
    const u = Math.min(1, (f - TAKE) / (LAND - TAKE));
    const ue = Easing.inOut(Easing.sin)(u);
    const pos: V3 = [
      crouch.pos[0] + (sit.pos[0] - crouch.pos[0]) * ue,
      crouch.pos[1] + (sit.pos[1] - 0.03 - crouch.pos[1]) * ue + Math.sin(u * Math.PI) * 0.34,
      crouch.pos[2] + (sit.pos[2] - crouch.pos[2]) * ue,
    ];
    const yaw = yawB + (yawT - yawB) * Easing.inOut(Easing.cubic)(u);
    const pitch = kf(f, [[TAKE, 0.05], [TAKE + 3, -0.45], [TAKE + 9, 0.0], [LAND - 1, 0.25], [LAND + 8, sit.pitch]]);
    const body = mat(pos, [pitch, yaw, 0]);
    const reach = Math.sin(u * Math.PI);
    const flyPaws: [V3, V3, V3, V3] = [
      tp(body, [0.05, -0.1, 0.18 + 0.1 * reach]),
      tp(body, [-0.05, -0.1, 0.18 + 0.1 * reach]),
      tp(body, [0.07, -0.08, -0.2 - 0.1 * reach]),
      tp(body, [-0.07, -0.08, -0.2 - 0.1 * reach]),
    ];
    const land = ramp(f, LAND - 3, LAND + 6);
    const paws = flyPaws.map((p, i) => mix3(p, sit.paws[i], i < 2 ? ramp(f, LAND - 3, LAND + 1) : land)) as [V3, V3, V3, V3];
    const push = 1 - ramp(f, TAKE, TAKE + 4);
    paws[2] = mix3(paws[2], crouch.paws[2], push);
    paws[3] = mix3(paws[3], crouch.paws[3], push);
    const squash = f >= LAND ? bump(f, LAND, LAND + 8) * 0.5 : -0.25 * reach;
    return {
      pos: [pos[0], pos[1] - (f >= LAND ? bump(f, LAND, LAND + 8) * 0.03 : 0), pos[2]],
      yaw,
      pitch,
      head: [0.1 - 0.2 * reach, 0, 0],
      paws,
      eyes: { open: 1.15, happy: 0 },
      squash,
      ...common,
    };
  }
  // duduk di meja, menoleh ke Bu Sari, lalu dielus
  return {
    ...sit,
    yaw: yawT,
    head: [kf(f, [[256, 0.0], [270, -0.12], [290, -0.25], [330, -0.3]]) + Math.sin(f * 0.12) * 0.03 * pleased, kf(f, [[256, 0.15], [268, -0.35], [288, -0.2], [302, 0.55], [330, 0.65]]), kf(f, [[280, 0], [300, 0.28]]) + Math.sin(f * 0.1) * 0.05 * pleased],
    eyes: { open: 1 - blink(f, [270]), happy: pleased },
    ...common,
  };
};

// ---------------- Bu Sari ----------------
const SARI_X = 0.3;
const SARI_Z = -0.37;

const sariAt = (f: number, shot: 1 | 2 | 3, doorA: number, kc: V3, kt: number): PersonPose => {
  if (shot === 1) {
    const x = -1.3;
    const z = kf(f, [[0, -1.32], [22, -1.02], [60, -0.98]]);
    const p: PersonPose = {
      x,
      z,
      yaw: kf(f, [[0, 0], [100, 0], [114, 0.25]]),
      pelvis: 0.89 + 0.012 * Math.sin(f * 0.08) - bump(f, 2, 22) * 0.03,
      lean: kf(f, [[0, 0.16], [5, 0.3], [20, 0.26], [40, 0.02], [64, 0], [82, -0.1], [98, -0.06], [118, 0]]),
      side: kf(f, [[64, 0], [82, 0.06], [96, -0.05], [110, 0]]),
      twist: 0,
      shrug: kf(f, [[60, 0], [80, 0.7], [96, 0.6], [110, 0]]),
      head: [
        kf(f, [[0, 0.12], [30, 0.05], [50, -0.05], [66, -0.05], [80, -0.4], [96, -0.35], [110, 0.02]]),
        kf(f, [[0, 0], [44, 0], [56, -0.35], [66, -0.25], [80, 0], [104, 0], [116, 0.3]]),
        kf(f, [[66, 0], [84, 0.1], [98, -0.06], [110, 0]]),
      ],
      footR: [x - 0.11, kf(f, [[0, -1.32], [3, -1.32], [13, -1.02]])],
      footL: [x + 0.11, kf(f, [[0, -1.3], [12, -1.3], [23, -0.94]])],
      liftR: bump(f, 3, 13) * 0.09,
      liftL: bump(f, 12, 23) * 0.09,
      handL: null,
      handR: null,
      face: {
        blink: blink(f, [52, 112]),
        wide: 0,
        happy: kf(f, [[66, 0], [78, 1], [96, 1], [106, 0.2]]),
        brow: kf(f, [[0, -0.5], [20, -0.4], [38, 0.3], [64, 0.2], [80, 0.5], [110, 0.3]]),
        smile: kf(f, [[0, 0.2], [24, 0.3], [42, 0.85], [118, 0.9]]),
        open: kf(f, [[0, 0.0], [70, 0], [80, 0.45], [94, 0.4], [104, 0]]),
        lookX: kf(f, [[44, 0], [56, -0.8], [70, 0], [104, 0], [114, 0.7]]),
      },
    };
    const restL = restHand(p, FLOOR, "L");
    const restR = restHand(p, FLOOR, "R");
    const torso = torsoOf(p, FLOOR);
    const wDoor = 1 - ramp(f, 20, 36);
    const wUp = ramp(f, 62, 80) * (1 - ramp(f, 98, 114));
    const doorR = leafPoint("L", doorA, 0.38, FLOOR + 1.1, 0.075);
    const doorL = leafPoint("R", doorA, 0.38, FLOOR + 1.1, 0.075);
    const upL = tp(torso, [0.15, 1.0, 0.04]);
    const upR = tp(torso, [-0.15, 1.0, 0.04]);
    p.handL = mix3(mix3(restL, doorL, wDoor), upL, wUp);
    p.handR = mix3(mix3(restR, doorR, wDoor), upR, wUp);
    return p;
  }

  // shot 2 & 3: berdiri di balik meja
  const startle = ramp(f, 245, 251, Easing.out(Easing.back(2)));
  const laugh = ramp(f, 259, 268);
  const laughBob = laugh * (1 - ramp(f, 300, 320)) * Math.sin(f * 0.75);
  const p: PersonPose = {
    x: SARI_X,
    z: SARI_Z + kf(f, [[244, 0], [251, -0.05], [266, -0.01]]),
    yaw: 0,
    pelvis: 0.885 + 0.008 * Math.sin(f * 0.08) + laughBob * 0.008,
    lean: kf(f, [[106, 0.1], [124, 0.2], [200, 0.2], [220, 0.16], [244, 0.16], [251, -0.14], [262, -0.1], [276, 0.06], [292, 0.14], [330, 0.14]]) + laughBob * 0.03,
    side: kf(f, [[262, 0], [272, -0.04], [290, 0.04]]),
    twist: kf(f, [[106, 0], [262, 0.02], [290, 0.3]]),
    shrug: Math.max(0, kf(f, [[244, 0], [251, 1], [261, 0.85], [272, 0.2], [300, 0.1]]) + laughBob * 0.18),
    head: [
      kf(f, [[106, 0.15], [130, 0.32], [195, 0.32], [204, 0.12], [214, 0.2], [244, 0.25], [251, -0.16], [262, -0.24], [278, 0.02], [295, 0.14]]) - laughBob * 0.06,
      kf(f, [[106, 0.1], [200, 0.1], [244, 0.12], [252, 0.4], [262, 0.3], [290, 0.42]]),
      kf(f, [[106, 0], [262, 0], [272, 0.12], [300, 0.16]]),
    ],
    footL: [SARI_X + 0.11, SARI_Z - 0.01],
    footR: [SARI_X - 0.11, SARI_Z - 0.01],
    handL: null,
    handR: null,
    face: {
      blink: blink(f, [118, 172]) * (1 - startle),
      wide: startle * (1 - laugh),
      happy: Math.max(kf(f, [[196, 0], [203, 0.9], [212, 0.9], [220, 0]]), laugh * kf(f, [[262, 1], [300, 1], [330, 0.85]])),
      brow: kf(f, [[106, 0.15], [244, 0.2], [251, 1], [262, 0.9], [272, 0.35]]),
      smile: startle > 0.5 && laugh < 0.5 ? 0.1 : kf(f, [[106, 0.55], [200, 0.7], [262, 1]]),
      open: startle > 0.2 && laugh < 0.3 ? 0.85 * startle : laugh * kf(f, [[262, 0.85], [292, 0.7], [312, 0.32]]) * (0.85 + 0.15 * Math.abs(laughBob)),
      lookX: kf(f, [[106, 0], [244, 0], [252, 0.8], [262, 0.4], [285, 0.7]]),
      lookY: kf(f, [[106, -0.3], [130, -0.7], [200, -0.6], [214, -0.6], [244, -0.4], [252, 0], [285, -0.4]]),
    },
  };
  const torso = torsoOf(p, FLOOR);
  const restL = restHand(p, FLOOR, "L");
  const restR = restHand(p, FLOOR, "R");
  const grip = kettleGrip(kc, kt);
  const glassHold: V3 = [GLASS_AT[0] + 0.07, GLASS_AT[1] + 0.075, GLASS_AT[2] - 0.035];
  const upL = tp(torso, [0.15, 0.36, 0.26]);
  const upR = tp(torso, [-0.15, 0.34, 0.26]);
  const tableR: V3 = [0.1, TABLE_Y + 0.035, -0.15];
  // titik elus: di atas kepala kucing
  const catHead = catHeadTop(f);
  const stroke: V3 = add3(catHead, [Math.sin(f * 0.16) * 0.025, 0.035, 0]);

  // tangan kanan: teko -> lepas -> kaget -> dada
  const wGrip = ramp(f, 106, 120) * (1 - ramp(f, 216, 232));
  let hR = mix3(restR, grip, wGrip);
  hR = mix3(hR, upR, startle * (1 - ramp(f, 262, 274)));
  hR = mix3(hR, tableR, ramp(f, 262, 278));
  // tangan kiri: tahan gelas -> kaget -> elus kucing
  const wGlass = ramp(f, 124, 138);
  let hL = mix3(restL, glassHold, wGlass);
  hL = mix3(hL, upL, startle);
  hL = mix3(hL, stroke, ramp(f, 272, 290));
  p.handL = hL;
  p.handR = hR;
  return p;
};

/** Titik puncak kepala kucing saat duduk di meja (dipakai untuk tangan Bu Sari). */
const catHeadTop = (f: number): V3 => {
  const c = catAt(Math.max(f, 260), 3);
  const body = mat(c.pos, [c.pitch, c.yaw, c.roll ?? 0]);
  const head = body.clone().multiply(mat([0, 0.1, 0.24], c.head));
  return tp(head, [0, 0.085, -0.01]);
};

export const worldAt = (f: number, shot: 1 | 2 | 3): World => {
  const doorA = kf(f, [[0, 0.02], [3, 0.06], [21, 0.95], [46, 2.05], [54, 1.97], [62, 2.0]]);
  const kettleC = kf3(f, [[106, K_REST], [122, K_REST], [140, K_LIFT], [152, K_POUR], [190, K_POUR], [202, K_LIFT], [216, K_REST]]);
  const kettleTilt = kf(f, [[138, 0], [152, -0.72], [190, -0.72], [200, 0]]) + Math.sin(f * 0.3) * 0.015 * ramp(f, 150, 156) * (1 - ramp(f, 186, 190));
  const flow = ramp(f, 147, 154) * (1 - ramp(f, 186, 193));
  const level = interpolate(f, [150, 192], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const steam = Math.max(ramp(f, 160, 196), 0);
  const lampOn = 1 - ramp(f, 58, 64);
  const sari = sariAt(f, shot, doorA, kettleC, kettleTilt);
  const cat = catAt(f, shot);
  return { sari, cat, doorA: shot === 1 ? doorA : 2.0, kettleC, kettleTilt, flow, level, steam: shot === 1 ? 0 : steam, lampOn };
};

