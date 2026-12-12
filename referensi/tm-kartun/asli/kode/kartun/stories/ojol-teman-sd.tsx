import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { armTrack, ArmKey, prog, track } from "../kit/acting";
import { Bubble, Card, Sfx } from "../kit/bubble";
import { Cam, Camera, camPath, Layer, shake, toScreen } from "../kit/camera";
import { ArmPose, BUDI, CharProps, Character, DODI, GroundShadow, Helmet, mixPose, Pose, POSES, query, walkPose } from "../kit/character";
import type { Face } from "../kit/face";
import { Dust, Impact, SmearStreak, SpeedLines } from "../kit/fx";
import { mouthOf, speak } from "../kit/lipsync";
import { BIKE_ANCHOR, BikeProps, bikePoint, Motorbike, WHEEL_R } from "../kit/motorbike";
import { C, SFX_FONT } from "../kit/palette";
import { Bone, RigRoot } from "../kit/rig";
import { rrect } from "../kit/shapes";
import { Foreground, GROUND_Y, Street } from "../kit/street";
import { Swish } from "../kit/transition";

/**
 * "Penumpang Hari Ini" (20 detik, tanpa suara).
 * Dodi, pengemudi ojek, menjemput penumpang bernama Budi. Saat menyerahkan helm, Dodi merasa kenal.
 * Ternyata teman SD. Budi membongkar aib lama, canggung, lalu tertawa, tos kepalan, dan berangkat bersama.
 */
export const DURATION = 600;

const S = 1.25; // skala tokoh dan motor
const BIKE_X = 780; // motor berhenti di sini
const BUDI_X0 = 250; // Budi menunggu di sini
const BUDI_X1 = 380; // lalu berjalan ke sini
const T = {
  stop: 22,
  hook: 96, offer: 106, give: 118, budiGrab: 122, release: 130, lift: 130, helmetOn: 150,
  visor0: 160, visor1: 176,
  bump0: 444, bumpHit: 457,
  whip: 498, ride: 506,
};

// ---------------- dialog (lip-sync dari teks) ----------------
const L = {
  dAsk: speak("Mas Budi, ya?", 18, 3.2),
  bYes: speak("Iya, saya!", 50, 3),
  dShout: speak("BUDI... KACAMATA?!", 178, 2.3),
  bShout: speak("DODI?! Yang ngompol pas upacara?!", 226, 2.4),
  dShh: speak("Sstt! Itu rahasia negara!", 298, 2.5),
  dNaik: speak("Ayo naik, Bud!", 482, 2.6),
  bDiskon: speak("Diskon teman, kan?", 520, 2.8),
  dBayar: speak("Tetap bayar, Bud!", 564, 2.6),
};

// ---------------- motor ----------------
const bikeAt = (fr: number): BikeProps => {
  if (fr < T.ride) {
    const u = Math.min(1, fr / T.stop);
    const t = 1 - (1 - u) * (1 - u);
    const x = 1260 + (BIKE_X - 1260) * t;
    const dist = (1260 - BIKE_X) * t;
    const dive = track(fr, [[14, 0], [22, 7, "out"], [28, -3], [34, 1.2], [40, 0]]);
    const idle = fr > 40 ? Math.sin(fr * 1.7) * 0.6 : 0;
    return { x, y: GROUND_Y, scale: S, facing: -1, wheelRot: (dist / (WHEEL_R * S)) * 57.3, dive, bounce: idle };
  }
  const k = fr - T.ride;
  const v = Math.min(16, 4 + k * 0.6);
  const dist = k < 20 ? 4 * k + 0.3 * k * k : 4 * 20 + 0.3 * 400 + (k - 20) * 16;
  return { x: 560 - dist * (v > 0 ? 1 : 1), y: GROUND_Y, scale: S, facing: -1, wheelRot: (dist / (WHEEL_R * S)) * 57.3, dive: -1.5, bounce: Math.sin(fr * 1.3) * 1.6 };
};

// ---------------- Dodi (pengemudi) ----------------
const dodiBase = (fr: number, bike: BikeProps): CharProps => ({
  design: DODI,
  x: bikePoint(bike, BIKE_ANCHOR.riderHip)[0],
  y: bikePoint(bike, BIKE_ANCHOR.riderHip)[1],
  scale: S,
  facing: -1,
  sit: true,
  pose: POSES.ride,
  frame: fr,
  footN: bikePoint(bike, BIKE_ANCHOR.riderFootN),
  footF: bikePoint(bike, BIKE_ANCHOR.riderFootF),
  ikF: bikePoint(bike, BIKE_ANCHOR.gripF),
});

const dodiPose = (fr: number): Pose => {
  let p: Pose = POSES.ride;
  // rem: badan terdorong ke depan lalu kembali (inersia)
  const brake = track(fr, [[12, 0], [22, 1, "out"], [30, -0.4], [38, 0]]);
  p = { ...p, lean: p.lean + brake * 14, head: p.head + brake * 8 };
  // bertanya condong ke penumpang
  p = { ...p, lean: p.lean - 6 + track(fr, [[18, 0], [30, 8], [70, 4]]) };
  // menoleh ke belakang mengambil helm di jok penumpang
  const rb = track(fr, [[88, 0], [T.hook, 1], [T.hook + 8, 1], [T.give, 0]]);
  p = { ...p, lean: p.lean - rb * 26, head: p.head - rb * 6 };
  // curiga: kepala miring
  const sus = track(fr, [[126, 0], [140, 1], [170, 1], [178, 0]]);
  p = { ...p, head: p.head + sus * 10 };
  // kaget mengenali: badan maju
  const rec = track(fr, [[176, 0], [184, 1, "back"], [246, 1], [254, 0.3]]);
  p = { ...p, lean: p.lean + rec * 10, head: p.head - rec * 10 };
  // tersentak saat aib disebut (squash) lalu malu
  const fl = track(fr, [[254, 0], [258, 1, "out"], [266, 0.4], [292, 0.4], [298, 0]]);
  p = { ...p, sq: 1 - fl * 0.09, lean: p.lean - fl * 12, head: p.head + fl * 6 };
  // tertawa: badan terguncang
  if (fr >= 378 && fr < 446) {
    const k = prog(fr, 378, 386) * (1 - prog(fr, 436, 446));
    p = { ...p, lean: p.lean - 10 * k, head: p.head - 16 * k + Math.sin(fr * 0.9) * 5 * k, sq: 1 + Math.sin(fr * 1.1) * 0.045 * k };
  }
  // tos: ancang-ancang ke belakang lalu maju
  const wind = track(fr, [[444, 0], [452, 1], [T.bumpHit, -1, "snap"], [470, -0.6], [496, 0]]);
  p = { ...p, lean: p.lean - wind * 8, sq: (p.sq ?? 1) * (1 - Math.max(0, wind) * 0.05 + Math.max(0, -wind) * 0.04) };
  return p;
};

const dodiFace = (fr: number): Face => {
  const talk = mouthOf([L.dAsk, L.dShout, L.dShh, L.dNaik, L.dBayar], fr, "X");
  if (fr < 126) return { eyes: "open", look: fr < 18 ? [0.6, 0.1] : [0.7, 0], brow: "neutral", mouth: fr < 18 ? "smile" : talk === "X" ? "smile" : talk };
  if (fr < 176) return { eyes: "squint", look: [0.9, -0.1], brow: "skeptic", mouth: fr < 150 ? "frown" : "smirk" };
  if (fr < 254) return { eyes: "wide", look: [0.8, 0], brow: "high", mouth: talk === "X" ? "grin" : talk, blush: 0 };
  if (fr < 298) return { eyes: "wide", look: [0.6, 0.2], brow: "worried", mouth: fr < 262 ? "shock" : "wavy", blush: 0.9, sweat: prog(fr, 262, 296, "in") };
  if (fr < 342) return { eyes: "half", look: [0.5, 0.1], brow: "angry", mouth: talk === "X" ? "wavy" : talk, blush: 0.8 };
  if (fr < 378) return { eyes: "open", look: fr < 360 ? [-0.8, 0.3] : [0.9, 0.2], brow: "worried", mouth: "wavy", blush: 0.6, sweat: prog(fr, 344, 376, "in") };
  if (fr < 446) return { eyes: "happy", brow: "up", mouth: "grin", blush: 0.5 };
  if (fr < T.bumpHit) return { eyes: "squint", look: [0.9, 0], brow: "angry", mouth: "smirk" };
  if (fr < T.ride) return { eyes: talk === "X" ? "happy" : "open", look: [0.8, 0], brow: "up", mouth: talk === "X" ? "grin" : talk, blush: 0.3 };
  // berangkat
  if (fr < 556) return { eyes: "open", look: [0.9, 0], brow: "up", mouth: "smile" };
  return { eyes: talk === "X" ? "happy" : "squint", look: [0.9, 0], brow: "up", mouth: talk === "X" ? "grin" : talk };
};

// ---------------- Budi (penumpang) ----------------
const budiX = (fr: number) => BUDI_X0 + (BUDI_X1 - BUDI_X0) * prog(fr, 74, 108, "inOut") + 36 * prog(fr, 440, 452, "out");

const budiPose = (fr: number): Pose => {
  let p: Pose;
  if (fr < 70) {
    // main HP, menoleh saat motor datang
    const look = prog(fr, 14, 24, "out");
    p = mixPose(POSES.phone, POSES.stand, look * 0.55);
    p = { ...p, head: 18 - look * 30, lean: 6 - look * 10 };
    const yes = track(fr, [[48, 0], [54, 1, "back"], [68, 0.6]]);
    p = { ...p, sq: 1 + yes * 0.04 };
  } else if (fr < 112) {
    const ph = (budiX(fr) - BUDI_X0) / (BUDI_X1 - BUDI_X0);
    p = mixPose(POSES.stand, walkPose(ph * 1.5), prog(fr, 70, 78) * (1 - prog(fr, 104, 112)));
  } else if (fr >= 438 && fr < 456) {
    // satu langkah maju untuk tos
    p = mixPose(POSES.stand, walkPose(0.25 + prog(fr, 440, 452) * 0.5), prog(fr, 438, 442) * (1 - prog(fr, 450, 456)));
  } else {
    p = POSES.stand;
  }
  // memakai helm: kepala sedikit menunduk
  const helm = track(fr, [[132, 0], [142, 1], [152, 0]]);
  p = { ...p, head: p.head + helm * 12 };
  // kaget mengenali
  const shock = track(fr, [[184, 0], [190, 1, "back"], [222, 0.6], [228, 0]]);
  p = { ...p, lean: p.lean - shock * 12, head: p.head - shock * 10, sq: (p.sq ?? 1) * (1 + shock * 0.06) };
  // menunjuk sambil maju
  const poke = track(fr, [[224, 0], [232, 1, "back"], [280, 1], [292, 0]]);
  p = { ...p, lean: p.lean + poke * 10 };
  // canggung
  const awk = track(fr, [[340, 0], [348, 1], [372, 1], [378, 0]]);
  p = { ...p, head: p.head + awk * 10 };
  // tertawa membungkuk
  if (fr >= 372 && fr < 446) {
    const k = prog(fr, 372, 380) * (1 - prog(fr, 436, 446));
    const bl = mixPose(p, POSES.bellyLaugh, k);
    p = { ...bl, armN: p.armN, armF: p.armF, head: bl.head + Math.sin(fr * 0.95 + 1) * 6 * k, sq: 1 + Math.sin(fr * 1.05 + 0.5) * 0.05 * k };
  }
  const wind = track(fr, [[444, 0], [452, 1], [T.bumpHit, -1, "snap"], [470, -0.6], [496, 0]]);
  p = { ...p, lean: p.lean - wind * 8, sq: (p.sq ?? 1) * (1 - Math.max(0, wind) * 0.05 + Math.max(0, -wind) * 0.04) };
  return p;
};

const budiFace = (fr: number): Face => {
  const talk = mouthOf([L.bYes, L.bShout, L.bDiskon], fr, "X");
  if (fr < 14) return { eyes: "half", look: [0.5, 0.9], brow: "neutral", mouth: "X" };
  if (fr < 70) return { eyes: "open", look: [0.8, 0], brow: fr < 30 ? "up" : "neutral", mouth: talk === "X" ? "smile" : talk };
  if (fr < 184) return { eyes: "open", look: [0.7, fr > 126 && fr < 150 ? -0.7 : 0], brow: "neutral", mouth: "smile" };
  if (fr < 226) return { eyes: "wide", look: [0.8, 0], brow: "high", mouth: "shock" };
  if (fr < 298) return { eyes: talk === "X" ? "happy" : "open", look: [0.8, 0], brow: "up", mouth: talk === "X" ? "grin" : talk };
  if (fr < 340) return { eyes: "squint", look: [0.8, 0], brow: "skeptic", mouth: "smirk" };
  if (fr < 372) return { eyes: "open", look: fr < 358 ? [-0.9, -0.4] : [0.9, 0.1], brow: "worried", mouth: "wavy" };
  if (fr < 446) return { eyes: "happy", brow: "up", mouth: "grin", blush: 0.5 };
  if (fr < T.bumpHit) return { eyes: "squint", look: [0.9, 0], brow: "angry", mouth: "smirk" };
  if (fr < T.ride) return { eyes: "happy", brow: "up", mouth: "grin", blush: 0.3 };
  if (fr < 556) return { eyes: talk === "X" ? "open" : "squint", look: [0.9, 0], brow: "up", mouth: talk === "X" ? "smile" : talk };
  return { eyes: "happy", look: [0.9, 0], brow: "up", mouth: "grin" };
};

// ---------------- benda: HP dan helm cadangan ----------------
const Phone: React.FC = () => (
  <g transform="translate(-4 14) rotate(-10)">
    <path d={rrect(-18, -6, 36, 62, 7)} fill={C.ink} stroke={C.line} strokeWidth={4} />
    <path d={rrect(-13, -1, 26, 50, 4)} fill="#7FD6C2" />
    <path d="M-8 8 H8 M-8 16 H4" stroke={C.white} strokeWidth={3} strokeLinecap="round" />
  </g>
);

const HELMET_S = S * 0.98;

/** Posisi helm cadangan di dunia (pusat helm = pusat kepala pemakainya). */
/** helm cadangan tergeletak di jok penumpang */
const seatHelmet = (bike: BikeProps) => bikePoint(bike, [-112, -212]);
/** pergelangan Dodi relatif ke pusat helm saat memegang (tepi atas-belakang) */
const HOLD_D: readonly [number, number] = [58, -44];
const HANDOFF: [number, number] = [560, 1292];

const helmetAt = (fr: number, bike: BikeProps, dodiWrist: readonly [number, number], budiHead: readonly [number, number]): [number, number] | null => {
  if (fr >= T.helmetOn) return null;
  if (fr < T.hook) return seatHelmet(bike);
  if (fr < T.give + 2) return [dodiWrist[0] - HOLD_D[0], dodiWrist[1] - HOLD_D[1]];
  if (fr < T.lift) return HANDOFF;
  // diangkat Budi sedikit di atas kepala, lalu turun dipakai
  const over: [number, number] = [budiHead[0] + 6, budiHead[1] - 42];
  if (fr < T.helmetOn - 8) {
    const t = prog(fr, T.lift, T.helmetOn - 8, "inOut");
    return [HANDOFF[0] + (over[0] - HANDOFF[0]) * t, HANDOFF[1] + (over[1] - HANDOFF[1]) * t];
  }
  const t = prog(fr, T.helmetOn - 8, T.helmetOn, "in");
  return [over[0] + (budiHead[0] - over[0]) * t, over[1] + (budiHead[1] - over[1]) * t];
};

/** Titik tos: tengah antara kedua bahu dekat saat benturan (dihitung dari rig, bukan ditebak). */
const contactPoint = (): [number, number] => {
  const fr = T.bumpHit;
  const bike = bikeAt(fr);
  const dq = query({ ...dodiBase(fr, bike), pose: dodiPose(fr) });
  const bq = query({ design: BUDI, x: budiX(fr), y: GROUND_Y, scale: S, facing: 1, pose: budiPose(fr), frame: fr });
  return [(dq.shoulderN[0] + bq.shoulderN[0]) / 2, (dq.shoulderN[1] + bq.shoulderN[1]) / 2 + 24];
};
const FIST = 42; // pergelangan ke ujung kepalan (dunia)

// ---------------- kamera ----------------
const camAt = (fr: number): Cam => {
  if (fr >= T.ride) {
    const b = bikeAt(fr);
    return { x: b.x - 10, y: 1260, zoom: 1.4 };
  }
  const base = camPath(fr, [
    [0, { x: 640, y: 1110, zoom: 1.06 }],
    [40, { x: 580, y: 1110, zoom: 1.1 }],
    [70, { x: 575, y: 1110, zoom: 1.12 }],
    [118, { x: 585, y: 1120, zoom: 1.26 }],
    [176, { x: 590, y: 1120, zoom: 1.42 }],
    [240, { x: 592, y: 1120, zoom: 1.48 }],
    [336, { x: 594, y: 1130, zoom: 1.52 }],
    [378, { x: 590, y: 1140, zoom: 1.38 }],
    [446, { x: 590, y: 1150, zoom: 1.44 }],
    [T.bumpHit, { x: 590, y: 1180, zoom: 1.62 }],
    [492, { x: 588, y: 1170, zoom: 1.5 }],
    [T.whip, { x: 600, y: 1170, zoom: 1.5 }],
    [T.ride, { x: 480, y: 1170, zoom: 1.56 }],
  ]);
  const [sx, sy] = shake(fr, T.bumpHit, 10, 12);
  const [bx, by] = shake(fr, T.stop, 8, 6);
  return { ...base, x: base.x + sx + bx, y: base.y + sy + by };
};

// ---------------- adegan ----------------
export const Scene: React.FC<{ frame: number; noText?: boolean }> = ({ frame: fr, noText }) => {
  const bike = bikeAt(fr);
  const riding = fr >= T.ride;
  const cam = camAt(fr);

  // ----- Dodi -----
  const dBase: CharProps = { ...dodiBase(fr, bike), pose: dodiPose(fr), face: dodiFace(fr), visor: track(fr, [[T.visor0 + 8, 0], [T.visor1, 1, "back"]]) };
  const grip = bikePoint(bike, BIKE_ANCHOR.gripN);
  const sHelm = seatHelmet(bike);
  const dodiQ0 = query(dBase);
  const fkW = (a: ArmPose) => query({ ...dBase, ikN: undefined, pose: { ...dBase.pose, armN: a } }).wristN;
  const dHead = dodiQ0.head;
  const contactP = contactPoint();
  const dKeys: ArmKey[] = riding
    ? [[0, { w: grip, hand: "grip" }]]
    : [
        [T.hook - 8, { w: grip, hand: "grip" }],
        [T.hook, { w: [sHelm[0] + HOLD_D[0], sHelm[1] + HOLD_D[1]], hand: "grip" }],
        [T.hook + 2, { w: [sHelm[0] + HOLD_D[0], sHelm[1] + HOLD_D[1]], hand: "grip" }],
        [T.give, { w: [HANDOFF[0] + HOLD_D[0], HANDOFF[1] + HOLD_D[1]], hand: "grip" }],
        [T.release, { w: [HANDOFF[0] + HOLD_D[0], HANDOFF[1] + HOLD_D[1]], hand: "grip" }],
        [T.release + 10, { w: dodiQ0.hipAt(40, -10), hand: "open" }],
        [T.visor0, { w: dodiQ0.hipAt(40, -10), hand: "open" }],
        [T.visor0 + 8, { w: [dHead[0] - 88, dHead[1] + 14], hand: "pinch" }],
        [T.visor1, { w: [dHead[0] - 30, dHead[1] - 96], hand: "pinch" }, "out"],
        [184, { fk: { sh: 92, el: 6, hand: "point" } }, "back"],
        [244, { fk: { sh: 84, el: 12, hand: "point" } }],
        [256, { fk: { sh: 14, el: 150, hand: "spread", wr: -20 } }, "out"],
        [290, { fk: { sh: 10, el: 150, hand: "spread", wr: -20 } }],
        [298, { w: [dodiQ0.mouth[0] + 6, dodiQ0.mouth[1] + 66], hand: "point" }],
        [338, { w: [dodiQ0.mouth[0] + 6, dodiQ0.mouth[1] + 66], hand: "point" }],
        [350, { w: [dHead[0] + 46, dHead[1] + 6], hand: "open" }],
        [372, { w: [dHead[0] + 46, dHead[1] + 6], hand: "open" }],
        [378, { w: dodiQ0.hipAt(40, -10), hand: "open" }],
        // tertawa: menepuk paha sendiri berulang
        [446, { w: dodiQ0.hipAt(46, -14), hand: "open" }],
        [450, { w: [contactP[0] + 165, contactP[1] - 6], hand: "fist" }],
        [452, { w: [contactP[0] + 168, contactP[1] - 8], hand: "fist" }],
        [T.bumpHit, { w: [contactP[0] + FIST, contactP[1]], hand: "fist" }, "snap"],
        [488, { w: [contactP[0] + FIST, contactP[1]], hand: "fist" }],
        [T.whip, { w: grip, hand: "grip" }],
      ];
  const dArm = armTrack(fr, dKeys, fkW, "grip");
  // tepuk paha saat tertawa; garuk helm saat canggung
  let dIk = dArm.ik;
  if (!riding && fr >= 352 && fr < 372 && dIk) dIk = [dIk[0] + Math.sin(fr * 1.3) * 7, dIk[1] + Math.cos(fr * 1.3) * 9];
  if (!riding && fr >= 382 && fr < 440 && dIk) {
    const slap = Math.abs(Math.sin((fr - 382) * 0.42));
    dIk = [dIk[0], dIk[1] - slap * 46];
  }
  const dodi: CharProps = { ...dBase, ikN: dIk, pose: dArm.arm ? { ...dBase.pose, armN: dArm.arm } : { ...dBase.pose, armN: { ...dBase.pose.armN, hand: dArm.hand } } };
  const dodiQ = query(dodi);

  // ----- Budi -----
  let budi: CharProps;
  let helm: [number, number] | null = null;
  if (!riding) {
    const bp = budiPose(fr);
    const bBase: CharProps = { design: BUDI, x: budiX(fr), y: GROUND_Y, scale: S, facing: 1, pose: bp, face: budiFace(fr), frame: fr, helmet: fr >= T.helmetOn };
    const bq0 = query(bBase);
    helm = helmetAt(fr, bike, dodiQ.wristN, bq0.head);
    const fkB = (which: "N" | "F") => (a: ArmPose) =>
      which === "N" ? query({ ...bBase, pose: { ...bp, armN: a } }).wristN : query({ ...bBase, pose: { ...bp, armF: a } }).wristF;
    const hp = helm ?? bq0.head;
    const belly = bq0.torsoAt(24, -50);
    const nKeys: ArmKey[] = [
      [0, { fk: POSES.phone.armN }],
      [58, { fk: POSES.phone.armN }],
      [68, { w: bq0.hipAt(26, 4), hand: "open" }],
      [76, { fk: walkPose(0).armN }],
      [104, { fk: bp.armN }],
      [T.budiGrab - 6, { fk: POSES.stand.armN }],
      [T.budiGrab, { w: [hp[0] - 74, hp[1] + 10], hand: "grip" }],
      [T.helmetOn, { w: [hp[0] - 74, hp[1] + 10], hand: "grip" }],
      [T.helmetOn + 12, { fk: POSES.stand.armN }],
      [186, { fk: POSES.stand.armN }],
      [192, { fk: POSES.surprised.armN }, "back"],
      [224, { fk: POSES.surprised.armN }],
      [232, { fk: { sh: 112, el: 6, hand: "point", wr: -6 } }, "back"],
      [280, { fk: { sh: 106, el: 10, hand: "point", wr: -6 } }],
      [298, { w: [bq0.mouth[0] - 8, bq0.mouth[1] + 40], hand: "open" }],
      [340, { w: [bq0.mouth[0] - 8, bq0.mouth[1] + 40], hand: "open" }],
      [350, { w: bq0.torsoAt(-2, -96), hand: "grip" }],
      [372, { w: bq0.torsoAt(6, -88), hand: "grip" }],
      [380, { w: belly, hand: "open" }],
      [438, { w: belly, hand: "open" }],
      [446, { fk: POSES.stand.armN }],
      [450, { w: [contactP[0] - 165, contactP[1] - 6], hand: "fist" }],
      [452, { w: [contactP[0] - 168, contactP[1] - 8], hand: "fist" }],
      [T.bumpHit, { w: [contactP[0] - FIST, contactP[1]], hand: "fist" }, "snap"],
      [490, { w: [contactP[0] - FIST, contactP[1]], hand: "fist" }],
      [T.ride, { fk: POSES.stand.armN }],
    ];
    const fKeys: ArmKey[] = [
      [0, { fk: POSES.stand.armF }],
      [44, { fk: POSES.stand.armF }],
      [52, { fk: POSES.wave.armN }, "back"],
      [66, { fk: { ...POSES.wave.armN, sh: 140 } }],
      [76, { fk: walkPose(0).armF }],
      [104, { fk: bp.armF }],
      [T.release, { fk: POSES.stand.armF }],
      [T.release + 6, { w: [hp[0] + 70, hp[1] + 6], hand: "grip" }],
      [T.helmetOn, { w: [hp[0] + 70, hp[1] + 6], hand: "grip" }],
      [T.helmetOn + 12, { fk: POSES.stand.armF }],
      [186, { fk: POSES.stand.armF }],
      [192, { fk: POSES.surprised.armF }, "back"],
      [228, { fk: POSES.stand.armF }],
      [298, { w: bq0.hipAt(-30, -6), hand: "fist" }],
      [338, { w: bq0.hipAt(-30, -6), hand: "fist" }],
      [350, { w: bq0.torsoAt(14, -70), hand: "grip" }],
      [372, { w: bq0.torsoAt(16, -66), hand: "grip" }],
      [380, { w: [belly[0] - 14, belly[1] + 26], hand: "open" }],
      [438, { w: [belly[0] - 14, belly[1] + 26], hand: "open" }],
      [446, { fk: POSES.stand.armF }],
    ];
    // walk: lengan mengayun pakai pose jalan langsung
    const walking = fr >= 76 && fr < 104;
    const nA = walking ? { arm: bp.armN, hand: bp.armN.hand } : armTrack(fr, nKeys, fkB("N"), "open");
    const fA = walking ? { arm: bp.armF, hand: bp.armF.hand } : armTrack(fr, fKeys, fkB("F"), "open");
    budi = {
      ...bBase,
      ikN: "ik" in nA ? nA.ik : undefined,
      ikF: "ik" in fA ? fA.ik : undefined,
      pose: { ...bp, armN: nA.arm ?? { ...bp.armN, hand: nA.hand }, armF: fA.arm ?? { ...bp.armF, hand: fA.hand } },
      holdN: fr < 66 ? <Phone /> : undefined,
    };
  } else {
    // dibonceng
    const bh = bikePoint(bike, BIKE_ANCHOR.passengerHip);
    const rail = bikePoint(bike, BIKE_ANCHOR.rail);
    const lean = 4 + Math.sin(fr * 0.5) * 1.5;
    const laughing = fr >= 556;
    budi = {
      design: BUDI, x: bh[0], y: bh[1], scale: S, facing: -1, sit: true, frame: fr, helmet: true,
      pose: { ...POSES.ride, lean, head: laughing ? -12 + Math.sin(fr * 0.9) * 5 : -4, armN: { sh: 0, el: 0, hand: "grip" }, armF: { sh: 0, el: 0, hand: "grip" }, sq: laughing ? 1 + Math.sin(fr * 1.1) * 0.03 : 1 },
      face: budiFace(fr),
      footN: bikePoint(bike, BIKE_ANCHOR.passengerFoot),
      footF: bikePoint(bike, [BIKE_ANCHOR.passengerFoot[0] - 6, BIKE_ANCHOR.passengerFoot[1] - 2]),
      ikN: [rail[0] - 8, rail[1] + 4],
      ikF: fr < 552 ? [rail[0] - 18, rail[1]] : [rail[0] - 18, rail[1]],
    };
  }
  const budiQ = query(budi);

  // ----- balon kata (ruang layar) -----
  const sc = (p: readonly [number, number]) => toScreen(cam, p);
  const dm = sc(dodiQ.mouth);
  const bm = sc(budiQ.mouth);

  // smear tangan saat tos
  // smear: jejak kepalan dari posisi frame sebelumnya ke posisi sekarang (hanya 2 frame tercepat)
  const smear = !riding && (fr === T.bumpHit - 1 || fr === T.bumpHit - 2);
  const fistAt = (f: number, side: 1 | -1): [number, number] => {
    const t = prog(f, 452, T.bumpHit, "snap");
    const wx = contactP[0] + side * (168 - (168 - FIST) * t);
    return [wx - side * FIST * 0.55, contactP[1] - 8 + 8 * t];
  };

  const bikeStretch = fr < 14 ? 1.14 - prog(fr, 0, 14) * 0.14 : 1;
  const echo = fr < 12;

  const bikeLayer = (
    <g>
      <GroundShadow x={bike.x} y={GROUND_Y} w={420 * S} />
      {!riding ? <GroundShadow x={budi.x} y={GROUND_Y} w={140 * S} /> : null}
      <g transform={`translate(${bike.x} ${GROUND_Y}) scale(${bikeStretch} ${1 / Math.sqrt(bikeStretch)}) translate(${-bike.x} ${-GROUND_Y})`}>
        {echo
          ? [90, 180].map((o, i) => (
              <g key={o} transform={`translate(${o * (1 - fr / 12)} 0)`} opacity={0.25 - i * 0.1}>
                <Motorbike {...bike} />
              </g>
            ))
          : null}
        {riding ? <Character {...budi} layer="back" /> : null}
        <Character {...dodi} layer="back" />
        <Motorbike {...bike} layer="wheels" />
        <Motorbike {...bike} layer="body" />
        {riding ? <Character {...budi} layer="front" /> : null}
        <Character {...dodi} layer="front" />
      </g>
    </g>
  );

  const helmetEl = helm ? (
    <g transform={`translate(${helm[0]} ${helm[1]}) scale(${HELMET_S}) rotate(${fr < T.hook + 6 ? 8 : fr < T.lift ? -6 : 0})`}>
      <RigRoot flip={1}>
        <Bone>
          <Helmet visor={1} worn={false} />
        </Bone>
      </RigRoot>
    </g>
  ) : null;

  return (
    <AbsoluteFill style={{ backgroundColor: C.sky }}>
      <Camera cam={cam}>
        <Street frame={fr} />
        <Layer depth={1}>
          {fr < 22 ? <SpeedLines x={bike.x + 260} y={GROUND_Y - 160} h={240} len={320} dir={1} frame={fr} opacity={1 - prog(fr, 12, 22)} /> : null}
          <Dust x={bike.x + 150} y={GROUND_Y} frame={fr} at={14} dir={1} size={1.2} />
          <Impact x={contactP[0]} y={contactP[1] + 4} frame={fr} at={T.bumpHit} size={0.95} />
          {bikeLayer}
          {!riding ? <Character {...budi} /> : null}
          {helmetEl}
          {/* tangan dekat digambar lagi di atas helm: jari benar-benar di depan tepi helm */}
          {helm && fr >= T.hook && fr < T.release + 2 ? <Character {...dodi} layer="hand" /> : null}
          {helm && fr >= T.budiGrab ? <Character {...budi} layer="hand" /> : null}
          {smear ? <SmearStreak from={fistAt(fr - 3, 1)} to={fistAt(fr, 1)} r={28} color={C.skinRim} opacity={0.9} /> : null}
          {smear ? <SmearStreak from={fistAt(fr - 3, -1)} to={fistAt(fr, -1)} r={28} color={C.skinRim} opacity={0.9} /> : null}
          {smear ? <Character {...dodi} layer="hand" /> : null}
          {smear ? <Character {...budi} layer="hand" /> : null}
          {riding ? <SpeedLines x={bike.x + 300} y={GROUND_Y - 200} h={320} len={260} dir={1} frame={fr} opacity={0.8} seed="ride" /> : null}
        </Layer>
        {riding ? <Foreground every={900} /> : null}
      </Camera>

      {/* ---- teks layar ---- */}
      {noText ? null : <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <Card frame={fr} x={540} y={385} at={-5} until={44} title="Order baru masuk!" sub="Jemput: Budi S. - 200 m" icon="1" color={C.jacket} />
        <Bubble frame={fr} x={740} y={600} text={"Mas Budi, ya?"} line={L.dAsk} at={18} until={66} tail={dm} name="DODI" nameColor={C.jacket} />
        <Bubble frame={fr} x={270} y={565} text={"Iya, saya!"} line={L.bYes} at={50} until={88} tail={bm} name="BUDI" nameColor={C.shirt} />
        <Bubble frame={fr} x={760} y={520} text={"Kok... kayak\nkenal?"} at={128} until={172} tail={dm} kind="think" fs={54} />
        <Bubble frame={fr} x={680} y={470} text={"BUDI...\nKACAMATA?!"} line={L.dShout} at={178} until={224} tail={dm} kind="shout" fs={66} name="DODI" nameColor={C.jacket} />
        <Bubble frame={fr} x={360} y={520} text={"DODI?! Yang ngompol\npas upacara?!"} line={L.bShout} at={226} until={294} tail={bm} fs={54} name="BUDI" nameColor={C.shirt} />
        <Bubble frame={fr} x={700} y={500} text={"Sstt! Itu\nrahasia negara!"} line={L.dShh} at={298} until={342} tail={dm} fs={56} name="DODI" nameColor={C.jacket} />
        <Bubble frame={fr} x={540} y={600} text={". . ."} at={346} until={372} fs={64} />
        <Sfx frame={fr} text="HAHAHA!" x={540} y={560} at={378} until={440} fs={130} rot={-5} fill={C.stripe} wobble />
        <Sfx frame={fr} text="DUK!" x={560} y={520} at={T.bumpHit} until={480} fs={150} rot={-8} fill={C.impact2} />
        <Bubble frame={fr} x={720} y={560} text={"Ayo naik, Bud!"} line={L.dNaik} at={482} until={500} tail={dm} name="DODI" nameColor={C.jacket} />
        <Bubble frame={fr} x={690} y={440} text={"Diskon teman,\nkan?"} line={L.bDiskon} at={518} until={556} tail={bm} name="BUDI" nameColor={C.shirt} />
        <Bubble frame={fr} x={380} y={440} text={"Tetap bayar,\nBud!"} line={L.dBayar} at={562} until={606} tail={dm} name="DODI" nameColor={C.jacket} />
        <Sfx frame={fr} text="CIIIT!" x={800} y={1560} at={4} until={32} fs={110} rot={-4} fill={C.white} />
      </svg>}
      <Swish frame={fr} at={T.whip} />
    </AbsoluteFill>
  );
};

export const OjolTemanSD: React.FC = () => {
  const frame = useCurrentFrame();
  return <Scene frame={frame} />;
};

/** Sampul 1080x1350: momen tos dengan judul. */
export const OjolTemanSDCover: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.sky, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, top: -300, width: 1080, height: 1920 }}>
      <Scene frame={T.bumpHit + 3} noText />
    </div>
    <svg width={1080} height={1350} viewBox="0 0 1080 1350" style={{ position: "absolute", inset: 0 }}>
      <g transform="translate(540 150) rotate(-3)">
        <rect x={-430} y={-110} width={860} height={200} rx={36} fill={C.white} stroke={C.line} strokeWidth={10} />
        <text x={0} y={-12} textAnchor="middle" fontFamily={SFX_FONT} fontSize={92} fill={C.jacket} stroke={C.line} strokeWidth={8} paintOrder="stroke">
          PENUMPANGKU...
        </text>
        <text x={0} y={70} textAnchor="middle" fontFamily={SFX_FONT} fontSize={84} fill={C.shirt} stroke={C.line} strokeWidth={8} paintOrder="stroke">
          TEMAN SD?!
        </text>
      </g>
    </svg>
  </AbsoluteFill>
);
