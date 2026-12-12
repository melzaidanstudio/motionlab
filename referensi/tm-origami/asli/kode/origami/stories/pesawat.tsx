/**
 * "Pesawat Kertas" - cerita tanpa kata, 18 detik (540 frame, 30 fps), gaya Origami.
 *
 * Beat (frame):
 *   0-28    HOOK: lembar merah di atas kotak masu melipat sudutnya sendiri (punggung putih terlihat), tangan anak menekan
 *   28-74   lembar dilipat dua, sayap dilipat keluar: jadi pesawat
 *   74-96   anak mengangkat pesawat, tersenyum lebar
 *   102     sapuan kertas -> kamera samping: anak membidik, menarik pesawat ke belakang kepala (113), melempar lewat atas bahu (lepas di 122)
 *   122-236 kamera mengejar dekat: pesawat terbang rendah di atas atap, rumah-rumah melipat-tegak saat dilewati, pasar, sungai
 *   236-318 loop kecil di atas sungai kertas, dilihat dari samping-atas: perahu, bangau kertas berputar, rumah tepi sungai
 *   318     sapuan kertas -> pesawat berbelok pulang, kamera mengejar menyapu atap; anak terlihat jauh melambai
 *   478     pesawat mendarat di tangan anak; anak tersenyum (mata terpejam bahagia)
 *   492-540 kalimat penutup
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { PaperPlane, type PlaneFold } from "../kit/plane";
import { PaperChild, lookAtHead, type ChildPose, type Face } from "../kit/child";
import { Cloud, Crane, FanTree, Ground, House, MasuBox, Mountain, PaperBoat, PaperHill, PaperRiver, PaperSun, Patch, SkyBackdrop, Stall, TentHill, Tree, type HouseSpec } from "../kit/village";
import { DAYLIGHT, PaperCamera, PaperLightRig, type CamSpec } from "../kit/light";
import { makeFlight } from "../kit/flight";
import { KAMI, paper, rect } from "../kit/paper";
import { Slab } from "../kit/fold";
import { add, DEG, keys, keysV, lerp, mix, ramp, sway, type V3 } from "../kit/motion";
import { PaperGrain, PaperLabel, PaperSweep } from "../kit/overlay";

export const DURATION = 540;

// ---------------------------------------------------------------------------------------------
// Tata letak dunia

const CHILD_AT: V3 = [0, 0, 0];
const CHILD_YAW = Math.PI; // menghadap -z (ke kampung)
const BOX_AT: V3 = [0, 0, -0.36];
const BOX_H = 0.38;
const SHEET_Y = BOX_H + 0.022;
const PLANE_COLOR = KAMI.vermilion;
const RELEASE = 122;
const WINDUP = 113; // ancang-ancang penuh (pesawat di belakang kepala)
const OVERHAND = 118; // pesawat lewat di atas bahu
const THROW_AT: V3 = [0.14, 1.22, -0.46]; // titik lepas: masih dalam jangkauan lengan
const CATCH = 478;
const SWEEP1 = 102;
const SWEEP2 = 318;

/** titik dunia -> lokal anak */
const toLocal = (w: V3): V3 => {
  const c = Math.cos(-CHILD_YAW);
  const s = Math.sin(-CHILD_YAW);
  const x = w[0] - CHILD_AT[0];
  const z = w[2] - CHILD_AT[2];
  return [x * c + z * s, w[1] - CHILD_AT[1], -x * s + z * c];
};

const CATCH_AT: V3 = [0.0, 0.84, -0.5];

const FLIGHT = makeFlight([
  // pergi: rendah di atas atap (1.2-1.5), di antara rumah, lewat pasar
  { at: THROW_AT, f: RELEASE },
  { at: [0.1, 1.5, -2.0], f: 136 },
  { at: [-0.2, 1.35, -4.2], f: 156 },
  { at: [0.1, 1.25, -6.8], f: 178 },
  { at: [0.6, 1.35, -9.2], f: 199 },
  { at: [0.75, 1.5, -11.6], f: 219 },
  { at: [0.85, 1.65, -13.6], f: 236 },
  // loop kecil di atas sungai (pusat ~[0.95, 2.45, -14.9], jari-jari ~0.75)
  { at: [0.88, 1.72, -14.75], f: 248 },
  { at: [0.92, 2.42, -15.68], f: 260 },
  { at: [0.96, 3.2, -14.9], f: 273 },
  { at: [1.0, 2.45, -14.12], f: 286 },
  { at: [1.04, 1.74, -14.9], f: 298 },
  { at: [1.2, 1.8, -16.5], f: 311 },
  // belok pulang di ujung kampung
  { at: [1.9, 1.95, -18.3], f: 325 },
  { at: [3.2, 2.05, -19.2], f: 339 },
  { at: [4.4, 1.95, -18.0], f: 353 },
  { at: [4.5, 1.8, -15.4], f: 368 },
  // pulang: menyapu atap rumah
  { at: [3.9, 1.6, -12.2], f: 386 },
  { at: [2.9, 1.5, -8.6], f: 406 },
  { at: [1.8, 1.45, -5.2], f: 426 },
  { at: [0.9, 1.35, -2.6], f: 444 },
  { at: [0.35, 1.05, -1.2], f: 461 },
  { at: [CATCH_AT[0], CATCH_AT[1] + 0.05, CATCH_AT[2]], f: CATCH },
]);

const HOUSES: HouseSpec[] = [
  { at: [-1.9, 0, 2.2], yaw: 0.3, w: 1.0, d: 0.9, h: 0.72, wall: "#f4e4c8", roof: KAMI.vermilion },
  { at: [2.3, 0, 1.8], yaw: -0.5, w: 0.9, d: 0.8, h: 0.65, wall: "#d8e8ee", roof: KAMI.indigo, door: KAMI.mustard },
  { at: [-1.5, 0, -3.3], yaw: 0.2, w: 1.0, d: 0.9, h: 0.7, wall: "#f4e4c8", roof: KAMI.teal },
  { at: [1.5, 0, -3.9], yaw: -0.25, w: 0.9, d: 0.85, h: 0.66, wall: "#f7d9cc", roof: KAMI.indigo, door: KAMI.teal },
  { at: [-2.3, 0, -5.7], yaw: 0.5, w: 1.1, d: 0.9, h: 0.72, wall: "#e9efd6", roof: KAMI.vermilion },
  { at: [1.3, 0, -6.6], yaw: 0.1, w: 1.0, d: 0.9, h: 0.75, wall: "#f4e4c8", roof: KAMI.plum, door: KAMI.indigo },
  { at: [-0.9, 0, -8.0], yaw: -0.3, w: 0.9, d: 0.8, h: 0.62, wall: "#d8e8ee", roof: KAMI.mustard, door: KAMI.vermilion },
  { at: [2.7, 0, -8.2], yaw: 0.35, w: 1.0, d: 0.9, h: 0.7, wall: "#f7d9cc", roof: KAMI.teal },
  { at: [-2.6, 0, -9.2], yaw: 0.15, w: 1.0, d: 0.9, h: 0.7, wall: "#f4e4c8", roof: KAMI.indigo },
  { at: [3.9, 0, -4.9], yaw: -0.6, w: 1.0, d: 0.9, h: 0.7, wall: "#e9efd6", roof: KAMI.vermilion },
  { at: [4.3, 0, -10.0], yaw: 0.4, w: 1.1, d: 0.9, h: 0.74, wall: "#f4e4c8", roof: KAMI.plum },
  { at: [5.8, 0, -7.0], yaw: -0.2, w: 1.0, d: 0.9, h: 0.7, wall: "#d8e8ee", roof: KAMI.mustard },
  { at: [-3.8, 0, -2.6], yaw: 0.6, w: 1.0, d: 0.9, h: 0.7, wall: "#f7d9cc", roof: KAMI.indigo },
  { at: [-1.0, 0, -18.5], yaw: 0.2, w: 1.0, d: 0.9, h: 0.7, wall: "#f4e4c8", roof: KAMI.vermilion },
  { at: [2.6, 0, -23.0], yaw: -0.3, w: 1.0, d: 0.9, h: 0.7, wall: "#e9efd6", roof: KAMI.teal },
  // tepi sungai (latar shot loop, kamera memandang ke -x)
  { at: [-3.0, 0, -12.8], yaw: 1.4, w: 1.0, d: 0.9, h: 0.7, wall: "#f7d9cc", roof: KAMI.mustard, door: KAMI.indigo },
  { at: [-2.4, 0, -16.6], yaw: 1.7, w: 1.0, d: 0.9, h: 0.72, wall: "#f4e4c8", roof: KAMI.indigo },
  { at: [-4.6, 0, -14.9], yaw: 1.5, w: 0.9, d: 0.8, h: 0.66, wall: "#d8e8ee", roof: KAMI.vermilion, door: KAMI.mustard },
  { at: [-6.2, 0, -12.6], yaw: 1.3, w: 1.0, d: 0.9, h: 0.7, wall: "#e9efd6", roof: KAMI.plum },
  { at: [-6.6, 0, -17.0], yaw: 1.6, w: 1.0, d: 0.9, h: 0.7, wall: "#f4e4c8", roof: KAMI.teal },
  { at: [6.8, 0, -13.0], yaw: -1.4, w: 1.0, d: 0.9, h: 0.7, wall: "#f7d9cc", roof: KAMI.indigo },
];

/** Rumah di jalur pergi melipat-tegak ~10 frame sebelum pesawat lewat; lainnya sudah berdiri. */
const popFrame = (h: HouseSpec): number | undefined => {
  if (h.at[2] > -1 || h.at[2] < -11) return undefined;
  for (let f = RELEASE; f < 240; f++) {
    const p = FLIGHT.pos(f);
    if (p[2] < h.at[2] + 2.6) return f - 12;
  }
  return undefined;
};
const HOUSES_POP = HOUSES.map((h) => ({ ...h, pop: popFrame(h) }));

const TREES: { at: V3; h: number; c: string; fan?: boolean; seed: number }[] = [
  { at: [-1.0, 0, 1.4], h: 1.3, c: KAMI.leaf, seed: 1 },
  { at: [1.3, 0, 2.9], h: 1.5, c: KAMI.moss, seed: 2, fan: true },
  { at: [-3.0, 0, 3.6], h: 1.6, c: KAMI.moss, seed: 3 },
  { at: [3.4, 0, 3.4], h: 1.4, c: KAMI.leaf, seed: 4 },
  { at: [-0.4, 0, 4.4], h: 1.5, c: KAMI.leaf, seed: 5, fan: true },
  { at: [-2.6, 0, -1.6], h: 1.2, c: KAMI.leaf, seed: 6 },
  { at: [2.6, 0, -2.4], h: 1.3, c: KAMI.moss, seed: 7, fan: true },
  { at: [-0.4, 0, -5.3], h: 1.1, c: KAMI.moss, seed: 8 },
  { at: [3.0, 0, -6.0], h: 1.2, c: KAMI.leaf, seed: 9 },
  { at: [-3.4, 0, -7.2], h: 1.4, c: KAMI.leaf, seed: 10, fan: true },
  { at: [0.4, 0, -9.0], h: 1.0, c: KAMI.leaf, seed: 11 },
  { at: [5.0, 0, -12.0], h: 1.4, c: KAMI.moss, seed: 12 },
  { at: [-2.0, 0, -12.6], h: 1.3, c: KAMI.leaf, seed: 13, fan: true },
  { at: [3.4, 0, -12.8], h: 1.2, c: KAMI.leaf, seed: 14 },
  { at: [-0.6, 0, -16.6], h: 1.4, c: KAMI.moss, seed: 15 },
  { at: [3.0, 0, -16.8], h: 1.3, c: KAMI.leaf, seed: 16, fan: true },
  { at: [5.6, 0, -16.2], h: 1.5, c: KAMI.leaf, seed: 17 },
  { at: [0.8, 0, -20.5], h: 1.6, c: KAMI.moss, seed: 18 },
  { at: [6.2, 0, -21.0], h: 1.5, c: KAMI.leaf, seed: 19, fan: true },
  { at: [5.2, 0, -2.0], h: 1.4, c: KAMI.moss, seed: 20 },
  { at: [-4.4, 0, -4.6], h: 1.5, c: KAMI.moss, seed: 21 },
];

// ---------------------------------------------------------------------------------------------
// Pesawat: lipatan, posisi, arah

const easeLinear = (t: number) => t;

const planeFold = (f: number): PlaneFold => ({
  corner: ramp(f, -8, 16),
  half: ramp(f, 26, 46),
  wing: ramp(f, 50, 70),
  flutter: f > RELEASE && f < CATCH ? Math.sin(f * 0.55) * 4 * DEG : 0,
});

/** posisi pesawat saat dipegang (sebelum lepas) */
const heldPos = (f: number): V3 =>
  keysV(
    f,
    [0, 26, 44, 56, 74, 90, SWEEP1, 105, 109, WINDUP, OVERHAND, RELEASE],
    [
      [0, SHEET_Y, BOX_AT[2]],
      [0, SHEET_Y, BOX_AT[2]],
      [0, SHEET_Y + 0.2, BOX_AT[2]],
      [0, SHEET_Y + 0.2, BOX_AT[2]],
      [0, SHEET_Y + 0.22, BOX_AT[2]],
      [0.05, 1.08, -0.46],
      [0.07, 1.1, -0.44],
      [0.36, 0.86, -0.16],
      [0.34, 0.95, 0.22],
      [0.32, 1.2, 0.4],
      [0.28, 1.38, 0.02],
      THROW_AT,
    ],
    // ayunan lempar: ditarik pelan ke belakang (ber-easing), lalu dilempar lurus cepat lewat atas bahu
    f > WINDUP ? easeLinear : undefined,
  );

const heldQuat = (f: number) => {
  const pitch = keys(f, [0, 70, 82, 96, 106, WINDUP, RELEASE], [0, 0, 8, 4, 16, 24, 8]) * DEG;
  const yaw = keys(f, [0, 72, 88, SWEEP1, SWEEP1 + 4], [0, 0, 78, 84, 0]) * DEG + (f > 74 && f < 100 ? sway(f, 0.12, 3 * DEG) : 0);
  const roll = keys(f, [0, 74, 88, SWEEP1, 107, WINDUP, RELEASE], [0, 0, 8, 0, 10, 12, 0]) * DEG;
  return new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, roll, "YXZ"));
};

const planeState = (f: number): { pos: V3; q: THREE.Quaternion } => {
  if (f <= RELEASE) return { pos: heldPos(f), q: heldQuat(f) };
  if (f < CATCH) return { pos: FLIGHT.pos(f), q: FLIGHT.quat(f) };
  // dipegang dua tangan, dibawa ke dada
  const qa = FLIGHT.quat(CATCH - 0.01);
  const settle = ramp(f, CATCH, CATCH + 26);
  const target = new THREE.Quaternion().setFromEuler(new THREE.Euler(6 * DEG, Math.PI / 2, 0, "YXZ"));
  const q = qa.clone().slerp(target, settle * 0.85);
  const end = FLIGHT.pos(CATCH);
  const pos = keysV(f, [CATCH, CATCH + 6, CATCH + 30, 540], [end, add(end, [0, -0.025, 0.02]), [0, 0.8, -0.5], [0, 0.82, -0.49]]);
  return { pos, q };
};

// ---------------------------------------------------------------------------------------------
// Anak: pose per frame (titik tangan di dunia -> lokal)

const childFace = (f: number): Face => {
  const blink = [40, 150, 300, 420].some((b) => f >= b && f < b + 4);
  if (f >= CATCH + 4) return f >= 520 && f < 524 ? "joy" : "happy";
  if (blink) return "blink";
  if (f < 70) return "focus";
  if (f < 128) return "joy";
  if (f < 440) return "calm";
  return "wow";
};

const childPose = (f: number): ChildPose => {
  const plane = planeState(f).pos;
  const bob = sway(f, 0.09, 0.006) + (f > CATCH ? Math.max(0, Math.sin((f - CATCH) * 0.35)) * 0.03 * (1 - ramp(f, CATCH + 20, CATCH + 50)) : 0);
  let hR: V3;
  let hL: V3;
  let lean = 0;
  let twist = 0;
  if (f < 26) {
    // menekan sudut-sudut yang terlipat
    const press = Math.max(0, Math.sin(((f + 8) / 24) * Math.PI)) * 0.03;
    hR = [0.2, SHEET_Y + 0.03 - press, -0.5];
    hL = [-0.2, SHEET_Y + 0.03 - press, -0.5];
    hR = mix([0.21, SHEET_Y + 0.05, -0.4], hR, ramp(f, -10, 6));
    hL = mix([-0.21, SHEET_Y + 0.05, -0.4], hL, ramp(f, -10, 6));
    lean = 0.18;
  } else if (f < 50) {
    // memegang dua sisi, mengangkat sambil melipat dua
    const k = ramp(f, 26, 46);
    const y = SHEET_Y + 0.2 * k;
    const spread = lerp(0.18, 0.06, k);
    hR = mix([0.2, SHEET_Y + 0.03, -0.5], [spread, y + 0.01 - 0.06 * k, BOX_AT[2] + 0.02], ramp(f, 26, 34));
    hL = mix([-0.2, SHEET_Y + 0.03, -0.5], [-spread, y + 0.01 - 0.06 * k, BOX_AT[2] + 0.02], ramp(f, 26, 34));
    lean = 0.16;
  } else if (f < 74) {
    // kanan memegang lunas di bawah, kiri merapikan sayap
    const p = plane;
    hR = [p[0] + 0.02, p[1] - 0.06, p[2] + 0.05];
    const sweep = ramp(f, 52, 68);
    hL = mix([-0.06, p[1] - 0.04, p[2]], [-0.16, p[1] + 0.03, p[2] - 0.05 + sweep * 0.12], sweep);
    lean = 0.12;
  } else if (f <= RELEASE + 2) {
    const p = plane;
    hR = [p[0] + 0.01, p[1] - 0.055, p[2] + 0.06];
    // kiri: membidik ke depan saat ancang-ancang, lalu ditarik ke belakang saat badan berputar melempar
    hL = keysV(f, [74, 86, SWEEP1, 107, WINDUP, RELEASE], [
      [-0.14, 0.86, -0.4],
      [-0.22, 0.98, -0.32],
      [-0.2, 0.84, -0.3],
      [-0.2, 1.2, -0.44],
      [-0.22, 1.22, -0.42],
      [-0.26, 0.74, 0.02],
    ]);
    lean = keys(f, [74, 90, 106, WINDUP, RELEASE], [0.1, 0.02, -0.1, -0.16, 0.24]);
    twist = keys(f, [74, 100, 106, WINDUP, RELEASE], [0, 0, -0.3, -0.5, 0.38]);
  } else {
    // sesudah lepas: ayunan selesai, menonton, melambai, lalu siap menangkap
    const wave = f > 392 && f < 446 ? Math.sin((f - 392) * 0.45) * 0.12 : 0;
    hR = keysV(f, [RELEASE, 128, 160, 392, 400, 446, 462, CATCH], [
      [0.12, 1.12, -0.46],
      [0.04, 0.86, -0.4],
      [0.25, 0.44, -0.08],
      [0.25, 0.44, -0.08],
      [0.34, 1.52, -0.12],
      [0.34, 1.52, -0.12],
      [0.15, 0.84, -0.45],
      [0.075, 0.83, -0.5],
    ]);
    hR = add(hR, [wave, 0, 0]);
    hL = keysV(f, [RELEASE, 150, 440, 462, CATCH], [
      [-0.26, 0.74, 0.02],
      [-0.25, 0.44, -0.06],
      [-0.25, 0.44, -0.06],
      [-0.15, 0.84, -0.45],
      [-0.075, 0.83, -0.5],
    ]);
    if (f >= CATCH) {
      const p = plane;
      hR = [p[0] + 0.075, p[1] - 0.04, p[2]];
      hL = [p[0] - 0.075, p[1] - 0.04, p[2]];
    }
    lean = keys(f, [RELEASE, 140, 450, 470, CATCH, CATCH + 30], [0.24, 0, 0, 0.1, 0.08, -0.05]);
    twist = keys(f, [RELEASE, 145], [0.38, 0]);
  }
  const look = lookAtHead(CHILD_AT, CHILD_YAW, plane, 1.1, f < 74 ? 0.38 : 0.6);
  const headTilt = f > CATCH ? sway(f, 0.12, 0.1) : f < 74 ? 0.05 : 0;
  return {
    handR: toLocal(hR),
    handL: toLocal(hL),
    head: [look[0] * 0.8, look[1] * 0.85, headTilt],
    lean,
    twist,
    bob,
    face: childFace(f),
    look: [look[0] > 0.2 ? 1 : look[0] < -0.2 ? -1 : 0, look[1] < -0.25 ? 1 : look[1] > 0.25 ? -1 : 0],
  };
};

// ---------------------------------------------------------------------------------------------
// Kamera

const LOOP_CENTER: V3 = [0.97, 2.45, -14.9];

const camAt = (f: number): CamSpec & { span: number } => {
  if (f < SWEEP1) {
    // dekat, 3/4 depan: lipatan terlihat jelas, wajah anak terlihat
    return {
      pos: keysV(f, [0, 70, SWEEP1], [[1.5, 1.2, -1.3], [1.7, 1.28, -1.5], [1.78, 1.32, -1.6]]),
      target: keysV(f, [0, 60, 90, SWEEP1], [[-0.08, 0.98, -0.22], [-0.06, 1.0, -0.22], [-0.04, 1.02, -0.24], [-0.04, 1.04, -0.24]]),
      fov: 44,
      span: 3,
    };
  }
  if (f < SWEEP2) {
    // lempar dilihat dari samping (seluruh ayunan terbaca) -> kejar dekat di belakang-samping pesawat -> loop dari samping-atas
    const throwCam: CamSpec = {
      pos: keysV(f, [SWEEP1, RELEASE], [[2.35, 1.14, 0.12], [2.25, 1.15, -0.08]]),
      target: mix(keysV(f, [SWEEP1, RELEASE], [[-0.1, 1.0, 0.06], [-0.15, 1.06, -0.2]]), add(FLIGHT.pos(Math.max(RELEASE, f - 1)), [0, -0.1, 0]), ramp(f, RELEASE, 134)),
      fov: 46,
    };
    const lag = FLIGHT.pos(Math.max(RELEASE, f - 6));
    const now = FLIGHT.pos(Math.max(RELEASE, f - 1));
    const follow: CamSpec = { pos: add(lag, [0.72, 0.42, 1.3]), target: add(now, [-0.18, -0.42, -1.2]), fov: 50 };
    const side: CamSpec = {
      pos: keysV(f, [232, 296, SWEEP2], [[2.75, 2.85, -14.1], [2.85, 2.95, -14.8], [2.8, 2.9, -15.4]]),
      target: add(mix(LOOP_CENTER, now, lerp(0.6, 0.9, ramp(f, 290, 312))), [0, -0.22, 0]),
      fov: 50,
    };
    const k1 = ramp(f, 126, 156);
    const k2 = ramp(f, 226, 250);
    const a: CamSpec = { pos: mix(throwCam.pos, follow.pos, k1), target: mix(throwCam.target, follow.target, k1), fov: lerp(46, 50, k1) };
    return { pos: mix(a.pos, side.pos, k2), target: mix(a.target, side.target, k2), fov: 50, span: lerp(lerp(3, 5, k1), 5, k2) };
  }
  // pulang: mengejar dekat di belakang pesawat menyapu atap -> depan anak
  const lag = FLIGHT.pos(Math.min(CATCH, Math.max(RELEASE, f - 6)));
  const now = FLIGHT.pos(Math.min(CATCH, f));
  const chase: CamSpec = { pos: add(lag, [0.62, 0.4, -1.15]), target: add(now, [-0.15, -0.4, 1.2]), fov: 50 };
  const front: CamSpec = {
    pos: keysV(f, [470, 540], [[1.85, 1.34, -1.75], [1.62, 1.28, -1.5]]),
    target: keysV(f, [470, 500, 540], [[-0.02, 1.0, -0.3], [-0.02, 1.02, -0.3], [-0.02, 1.05, -0.28]]),
    fov: 42,
  };
  const k2 = ramp(f, 446, 482);
  return { pos: mix(chase.pos, front.pos, k2), target: mix(chase.target, front.target, k2), fov: lerp(50, 42, k2), span: lerp(5, 3, k2) };
};

// ---------------------------------------------------------------------------------------------
// Adegan 3D

const Cranes: React.FC<{ f: number }> = ({ f }) => (
  <>
    {[
      { r: 1.9, y: 2.0, ph: 0.4, sp: 0.03, c: KAMI.pink, s: 1.1 },
      { r: 2.3, y: 2.9, ph: 2.4, sp: 0.027, c: KAMI.white, s: 1.0 },
      { r: 2.6, y: 3.6, ph: 4.3, sp: 0.024, c: KAMI.sun, s: 0.95 },
    ].map((c, i) => {
      const a = c.ph + f * c.sp;
      const at: V3 = [1.0 + Math.cos(a) * c.r, c.y, -14.9 + Math.sin(a) * c.r];
      // arah terbang = tangen lingkaran (berlawanan jarum jam dilihat dari atas)
      const heading = -a - Math.PI / 2;
      return <Crane key={i} at={at} heading={heading} f={f} seed={i * 2.1} color={c.c} s={c.s} bank={0.25} />;
    })}
  </>
);

/** Latar berlapis: cincin bukit kertas berdiri (3 lapis) + gunung terlipat, semua menghadap pusat kampung. */
const RING_C: V3 = [1, 0, -9];
const ring = (rx: number, rz: number, n: number, phase: number): V3[] =>
  Array.from({ length: n }, (_, i) => {
    const a = phase + (i / n) * Math.PI * 2;
    return [RING_C[0] + Math.sin(a) * rx, 0, RING_C[2] + Math.cos(a) * rz];
  });
const HILL_L1 = ring(12, 19, 16, 0.1);
const HILL_L2 = ring(16, 24, 18, 0.25);
const HILL_L3 = ring(21, 29, 20, 0.05);
const MOUNTS = ring(29, 37, 11, 0.3);
const L1C = ["#8fc16a", "#7db45d", "#9ccb78"];
const L2C = ["#6ea86a", "#82b47a", "#5f9a63"];
const L3C = ["#7ea89c", "#8fb5a9", "#6f9a95"];
const MC = ["#7aa7b8", "#6a97ad", "#86b2bf", "#7b9fc0"];
const CLOUDS: [number, number, number, number][] = [
  [-7, 6.5, -24, 1.5],
  [6, 7.5, -27, 1.9],
  [1, 5.2, -20, 1.0],
  [-9, 5.0, -14, 1.3],
  [-11, 6.2, -6, 1.6],
  [-5, 6.0, 14, 1.6],
  [6, 6.8, 16, 1.9],
  [12, 5.6, -2, 1.4],
];

const Backdrop: React.FC<{ f: number }> = ({ f }) => (
  <>
    {MOUNTS.map((p, i) => (
      <Mountain key={`m${i}`} at={p} r={7 + (i % 3) * 1.4} h={8 + ((i * 7) % 5)} color={MC[i % 4]} seed={i} to={RING_C} />
    ))}
    {HILL_L3.map((p, i) => (
      <PaperHill key={`c${i}`} at={p} w={10} h={4.2 + (i % 3) * 0.7} color={L3C[i % 3]} seed={300 + i} to={RING_C} />
    ))}
    {HILL_L2.map((p, i) => (
      <PaperHill key={`b${i}`} at={p} w={9} h={2.8 + (i % 3) * 0.5} color={L2C[i % 3]} seed={200 + i} to={RING_C} />
    ))}
    {HILL_L1.map((p, i) => (
      <PaperHill key={`a${i}`} at={p} w={8} h={1.5 + (i % 2) * 0.5} color={L1C[i % 3]} seed={100 + i} to={RING_C} />
    ))}
    {/* awan kertas berlapis: rendah supaya ikut terlihat di shot yang menunduk */}
    {CLOUDS.map(([x, y, z, s], i) => (
      <Cloud key={`k${i}`} at={[x, y, z]} s={s} f={f} seed={i + 1} to={RING_C} />
    ))}
  </>
);

const World: React.FC<{ f: number }> = ({ f }) => (
  <>
    <SkyBackdrop />
    <Ground />
    <PaperSun at={[-14, 13, -40]} r={2.2} f={f} />
    <Backdrop f={f} />
    {/* jalan setapak kraft dari anak ke kampung */}
    <Patch poly={[[-0.45, 1.2], [0.45, 1.2], [0.6, -9.5], [-0.6, -9.5]]} color="#e9d6b0" lines={0} />
    <Patch poly={rect(3.2, 2.2)} color="#c9d98f" at={[-3.8, 0, -10.9]} lines={5} />
    <Patch poly={rect(3.0, 2.6)} color="#e2c766" at={[-4.6, 0, -19.5]} yaw={0.2} lines={6} />
    <Patch poly={rect(2.6, 2.4)} color="#9fc26f" at={[5.5, 0, -18.6]} yaw={-0.15} lines={5} />
    <Patch poly={rect(3.4, 2.2)} color="#d6df9a" at={[3.6, 0, 5.6]} lines={6} />
    <Patch poly={rect(2.4, 2.0)} color="#e2c766" at={[-8.6, 0, -15.0]} yaw={0.1} lines={5} />
    {HOUSES_POP.map((h, i) => (
      <House key={i} s={h} f={f} id={`h${i}`} />
    ))}
    {TREES.map((t, i) => (t.fan ? <FanTree key={i} at={t.at} h={t.h} color={t.c} f={f} seed={t.seed} /> : <Tree key={i} at={t.at} h={t.h} color={t.c} f={f} seed={t.seed} />))}
    {/* pasar */}
    <Stall at={[-0.9, 0, -10.9]} yaw={0.15} stripe={KAMI.vermilion} f={f} seed={1} goods={[KAMI.coral, KAMI.mustard, KAMI.leaf, KAMI.coral, KAMI.mustard, KAMI.vermilion, KAMI.leaf]} />
    <Stall at={[0.75, 0, -11.3]} yaw={-0.05} stripe={KAMI.teal} f={f} seed={2} goods={[KAMI.mustard, KAMI.mustard, KAMI.coral, KAMI.leaf, KAMI.pink, KAMI.mustard]} />
    <Stall at={[2.35, 0, -10.8]} yaw={-0.25} stripe={KAMI.indigo} f={f} seed={3} goods={[KAMI.leaf, KAMI.leaf, KAMI.vermilion, KAMI.coral, KAMI.leaf, KAMI.sun, KAMI.pink]} />
    {/* sungai + perahu */}
    <PaperRiver z={-14.4} width={1.9} x0={-26} x1={26} f={f} />
    <PaperBoat at={[-1.6 + f * 0.004, 0.06, -14.25]} f={f} color={KAMI.sun} />
    <PaperBoat at={[3.4 - f * 0.004, 0.06, -14.7]} f={f + 40} color={KAMI.white} yaw={Math.PI} />
    <PaperBoat at={[-5.5 + f * 0.003, 0.06, -14.1]} f={f + 90} color={KAMI.coral} />
    <Cranes f={f} />
    {/* bukit tenda dekat (lembar dilipat dua) */}
    <TentHill at={[-7, 0, -24]} w={6} h={1.6} d={5} color="#a5c983" yaw={0.3} />
    <TentHill at={[5, 0, -26]} w={7} h={2.0} d={5} color="#8dbb6a" yaw={-0.2} />
    <TentHill at={[-6, 0, 10]} w={6} h={1.8} d={5} color="#8dbb6a" yaw={-0.3} />
    <TentHill at={[7, 0, 11]} w={7} h={2.2} d={5} color="#6fa75a" yaw={0.25} />
  </>
);

/** Jejak terbang: serpih kertas kecil yang tertinggal di belakang pesawat, mengecil lalu hilang. */
const Trail: React.FC<{ f: number }> = ({ f }) => {
  if (f <= RELEASE + 2 || f >= CATCH) return null;
  const mat = paper(KAMI.white, undefined, KAMI.cream, 0.3);
  return (
    <>
      {Array.from({ length: 16 }, (_, i) => {
        const fk = f - (i + 1) * 2.2;
        if (fk <= RELEASE) return null;
        const s = 1 - i / 16;
        return (
          <group key={i} position={FLIGHT.pos(fk)} quaternion={FLIGHT.quat(fk)} scale={s}>
            <group rotation={[0, 0, (i % 3) * 0.7]}>
              <Slab poly={rect(0.045, 0.02)} paper={mat} t={0.004} shadow={false} />
            </group>
          </group>
        );
      })}
    </>
  );
};

const Scene: React.FC<{ f: number; camOverride?: CamSpec }> = ({ f, camOverride }) => {
  const cam = camAt(f);
  const pl = planeState(f);
  const pose = childPose(f);
  const useCam = camOverride ?? cam;
  return (
    <>
      <PaperCamera cam={useCam} />
      <PaperLightRig rig={{ ...DAYLIGHT, sun: [4, 8, -5] }} target={useCam.target} span={camOverride ? 4 : cam.span} />
      <World f={f} />
      <MasuBox at={BOX_AT} w={0.42} h={BOX_H} d={0.32} color={KAMI.teal} />
      <PaperChild pose={pose} position={CHILD_AT} yaw={CHILD_YAW} />
      <Trail f={f} />
      <group position={pl.pos} quaternion={pl.q}>
        <PaperPlane fold={planeFold(f)} color={PLANE_COLOR} />
      </group>
    </>
  );
};

export const Pesawat: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#d9e9f1" }}>
      <ThreeCanvas width={1080} height={1920} shadows="soft" gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <Scene f={f} />
      </ThreeCanvas>
      <PaperGrain />
      <PaperLabel f={f} start={-14} end={66} text="Pesawat Kertas" y={330} size={56} />
      <PaperLabel f={f} start={490} end={560} text="Selalu tahu jalan pulang." y={360} size={60} />
      <PaperSweep f={f} mid={SWEEP1} />
      <PaperSweep f={f} mid={SWEEP2} color="#eef3f6" />
    </AbsoluteFill>
  );
};

export const PesawatSampul: React.FC = () => {
  const f = 515;
  return (
    <AbsoluteFill style={{ background: "#d9e9f1" }}>
      <ThreeCanvas width={1080} height={1350} shadows="soft" gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <Scene f={f} camOverride={{ pos: [0.95, 1.22, -1.85], target: [0.0, 0.92, -0.28], fov: 44 }} />
      </ThreeCanvas>
      <PaperGrain />
      <PaperLabel f={60} start={0} end={9999} text="Pesawat Kertas" y={190} size={92} />
    </AbsoluteFill>
  );
};
